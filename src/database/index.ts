const DB_KEY = 'qmc_db_v6';

type Row = Record<string, any>;
type Table = Row[];

class InMemoryDatabase {
  private tables: Map<string, Table> = new Map();

  exec(sql: string): void {
    for (const stmt of this.splitStatements(sql)) {
      const s = stmt.trim();
      if (!s) continue;
      if (s.startsWith('PRAGMA')) continue;
      if (s.toUpperCase().startsWith('CREATE TABLE')) {
        this.handleCreateTable(s);
      }
    }
  }

  run(sql: string, params: any[] = []): void {
    const s = sql.trim();
    const upper = s.toUpperCase();
    if (upper.startsWith('INSERT')) this.handleInsert(s, params);
    else if (upper.startsWith('UPDATE')) this.handleUpdate(s, params);
    else if (upper.startsWith('DELETE')) this.handleDelete(s, params);
  }

  prepare(sql: string): PreparedQuery {
    return new PreparedQuery(this, sql);
  }

  getTable(name: string): Table {
    if (!this.tables.has(name)) this.tables.set(name, []);
    return this.tables.get(name)!;
  }

  export(): Uint8Array {
    const obj: Record<string, Table> = {};
    this.tables.forEach((v, k) => { obj[k] = v; });
    const json = JSON.stringify(obj);
    return new TextEncoder().encode(json);
  }

  restore(data: Uint8Array): void {
    try {
      const json = new TextDecoder().decode(data);
      const obj: Record<string, Table> = JSON.parse(json);
      this.tables.clear();
      Object.entries(obj).forEach(([k, v]) => this.tables.set(k, v));
    } catch { /* ignore */ }
  }

  private splitStatements(sql: string): string[] {
    const results: string[] = [];
    let current = '';
    let inSingle = false;
    let inDouble = false;
    let inBacktick = false;
    let parenDepth = 0;

    for (let i = 0; i < sql.length; i++) {
      const ch = sql[i];
      if (ch === "'" && !inDouble && !inBacktick) { inSingle = !inSingle; current += ch; continue; }
      if (ch === '"' && !inSingle && !inBacktick) { inDouble = !inDouble; current += ch; continue; }
      if (ch === '`' && !inSingle && !inDouble) { inBacktick = !inBacktick; current += ch; continue; }
      if (!inSingle && !inDouble && !inBacktick) {
        if (ch === '(') parenDepth++;
        if (ch === ')') parenDepth--;
        if (ch === ';' && parenDepth === 0) {
          if (current.trim()) results.push(current.trim());
          current = '';
          continue;
        }
      }
      current += ch;
    }
    if (current.trim()) results.push(current.trim());
    return results;
  }

  private handleCreateTable(sql: string): void {
    const match = sql.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?["`]?(\w+)["`]?\s*\(([\s\S]+)\)/i);
    if (!match) return;
    const tableName = match[1];
    const hasIfNotExists = sql.toUpperCase().includes('IF NOT EXISTS');
    if (hasIfNotExists && this.tables.has(tableName)) return;
    this.tables.set(tableName, []);
  }

  private handleInsert(sql: string, params: any[]): void {
    const match = sql.match(/INSERT\s+INTO\s+["`]?(\w+)["`]?\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)/i);
    if (!match) return;
    const tableName = match[1];
    const columns = match[2].split(',').map(c => c.trim().replace(/["`]/g, ''));
    const table = this.getTable(tableName);
    const row: Row = {};
    columns.forEach((col, i) => {
      row[col] = params[i] !== undefined ? params[i] : null;
    });
    table.push(row);
  }

  private handleUpdate(sql: string, params: any[]): void {
    const match = sql.match(/UPDATE\s+["`]?(\w+)["`]?\s+SET\s+([\s\S]+?)\s+WHERE\s+["`]?(\w+)["`]?\s*=\s*\?/i);
    if (!match) return;
    const tableName = match[1];
    const setClause = match[2];
    const whereCol = match[3];
    const table = this.getTable(tableName);

    const setParts: string[] = [];
    let depth = 0;
    let current = '';
    for (const ch of setClause) {
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === ',' && depth === 0) {
        setParts.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    if (current.trim()) setParts.push(current.trim());

    const assignments: [string, any][] = [];
    const paramValues = [...params];
    for (const part of setParts) {
      const eqIdx = part.indexOf('=');
      if (eqIdx === -1) continue;
      const col = part.substring(0, eqIdx).trim().replace(/["`]/g, '');
      const valStr = part.substring(eqIdx + 1).trim();
      if (valStr === '?') {
        assignments.push([col, paramValues.shift()]);
      } else {
        assignments.push([col, this.parseLiteral(valStr)]);
      }
    }

    const whereValue = paramValues[0];
    for (const row of table) {
      if (row[whereCol] === whereValue) {
        for (const [col, val] of assignments) {
          row[col] = val;
        }
      }
    }
  }

  private handleDelete(sql: string, params: any[]): void {
    const match = sql.match(/DELETE\s+FROM\s+["`]?(\w+)["`"]?/i);
    if (!match) return;
    const tableName = match[1];
    const whereMatch = sql.match(/WHERE\s+([\s\S]+)/i);
    if (whereMatch && params.length > 0) {
      const table = this.getTable(tableName);
      const filtered: Row[] = [];
      const p = [...params];
      for (const row of table) {
        if (!this.matchWhere(row, whereMatch[1], p)) filtered.push(row);
      }
      this.tables.set(tableName, filtered);
    } else {
      this.tables.set(tableName, []);
    }
  }

  private matchWhere(row: Row, clause: string, params: any[]): boolean {
    const orParts = clause.split(/\s+OR\s+/i);
    for (const orPart of orParts) {
      let ok = true;
      let pi = 0;
      const andParts = orPart.split(/\s+AND\s+/i);
      for (const part of andParts) {
        const cond = this.parseCondition(part.trim());
        if (!cond) continue;
        const val = row[cond.column];
        if (cond.operator === '=') {
          const exp = cond.isParam ? params[pi++] : this.parseLiteral(cond.value);
          if (val !== exp) ok = false;
        } else if (cond.operator === 'LIKE') {
          const pat = cond.isParam ? params[pi++] : cond.value;
          if (!this.dbMatchLike(val, pat)) ok = false;
        } else if (cond.operator === 'IS NOT') {
          if (val === null || val === undefined || val === '') ok = false;
        } else if (cond.operator === 'IS') {
          if (val !== null && val !== undefined && val !== '') ok = false;
        }
        if (!ok) break;
      }
      if (ok) return true;
    }
    return false;
  }

  private parseCondition(part: string): { column: string; operator: string; value: any; isParam: boolean } | null {
    const likeMatch = part.match(/["`]?(\w+)["`]?\s+LIKE\s+\?/i);
    if (likeMatch) return { column: likeMatch[1], operator: 'LIKE', value: null, isParam: true };
    const isNotNull = part.match(/["`]?(\w+)["`]?\s+IS\s+NOT\s+NULL/i);
    if (isNotNull) return { column: isNotNull[1], operator: 'IS NOT', value: null, isParam: false };
    const isNull = part.match(/["`]?(\w+)["`]?\s+IS\s+NULL/i);
    if (isNull) return { column: isNull[1], operator: 'IS', value: null, isParam: false };
    const eqMatch = part.match(/["`]?(\w+)["`]?\s*=\s*\?/);
    if (eqMatch) return { column: eqMatch[1], operator: '=', value: null, isParam: true };
    const eqVal = part.match(/["`]?(\w+)["`]?\s*=\s*(.+)/);
    if (eqVal) return { column: eqVal[1], operator: '=', value: eqVal[2].trim(), isParam: false };
    return null;
  }

  private dbMatchLike(value: any, pattern: string): boolean {
    if (value == null) return false;
    const regex = new RegExp('^' + pattern.replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i');
    return regex.test(String(value));
  }

  private parseLiteral(s: string): any {
    const t = s.trim();
    if (t === 'NULL' || t === 'null') return null;
    if ((t.startsWith("'") && t.endsWith("'")) || (t.startsWith('"') && t.endsWith('"'))) {
      return t.slice(1, -1);
    }
    const n = Number(t);
    if (!isNaN(n)) return n;
    return t;
  }
}

class PreparedQuery {
  private params: any[] = [];
  private results: Row[] = [];
  private currentIndex = 0;

  constructor(private db: InMemoryDatabase, private sql: string) {}

  bind(params: any[] = []): boolean {
    this.params = params;
    this.currentIndex = 0;
    this.results = this.executeQuery();
    return true;
  }

  step(): boolean {
    return this.currentIndex < this.results.length;
  }

  getAsObject(): Row {
    return this.results[this.currentIndex++] || {};
  }

  free(): void {
    this.results = [];
  }

  private executeQuery(): Row[] {
    const sql = this.sql.trim();
    const upper = sql.toUpperCase();

    if (upper.startsWith('SELECT')) {
      return this.executeSelect(sql);
    }
    return [];
  }

  private executeSelect(sql: string): Row[] {
    const params = [...this.params];

    const countMatch = sql.match(/SELECT\s+COUNT\(\s*\*\s*\)\s+AS\s+["`]?(\w+)["`]?/i);
    if (countMatch) {
      const alias = countMatch[1];
      const fromMatch = sql.match(/FROM\s+["`]?(\w+)["`]?/i);
      if (fromMatch) {
        const table = this.db.getTable(fromMatch[1]);
        let rows = table;
        const whereMatch = sql.match(/WHERE\s+([\s\S]+?)(?:\s+ORDER\s+BY|\s+LIMIT|$)/i);
        if (whereMatch) {
          rows = this.applyWhere(rows, whereMatch[1], params);
        }
        return [{ [alias]: rows.length }];
      }
      return [{ [alias]: 0 }];
    }

    const selectMatch = sql.match(/SELECT\s+([\s\S]+?)\s+FROM\s+["`]?(\w+)["`]?/i);
    if (!selectMatch) return [];
    const columns = selectMatch[1].trim();
    const tableName = selectMatch[2];
    let table = this.db.getTable(tableName);

    const whereMatch = sql.match(/WHERE\s+([\s\S]+?)(?:\s+ORDER\s+BY|\s+LIMIT|$)/i);
    if (whereMatch) {
      table = this.applyWhere(table, whereMatch[1], params);
    }

    const orderMatch = sql.match(/ORDER\s+BY\s+["`]?(\w+)["`]?\s*(ASC|DESC)?/i);
    if (orderMatch) {
      const col = orderMatch[1];
      const dir = (orderMatch[2] || 'ASC').toUpperCase();
      table = [...table].sort((a, b) => {
        const va = a[col], vb = b[col];
        if (va == null) return 1;
        if (vb == null) return -1;
        const cmp = String(va).localeCompare(String(vb), undefined, { numeric: true });
        return dir === 'DESC' ? -cmp : cmp;
      });
    }

    const limitMatch = sql.match(/LIMIT\s+(\d+)/i);
    if (limitMatch) {
      table = table.slice(0, parseInt(limitMatch[1]));
    }

    if (columns === '*') return table;

    const cols = this.parseSelectColumns(columns);
    return table.map(row => {
      const result: Row = {};
      for (const [expr, alias] of cols) {
        if (expr === '*') {
          Object.assign(result, row);
        } else {
          const upperExpr = expr.toUpperCase();
          const likeMatch = expr.match(/(["`]?\w+["`]?)\s+LIKE\s+\?/i);
          if (likeMatch) {
            // LIKE is handled in WHERE, not SELECT
            result[alias] = row[likeMatch[1].replace(/["`]/g, '')];
          } else {
            result[alias] = row[expr.replace(/["`]/g, '')];
          }
        }
      }
      return result;
    });
  }

  private parseSelectColumns(columns: string): [string, string][] {
    if (columns === '*') return [['*', '*']];
    const result: [string, string][] = [];
    let depth = 0;
    let current = '';
    for (const ch of columns) {
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === ',' && depth === 0) {
        result.push(this.parseSelectItem(current.trim()));
        current = '';
      } else {
        current += ch;
      }
    }
    if (current.trim()) result.push(this.parseSelectItem(current.trim()));
    return result;
  }

  private parseSelectItem(item: string): [string, string] {
    const asMatch = item.match(/^(.+?)\s+(?:AS\s+)?["`]?(\w+)["`]?$/i);
    if (asMatch) return [asMatch[1].trim(), asMatch[2]];
    return [item, item.replace(/["`]/g, '')];
  }

  private applyWhere(rows: Row[], whereClause: string, params: any[]): Row[] {
    const orParts = whereClause.split(/\s+OR\s+/i);
    return rows.filter(row => {
      for (const orPart of orParts) {
        let ok = true;
        let pi = 0;
        const andParts = orPart.split(/\s+AND\s+/i);
        for (const part of andParts) {
          const cond = this.parseSingleCondition(part.trim());
          if (!cond) continue;
          const val = row[cond.column];
          if (cond.operator === '=') {
            const exp = cond.isParam ? params[pi++] : this.parseLiteral(cond.value);
            if (val !== exp) ok = false;
          } else if (cond.operator === 'LIKE') {
            const pat = cond.isParam ? params[pi++] : cond.value;
            if (!this.matchLike(val, pat)) ok = false;
          } else if (cond.operator === 'IS NOT') {
            if (val === null || val === undefined || val === '') ok = false;
          } else if (cond.operator === 'IS') {
            if (val !== null && val !== undefined && val !== '') ok = false;
          }
          if (!ok) break;
        }
        if (ok) return true;
      }
      return false;
    });
  }

  private parseWhereClause(clause: string): Array<{ column: string; operator: string; value: any; isParam: boolean; op?: string }> {
    const conditions: Array<{ column: string; operator: string; value: any; isParam: boolean; op?: string }> = [];
    const upper = clause.toUpperCase();

    // Handle OR conditions
    const orParts = clause.split(/\s+OR\s+/i);
    if (orParts.length > 1) {
      for (let i = 0; i < orParts.length; i++) {
        if (i > 0) conditions.push({ column: '', operator: '', value: null, isParam: false, op: 'OR' });
        const part = orParts[i].trim();
        const inner = this.parseSingleCondition(part);
        if (inner) conditions.push(inner);
      }
      return conditions;
    }

    // Handle AND conditions
    const andParts = clause.split(/\s+AND\s+/i);
    for (let i = 0; i < andParts.length; i++) {
      if (i > 0) conditions.push({ column: '', operator: '', value: null, isParam: false, op: 'AND' });
      const part = andParts[i].trim();
      const inner = this.parseSingleCondition(part);
      if (inner) conditions.push(inner);
    }

    return conditions;
  }

  private parseSingleCondition(part: string): { column: string; operator: string; value: any; isParam: boolean } | null {
    const likeMatch = part.match(/["`]?(\w+)["`]?\s+LIKE\s+\?/i);
    if (likeMatch) return { column: likeMatch[1], operator: 'LIKE', value: null, isParam: true };

    const isNotNullMatch = part.match(/["`]?(\w+)["`]?\s+IS\s+NOT\s+NULL/i);
    if (isNotNullMatch) return { column: isNotNullMatch[1], operator: 'IS NOT', value: null, isParam: false };

    const isNullMatch = part.match(/["`]?(\w+)["`]?\s+IS\s+NULL/i);
    if (isNullMatch) return { column: isNullMatch[1], operator: 'IS', value: null, isParam: false };

    const eqMatch = part.match(/["`]?(\w+)["`]?\s*=\s*\?/);
    if (eqMatch) return { column: eqMatch[1], operator: '=', value: null, isParam: true };

    const eqValMatch = part.match(/["`]?(\w+)["`]?\s*=\s*(.+)/);
    if (eqValMatch) return { column: eqValMatch[1], operator: '=', value: eqValMatch[2].trim(), isParam: false };

    return null;
  }

  private matchLike(value: any, pattern: string): boolean {
    if (value == null) return false;
    const str = String(value);
    const regex = new RegExp(
      '^' + pattern.replace(/%/g, '.*').replace(/_/g, '.') + '$',
      'i'
    );
    return regex.test(str);
  }

  private parseLiteral(s: string): any {
    const t = s.trim();
    if (t === 'NULL' || t === 'null') return null;
    if ((t.startsWith("'") && t.endsWith("'")) || (t.startsWith('"') && t.endsWith('"'))) {
      return t.slice(1, -1);
    }
    const n = Number(t);
    if (!isNaN(n)) return n;
    return t;
  }
}

let dbInstance: InMemoryDatabase | null = null;
let wrappedDb: WrappedDatabase | null = null;

export interface WrappedDatabase {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params?: any[]): Promise<void>;
  getAllAsync<T = any>(sql: string, params?: any[]): Promise<T[]>;
  getFirstAsync<T = any>(sql: string, params?: any[]): Promise<T | null>;
}

class DbWrapper implements WrappedDatabase {
  constructor(private db: InMemoryDatabase) {}

  async execAsync(sql: string): Promise<void> {
    this.db.exec(sql);
  }

  async runAsync(sql: string, params: any[] = []): Promise<void> {
    this.db.run(sql, params);
    const trimmed = sql.trim().toUpperCase();
    if (trimmed.startsWith('INSERT') || trimmed.startsWith('UPDATE') || trimmed.startsWith('DELETE')) {
      this.persist();
    }
  }

  async getAllAsync<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    const results: T[] = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject() as T);
    }
    stmt.free();
    return results;
  }

  async getFirstAsync<T = any>(sql: string, params: any[] = []): Promise<T | null> {
    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    let result: T | null = null;
    if (stmt.step()) {
      result = stmt.getAsObject() as T;
    }
    stmt.free();
    return result;
  }

  persist() {
    try {
      if (typeof localStorage !== 'undefined') {
        const data = this.db.export();
        const json = new TextDecoder().decode(data);
        localStorage.setItem(DB_KEY, json);
      }
    } catch (e) {
      console.warn('Could not persist database:', e);
    }
  }
}

export const getDatabase = async (): Promise<WrappedDatabase> => {
  if (wrappedDb) return wrappedDb;

  const db = new InMemoryDatabase();

  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(DB_KEY);
      if (stored) {
        const encoder = new TextEncoder();
        db.restore(encoder.encode(stored));
      }
    }
  } catch { /* fresh database */ }

  dbInstance = db;
  wrappedDb = new DbWrapper(db);

  await wrappedDb.execAsync('PRAGMA foreign_keys = ON;');
  await initSchema(wrappedDb);
  await seedSteelMaterials(wrappedDb);
  
  const procCount = await wrappedDb.getFirstAsync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM procedures');
  const procCountVal = procCount?.cnt ?? 0;
  if (procCountVal < 3) {
    await wrappedDb.runAsync('DELETE FROM procedures');
    await seedProcedures(wrappedDb);
  }

  const electrodeCount = await wrappedDb.getFirstAsync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM electrode_materials');
  const electrodeCountVal = electrodeCount?.cnt ?? 0;
  if (electrodeCountVal < 10) {
    await wrappedDb.runAsync('DELETE FROM electrode_materials');
    await seedElectrodeMaterials(wrappedDb);
  }

  return wrappedDb;
};

export const saveDatabase = async (): Promise<void> => {
  if (wrappedDb && wrappedDb instanceof DbWrapper) {
    wrappedDb.persist();
  }
};

const initSchema = async (database: WrappedDatabase) => {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS clients (
      id TEXT PRIMARY KEY,
      companyName TEXT NOT NULL,
      contactPerson TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      address TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS equipment (
      id TEXT PRIMARY KEY,
      clientId TEXT NOT NULL,
      type TEXT NOT NULL,
      registrationNumber TEXT NOT NULL,
      name TEXT NOT NULL,
      manufacturer TEXT,
      yearOfManufacture INTEGER,
      capacity TEXT,
      workingPressure TEXT,
      testPressure TEXT,
      designCode TEXT,
      size TEXT,
      designPressure TEXT,
      designTemperature TEXT,
      shellHeadMaterial TEXT,
      fuelType TEXT,
      numberOfTubes INTEGER,
      heatingSurface TEXT,
      serialNumber TEXT,
      location TEXT,
      status TEXT DEFAULT 'active',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS work_orders (
      id TEXT PRIMARY KEY,
      equipmentId TEXT NOT NULL,
      clientId TEXT NOT NULL,
      type TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'pending',
      assignedEngineer TEXT,
      startDate TEXT,
      endDate TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS assessment_forms (
      id TEXT PRIMARY KEY,
      workOrderId TEXT NOT NULL,
      assessmentDate TEXT,
      certificateExpirationDate TEXT,
      firstInspection TEXT,
      equipmentLocationName TEXT,
      natureOfBusiness TEXT,
      kindOfInspection TEXT,
      certificateRenewal TEXT,
      equipmentLocationAddress TEXT,
      certificateBusinessName TEXT,
      certificateContactName TEXT,
      certificateContactEmail TEXT,
      certificateMailingAddress TEXT,
      invoiceBusinessName TEXT,
      invoiceContactName TEXT,
      invoiceContactEmail TEXT,
      invoiceAddress TEXT,
      equipmentType TEXT,
      equipmentTypeOther TEXT,
      certificateDuration TEXT,
      equipmentUse TEXT,
      equipmentUseOther TEXT,
      orientation TEXT,
      length TEXT,
      diameter TEXT,
      stampedMAWP TEXT,
      minPRDRequiredCapacity TEXT,
      numberOfPRDs TEXT,
      totalPRDCapacity TEXT,
      setPressure1 TEXT,
      capacity1 TEXT,
      setPressure2 TEXT,
      capacity2 TEXT,
      setPressure3 TEXT,
      capacity3 TEXT,
      overpressureProtectionByDesign TEXT,
      sizeFt3Gallons TEXT,
      outstandingViolations TEXT,
      pressureTest TEXT,
      pressureTestPSI TEXT,
      pressureTestDate TEXT,
      inspectorComments TEXT,
      adverseConditionsFound TEXT,
      requirements TEXT,
      personExplainedName TEXT,
      personExplainedTitle TEXT,
      personExplainedEmail TEXT,
      personExplainedPhone TEXT,
      nbCommissionNumber TEXT,
      employedBy TEXT,
      identificationNumber TEXT,
      inspectorSignature TEXT,
      inspectorDate TEXT,
      complianceStatus TEXT,
      notes TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS method_statements (
      id TEXT PRIMARY KEY,
      workOrderId TEXT NOT NULL,
      docNo TEXT, revision TEXT, date TEXT, project TEXT, location TEXT, equipmentName TEXT,
      preparedBy TEXT, approvedBy TEXT,
      scopeTitle TEXT, scopePurpose TEXT, scopeIncluded TEXT, scopeExcluded TEXT, scopeLocation TEXT,
      refStandards TEXT, refProjectDocs TEXT, refDrawings TEXT,
      manpower TEXT, majorEquipment TEXT, handTools TEXT, safetyEquipment TEXT, materials TEXT,
methodPreWork TEXT, methodIsolation TEXT, methodRemoval TEXT, methodInstallation TEXT, methodTesting TEXT,
       methodInstallation2 TEXT, methodTesting2 TEXT, methodTesting3 TEXT,
       hazards TEXT, mandatoryPPE TEXT, taskPPE TEXT, envControls TEXT,
      qualityActivities TEXT, holdPoints TEXT,
      emergencyContacts TEXT, fireProcedures TEXT, injuryProcedures TEXT, confinedSpaceRescue TEXT,
      preparedName TEXT, preparedDesignation TEXT, reviewedName TEXT, reviewedDesignation TEXT,
      approvedName TEXT, approvedDesignation TEXT, clientName TEXT, clientDesignation TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS inspection_test_plans (
      id TEXT PRIMARY KEY,
      workOrderId TEXT NOT NULL,
      docNo TEXT, project TEXT, client TEXT, rev TEXT, date TEXT,
      equipment TEXT, material TEXT, weldProcess TEXT, notes TEXT,
      rows TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS job_safety_analyses (
      id TEXT PRIMARY KEY,
      workOrderId TEXT NOT NULL,
      jobTitle TEXT, date TEXT, location TEXT, refNo TEXT,
      equipmentRegNo TEXT, equipmentSerialNo TEXT,
      rows TEXT,
      ppeItems TEXT,
      safetyControls TEXT,
      responsibilities TEXT,
      emergencyProcedures TEXT,
      safetyOfficer TEXT, maintenanceSupervisor TEXT, operationsManager TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS job_completion_reports (
      id TEXT PRIMARY KEY,
      workOrderId TEXT NOT NULL,
      projectTitle TEXT, jobId TEXT, clientName TEXT, dateCompleted TEXT,
      equipment TEXT, jkkpNo TEXT, location TEXT, jobStatus TEXT,
      execSummary TEXT,
      welders TEXT,
      photos TEXT,
      complianceRows TEXT,
      engineerSign TEXT, clientSign TEXT, doshSign TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS steel_materials (
      id TEXT PRIMARY KEY,
      materialGrade TEXT NOT NULL,
      materialType TEXT,
      standard TEXT,
      tensileStrength TEXT,
      yieldStrength TEXT,
      elongation TEXT,
      impactStrength TEXT,
      chemicalComposition TEXT,
      maxThickness TEXT,
      temperatureRange TEXT,
      applications TEXT,
      notes TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hydrostatic_test_reports (
      id TEXT PRIMARY KEY,
      clientName TEXT, equipmentRegNo TEXT, testNo TEXT,
      location TEXT, equipmentName TEXT, testDate TEXT,
      testMedium TEXT, gases TEXT, flammable TEXT, flammableOther TEXT,
      cryogenic TEXT, cryogenicOther TEXT,
      systemType TEXT, systemTypeOther TEXT,
      pipingTypes TEXT, pipingOther TEXT, pipingLabelsInstalled TEXT,
      pipingLetterColor TEXT, pipingBackgroundColor TEXT,
      gaugeManufacturer TEXT, gaugeType TEXT, gaugeTypeOther TEXT,
      gaugeSerialNumber TEXT, gaugeRange TEXT, gaugeCalibrationDate TEXT,
      prdSetPoint TEXT, prdCapacity TEXT, prdCalibrationDate TEXT,
      safetyExclusionZone TEXT, safetyTestAreaControls TEXT,
      safetyAdditional TEXT, safetyOther TEXT,
      disposal TEXT, disposalOther TEXT,
      testType TEXT, systemDesignPressure TEXT, requiredTestPressure TEXT,
      actualTestPressure TEXT, testFluid TEXT, testFluidOther TEXT,
      testFluidTemperature TEXT, durationOfHold TEXT, maxLeakageRate TEXT,
      gauge1Serial TEXT, gauge1Range TEXT, gauge1CalDate TEXT,
      gauge2Serial TEXT, gauge2Range TEXT, gauge2CalDate TEXT,
      hoseFittingCondition TEXT, systemProperlyVented TEXT,
      systemStableAtTestPressure TEXT, visualInspectionJoints TEXT,
      testResultHeldPressure TEXT, testResultExplanation TEXT,
      remarks TEXT,
      testedByName TEXT, testedBySignature TEXT, testedByDate TEXT,
      witnessedByName TEXT, witnessedBySignature TEXT, witnessedByDate TEXT,
      companyName TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS thickness_measurements (
      id TEXT PRIMARY KEY,
      equipmentId TEXT,
      clientId TEXT,
      vesselTag TEXT, description TEXT, pidRef TEXT, serviceFluid TEXT,
      material TEXT, nominalOD REAL, nominalWall REAL, millUT REAL,
      designPressure REAL, designTemp REAL, corrosionAllowance REAL,
      inServiceDate TEXT,
      circuits TEXT, readings TEXT,
      inspectorName TEXT, inspectorCert TEXT,
      inspectionDate TEXT, nextDueDate TEXT,
      inspectionHistory TEXT, asmeMinThickness REAL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS procedures (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT NOT NULL,
      regulationRef TEXT NOT NULL,
      rev TEXT NOT NULL,
      revDate TEXT NOT NULL,
      content TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS electrode_materials (
      id TEXT PRIMARY KEY,
      awsSpec TEXT NOT NULL,
      enIsoSpec TEXT NOT NULL,
      gostSpec TEXT,
      jisSpec TEXT,
      ksSpec TEXT,
      csaSpec TEXT,
      werkstoffSpec TEXT,
      notes TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS welding_procedure_specs (
      id TEXT PRIMARY KEY,
      workOrderId TEXT,
      wpsNo TEXT, revision TEXT, date TEXT, supportingPqr TEXT,
      companyName TEXT, companyAddress TEXT,
      materialSpec TEXT, pNumber TEXT, groupNumber TEXT, thicknessRange TEXT, diameterRange TEXT, materialCondition TEXT,
      jointType TEXT, grooveType TEXT, grooveAngle TEXT, rootOpening TEXT, rootFace TEXT, backing TEXT, backingMaterial TEXT,
      fillerMetalAWS TEXT, fillerMetalFNo TEXT, fillerMetalSize TEXT, depositArea TEXT, consumableInsert TEXT, fluxType TEXT,
      weldingPosition TEXT, positionOfProgression TEXT,
      preheatTemp TEXT, preheatMethod TEXT, interpassTemp TEXT,
      pwhtRequired TEXT, pwhtTemp TEXT, pwhtTime TEXT, pwhtMethod TEXT,
      shieldingGasType TEXT, shieldingGasFlowRate TEXT,
      trailingGasType TEXT, trailingGasFlowRate TEXT,
      backingGasType TEXT, backingGasFlowRate TEXT,
      process TEXT, currentType TEXT, currentAmps TEXT, voltageRange TEXT, travelSpeed TEXT, wireFeedSpeed TEXT, technique TEXT,
      tensileTest TEXT, bendTest TEXT, impactTest TEXT, hardnessTest TEXT, ndeRequired TEXT,
      preparedByName TEXT, preparedByTitle TEXT, preparedByDate TEXT,
      checkedByName TEXT, checkedByTitle TEXT, checkedByDate TEXT,
      approvedByName TEXT, approvedByTitle TEXT, approvedByDate TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS procedure_qualification_records (
      id TEXT PRIMARY KEY,
      companyName TEXT, pqrNumber TEXT, wpsNumber TEXT, date TEXT, weldingProcess TEXT,
      baseMetal1 TEXT, baseMetal2 TEXT, thickness TEXT, fillerMetal TEXT,
      tensileStrength TEXT, bendTest TEXT, impactTest TEXT, hardnessTest TEXT, ndtMethod TEXT, result TEXT, notes TEXT,
      preparedByName TEXT, preparedByTitle TEXT, preparedByDate TEXT,
      checkedByName TEXT, checkedByTitle TEXT, checkedByDate TEXT,
      approvedByName TEXT, approvedByTitle TEXT, approvedByDate TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS welder_qualification_tests (
      id TEXT PRIMARY KEY,
      companyName TEXT, welderName TEXT, welderId TEXT, date TEXT,
      weldingProcess TEXT, position TEXT, pipeDiameter TEXT, wallThickness TEXT, material TEXT, fillerMetal TEXT,
      visualInspection TEXT, bendTest TEXT, radiography TEXT, testResult TEXT, notes TEXT,
      testConductedBy TEXT, witnessedBy TEXT, approvalDate TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS en_wps (
      id TEXT PRIMARY KEY,
      wpsNumber TEXT, revision TEXT, wpqrNumber TEXT,
      manufacturer TEXT, jointType TEXT, weldType TEXT, weldPreparation TEXT,
      preparationCleaning TEXT, parentMaterialGroup TEXT, materialThickness TEXT,
      outsideDiameter TEXT, weldingPosition TEXT, otherInfo TEXT,
      rootGap TEXT, rootFace TEXT, groovePreparation TEXT, bevelAngle TEXT,
      runs TEXT,
      fillerDesignation TEXT, specialBaking TEXT, designationGasFlux TEXT,
      shieldingGas TEXT, backingGas TEXT, shieldingFlowRate TEXT, backingFlowRate TEXT,
      tungstenElectrode TEXT, backGouging TEXT,
      preheatTemp TEXT, interpassTemp TEXT, preheatMaintenance TEXT,
      pwht TEXT, pwhtTime TEXT, pwhtTemperature TEXT, pwhtMethod TEXT, heatingCoolingRate TEXT,
      weaving TEXT, oscillationAmplitude TEXT, oscillationFrequency TEXT,
      oscillationMethod TEXT, pulseWelding TEXT, contactTubeDistance TEXT,
      plasmaWelding TEXT, torchAngle TEXT, otherInfo2 TEXT,
      notes TEXT,
      preparedByName TEXT, preparedByTitle TEXT, preparedByDate TEXT,
      checkedByName TEXT, checkedByTitle TEXT, checkedByDate TEXT,
      approvedByName TEXT, approvedByTitle TEXT, approvedByDate TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS en_pqr (
      id TEXT PRIMARY KEY,
      pqrNumber TEXT, pqrRevision TEXT, pqrDate TEXT,
      pwpsNumber TEXT, pwpsRevision TEXT,
      weldedTo TEXT, productForm TEXT, specification TEXT, groupNo TEXT,
      diameter TEXT, thickness TEXT, notes TEXT,
      jointDesign TEXT, backing TEXT, retainers TEXT, grooveAngle TEXT, rootOpening TEXT, rootFace TEXT,
      process1 TEXT, type1 TEXT, process2 TEXT, type2 TEXT,
      fillerManufacturer TEXT, fillerDesignationType TEXT, fillerDesignation TEXT,
      fillerSize TEXT, depositedThickness TEXT, mmaCoating TEXT,
      position TEXT, preheatTemp TEXT, interpassTemp TEXT,
      shieldingGas TEXT, shieldingFlow TEXT, shieldingComposition TEXT,
      backingGas TEXT, backingFlow TEXT, backingComposition TEXT,
      fillerSizeRoot TEXT, fillerSizeHot TEXT, fillerSizeFill TEXT, fillerSizeCap TEXT,
      tungstenSize TEXT, dcPulsing TEXT,
      weaveType TEXT, maxRunWidth TEXT, multiSinglePass TEXT,
      closedChamber TEXT, surfacePrep TEXT, interpassCleaning TEXT, backGougingMethod TEXT,
      approvedJointType TEXT, approvedParentMetal TEXT, approvedThickness TEXT,
      approvedDiameter TEXT, approvedFilletThroat TEXT, approvedBranchAngle TEXT,
      approvedPreheat TEXT, approvedInterpass TEXT, approvedPWHT TEXT,
      approvedProcess TEXT, approvedProcessType TEXT, approvedWeldedThickness TEXT,
      approvedWeldedDiameter TEXT, approvedFillerType TEXT, approvedShieldingGas TEXT,
      approvedPosition TEXT, approvedPreheatTemp TEXT, approvedInterpassTemp TEXT,
      approvedCurrentPolarity TEXT, approvedMultiSingle TEXT, approvedHeatInput TEXT,
      approvedMetalTransfer TEXT, approvedBackingGas TEXT,
      weldRunData TEXT,
      visualTest TEXT, ptMpiTest TEXT, rtUtTest TEXT, temperature TEXT,
      examiner TEXT, referenceNo TEXT,
      tensileData TEXT, bendData TEXT,
      impactType TEXT, impactSize TEXT, impactRequirement TEXT,
      impactWeldMetal TEXT, impactFL TEXT, impactFL2mm TEXT, impactFL5mm TEXT,
      macroExamination TEXT, hardnessTest TEXT,
      additionalTests TEXT, otherNotes TEXT,
      preparedByName TEXT, preparedByTitle TEXT, preparedByDate TEXT,
      checkedByName TEXT, checkedByTitle TEXT, checkedByDate TEXT,
      approvedByName TEXT, approvedByTitle TEXT, approvedByDate TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS en_wqt (
      id TEXT PRIMARY KEY,
      certificateNo TEXT, dateOfWelding TEXT, testStandard TEXT, testLevel TEXT,
      welderName TEXT, welderIdNo TEXT, dateOfBirth TEXT, employer TEXT,
      productForm TEXT, materialType TEXT, materialGroup TEXT, materialSpec TEXT,
      testPieceDimensions TEXT, jointType TEXT, weldType TEXT, weldingProcess TEXT,
      backing TEXT, grooveAngle TEXT, rootOpening TEXT, rootFace TEXT,
      fillerMetalRoot TEXT, fillerMetalFill TEXT, fillerMetalCap TEXT,
      shieldingGasRoot TEXT, shieldingGasFillCap TEXT,
      weldingPosition TEXT,
      rootProcess TEXT, rootFillerClass TEXT, rootFillerDia TEXT, rootCurrentPolarity TEXT,
      rootAmps TEXT, rootVolts TEXT, rootSpeed TEXT, rootHeatInput TEXT, rootKFactor TEXT,
      hotProcess TEXT, hotFillerClass TEXT, hotFillerDia TEXT, hotCurrentPolarity TEXT,
      hotAmps TEXT, hotVolts TEXT, hotSpeed TEXT, hotHeatInput TEXT, hotKFactor TEXT,
      fillProcess TEXT, fillFillerClass TEXT, fillFillerDia TEXT, fillCurrentPolarity TEXT,
      fillAmps TEXT, fillVolts TEXT, fillSpeed TEXT, fillHeatInput TEXT, fillKFactor TEXT,
      capProcess TEXT, capFillerClass TEXT, capFillerDia TEXT, capCurrentPolarity TEXT,
      capAmps TEXT, capVolts TEXT, capSpeed TEXT, capHeatInput TEXT, capKFactor TEXT,
      preheatTemp TEXT, interpassTemp TEXT,
      tungstenType TEXT, tungstenSize TEXT,
      weldingTechnique TEXT, weaveOrStringer TEXT, maxWeaveWidth TEXT,
      cleaningMethod TEXT, backGouging TEXT, surfacePrep TEXT,
      multiSinglePass TEXT, closedChamber TEXT,
      visualInspection TEXT, visualRemarks TEXT,
      ptMpiTest TEXT, ptMpiRemarks TEXT,
      rtUtTest TEXT, rtUtRemarks TEXT, rtUtReferenceNo TEXT,
      bendTestType TEXT, bendTestResult TEXT, bendTestFormerDiameter TEXT,
      bendTestAngle TEXT, bendTestRemarks TEXT,
      bendSpecimen1 TEXT, bendSpecimen2 TEXT, bendSpecimen3 TEXT, bendSpecimen4 TEXT,
      fractureTest TEXT, fractureRemarks TEXT,
      macroscopicExam TEXT, macroscopicRemarks TEXT,
      hardnessTest TEXT, hardnessRemarks TEXT,
      tensileTest TEXT, tensileRemarks TEXT,
      otherTests TEXT, otherRemarks TEXT,
      overallResult TEXT, remarks TEXT,
      testedByName TEXT, testedByTitle TEXT, testedByDate TEXT,
      witnessedByName TEXT, witnessedByTitle TEXT, witnessedByDate TEXT,
      approvedByName TEXT, approvedByTitle TEXT, approvedByDate TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
  `);
};

const createWeldingJointDesignsTable = async (database: WrappedDatabase) => {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS welding_joint_designs (
      id TEXT PRIMARY KEY,
      jointName TEXT NOT NULL,
      jointType TEXT NOT NULL,
      standard TEXT,
      description TEXT,
      weldPreparation TEXT,
      backingStrip TEXT,
      rootGap TEXT,
      rootFace TEXT,
      bevelAngle TEXT,
      includedAngle TEXT,
      notes TEXT,
      photoUri TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
  `);
  await createWeldingJointDesignsTable(database);
};

const seedSteelMaterials = async (database: WrappedDatabase) => {
  const count = await database.getFirstAsync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM steel_materials');
  if (count && count.cnt > 0) return;

  const materials = [
    { id: 'sm-001', materialGrade: 'SA-516 Grade 70', materialType: 'Carbon Steel', standard: 'ASME SA-516/SA-516M', tensileStrength: '485-620 MPa', yieldStrength: '260 MPa (min)', elongation: '21% (min)', impactStrength: '27 J at -46°C', chemicalComposition: 'C:0.28, Mn:0.85-1.20, P:0.025, S:0.025, Si:0.15-0.40', maxThickness: '200mm', temperatureRange: '-46°C to 540°C', applications: 'Pressure vessels, boilers, storage tanks', notes: 'Widely used for moderate and lower temperature service' },
    { id: 'sm-002', materialGrade: 'SA-516 Grade 60', materialType: 'Carbon Steel', standard: 'ASME SA-516/SA-516M', tensileStrength: '415-550 MPa', yieldStrength: '220 MPa (min)', elongation: '21% (min)', impactStrength: '27 J at -46°C', chemicalComposition: 'C:0.28, Mn:0.60-0.90, P:0.025, S:0.025, Si:0.15-0.40', maxThickness: '200mm', temperatureRange: '-46°C to 540°C', applications: 'Pressure vessels, boilers', notes: 'For moderate and lower temperature service' },
    { id: 'sm-003', materialGrade: 'SA-105', materialType: 'Carbon Steel Forging', standard: 'ASME SA-105/SA-105M', tensileStrength: '485 MPa (min)', yieldStrength: '250 MPa (min)', elongation: '22% (min)', impactStrength: '27 J at -29°C', chemicalComposition: 'C:0.35, Mn:0.60-1.05, P:0.035, S:0.040, Si:0.10-0.35', maxThickness: 'N/A (forging)', temperatureRange: '-29°C to 425°C', applications: 'Flanges, fittings, valves for pressure service', notes: 'Standard specification for carbon steel forgings' },
    { id: 'sm-004', materialGrade: 'SA-106 Grade B', materialType: 'Carbon Steel Pipe', standard: 'ASME SA-106/SA-106M', tensileStrength: '415 MPa (min)', yieldStrength: '240 MPa (min)', elongation: '30% (min)', impactStrength: 'N/A', chemicalComposition: 'C:0.30, Mn:0.29-1.06, P:0.035, S:0.035, Si:0.10 min', maxThickness: 'N/A (pipe)', temperatureRange: '-29°C to 540°C', applications: 'High temperature service pipes, boilers, heat exchangers', notes: 'Seamless carbon steel pipe for high temperature service' },
    { id: 'sm-005', materialGrade: 'SA-240 Type 304L', materialType: 'Stainless Steel', standard: 'ASME SA-240/SA-240M', tensileStrength: '485 MPa (min)', yieldStrength: '170 MPa (min)', elongation: '40% (min)', impactStrength: 'N/A', chemicalComposition: 'C:0.03, Mn:2.00, P:0.045, S:0.030, Si:0.75, Cr:18.0-20.0, Ni:8.0-12.0', maxThickness: '200mm', temperatureRange: '-196°C to 425°C', applications: 'Corrosive environments, chemical processing, food industry', notes: 'Low carbon austenitic stainless steel' },
    { id: 'sm-006', materialGrade: 'SA-240 Type 316L', materialType: 'Stainless Steel', standard: 'ASME SA-240/SA-240M', tensileStrength: '485 MPa (min)', yieldStrength: '170 MPa (min)', elongation: '40% (min)', impactStrength: 'N/A', chemicalComposition: 'C:0.03, Mn:2.00, P:0.045, S:0.030, Si:0.75, Cr:16.0-18.0, Ni:10.0-14.0, Mo:2.0-3.0', maxThickness: '200mm', temperatureRange: '-196°C to 425°C', applications: 'Chemical processing, marine, pharmaceutical', notes: 'Molybdenum-bearing austenitic stainless steel' },
    { id: 'sm-007', materialGrade: 'SA-387 Grade 11 Class 2', materialType: 'Chrome-Moly Alloy Steel', standard: 'ASME SA-387/SA-387M', tensileStrength: '515 MPa (min)', yieldStrength: '310 MPa (min)', elongation: '22% (min)', impactStrength: '27 J at -29°C', chemicalComposition: 'C:0.05-0.17, Mn:0.40-0.65, Cr:1.00-1.50, Mo:0.45-0.65', maxThickness: '200mm', temperatureRange: '-29°C to 600°C', applications: 'High temperature pressure vessels, boilers, heat exchangers', notes: 'Chromium-molybdenum alloy steel for elevated temperature service' },
    { id: 'sm-008', materialGrade: 'SA-387 Grade 22 Class 2', materialType: 'Chrome-Moly Alloy Steel', standard: 'ASME SA-387/SA-387M', tensileStrength: '515 MPa (min)', yieldStrength: '310 MPa (min)', elongation: '22% (min)', impactStrength: '27 J at -29°C', chemicalComposition: 'C:0.05-0.15, Mn:0.30-0.60, Cr:2.00-2.50, Mo:0.90-1.10', maxThickness: '200mm', temperatureRange: '-29°C to 600°C', applications: 'High temperature reactors, hydroprocessing, power generation', notes: '2.25Cr-1Mo alloy steel for high temperature service' },
    { id: 'sm-009', materialGrade: 'SA-517 Grade F', materialType: 'High-Strength Alloy Steel', standard: 'ASME SA-517/SA-517M', tensileStrength: '725-930 MPa', yieldStrength: '620 MPa (min)', elongation: '16% (min)', impactStrength: '27 J at -46°C', chemicalComposition: 'C:0.10-0.20, Mn:0.60-1.00, Cr:0.40-0.65, Mo:0.40-0.60', maxThickness: '150mm', temperatureRange: '-46°C to 400°C', applications: 'Pressure vessels, boilers, heavy plate structures', notes: 'Quenched and tempered alloy steel plate' },
    { id: 'sm-010', materialGrade: 'SA-204 Grade A', materialType: 'Molybdenum Alloy Steel', standard: 'ASME SA-204/SA-204M', tensileStrength: '450 MPa (min)', yieldStrength: '275 MPa (min)', elongation: '23% (min)', impactStrength: '27 J at -29°C', chemicalComposition: 'C:0.18, Mn:0.40-0.90, Mo:0.45-0.60', maxThickness: '200mm', temperatureRange: '-29°C to 540°C', applications: 'Pressure vessels, boilers for elevated temperature service', notes: 'Molybdenum alloy steel plates for pressure vessels' },
  ];

  for (const material of materials) {
    const now = new Date().toISOString();
    await database.runAsync(
      `INSERT INTO steel_materials (id, materialGrade, materialType, standard, tensileStrength, yieldStrength, elongation, impactStrength, chemicalComposition, maxThickness, temperatureRange, applications, notes, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [material.id, material.materialGrade, material.materialType, material.standard, material.tensileStrength, material.yieldStrength, material.elongation, material.impactStrength, material.chemicalComposition, material.maxThickness, material.temperatureRange, material.applications, material.notes, now, now]
    );
  }
};

const seedProcedures = async (database: WrappedDatabase) => {
  const now = new Date().toISOString();

  const cs = {purpose:'Establish safe work procedures for confined space entry during inspection, repair, and maintenance of pressure vessels, boilers, and piping.',scope:'All employees, contractors, and subcontractors entering confined spaces.',references:['OSHA 29 CFR 1910.146','ASME PCC-2 Article 5','ASME Section V NDE','NFPA 350'],definitions:['Confined Space: Large enough to enter, limited entry/exit, not for continuous occupancy.','Permit-Required: Contains hazardous atmosphere potential.','Attendant: Person outside monitoring entrants.','Entry Supervisor: Authorizes entry conditions.'],hazards:['Oxygen deficiency/enrichment, flammable gases, toxic vapors','Engulfment, entrapment, mechanical hazards','Communication difficulties','Delayed rescue'],ppe:['SCBA or supplied air respirator','4-gas monitor (O2, LEL, CO, H2S)','Hard hat, safety harness with lifeline','Chemical-resistant gloves, safety glasses, steel-toed boots'],procedure:['Identify confined spaces using drawings and inspection','Classify as permit-required or non-permit-required','Post warning signs at entry points','Complete Confined Space Entry Permit','Test atmosphere before entry','Ventilate continuously with forced-air blower','Establish communication between entrant and attendant','Position rescue team and equipment at entry','Entrant dons PPE and enters with attendant monitoring','Continuous atmospheric monitoring throughout entry','Exit immediately if alarm sounds or unsafe conditions','Complete permit closure and debrief'],acceptanceCriteria:['No atmospheric readings outside limits','Continuous communication maintained','All PPE functional','Rescue equipment ready'],safetyRequirements:['Barricade entry area','Attendant at each entry point','Emergency rescue plan reviewed','All entrants trained and certified'],responsibilities:[{role:'Entry Supervisor',duty:'Authorize entry, coordinate rescue'},{role:'Attendant',duty:'Monitor entrants, initiate rescue'},{role:'Entrant',duty:'Follow permit, report hazards'},{role:'Safety Officer',duty:'Review permits, conduct audits'}],revisionHistory:[{rev:'Rev. 1',date:'2023-06-01',description:'Initial release'},{rev:'Rev. 2',date:'2024-03-15',description:'Updated PPE and rescue procedures'},{rev:'Rev. 3',date:'2025-01-15',description:'Added NFPA 350 reference'}]};

  const ht = {purpose:'Verify structural integrity and leak tightness of pressure vessels, piping, and components.',scope:'Hydrostatic testing of new, repaired, and altered pressure equipment per ASME BPVC.',references:['ASME BPVC VIII Div.1 UG-99 to UG-102','ASME PCC-2 Article 5.0','ASME B31.3 Process Piping','API 510'],definitions:['Test Pressure: 1.3 x MAWP x (stress ratio) per UG-99(b)','MAWP: Maximum Allowable Working Pressure','Hold Time: Min 30 min vessels, 10 min piping','MDMT: Minimum Design Metal Temperature'],testParameters:[{parameter:'Standard Test Pressure',specification:'1.3 x MAWP x (stress ratio)',reference:'UG-99(b)'},{parameter:'Minimum Test Pressure',specification:'Not less than 1.1 x MAWP',reference:'ASME VIII Div.1'},{parameter:'Test Fluid',specification:'Clean water (chloride <= 50ppm for SS)',reference:'UW-50'},{parameter:'Metal Temperature',specification:'>= 30F above MDMT, min 60F',reference:'UG-99(h)'},{parameter:'Hold Duration',specification:'Min 30 min vessel / 10 min piping',reference:'UG-99(b)'},{parameter:'Visual Inspection',specification:'No leakage, permanent deformation',reference:'UG-99(g)'}],prerequisites:['NDE completed per ASME BPVC V','MAWP and test pressure calculations verified','Blind flanges rated for test pressure','PRDs removed or isolated','Area barricaded'],equipment:['Certified hydrostatic test pump','Dual-range certified pressure gauges (+/-1%)','Test plugs, blind flanges, fittings','Thermometer','Barricade tape and warning signs'],procedure:['Pre-Test: Verify NDE completion, confirm calculations','Filling: Fill with clean water from lowest point, vent air from high points','Pressurization: Raise in stages (50%, 75%, full test pressure), rate not exceed 10%/min','Hold: Maintain min 30 min vessels or 10 min piping, record every 5 min','Inspection: Examine all joints, welds, flanges for leaks or distortion','Depressurization: Reduce gradually (max 25 psi/min), rinse chloride residues for SS','Documentation: Complete Hydrostatic Test Report with actual values'],acceptanceCriteria:['No visible leaks at any joint or weld','No permanent deformation','Pressure stable during hold','No bulging, cracking, or distortion'],safetyRequirements:['Personnel clear during pressurization','Calibrated gauges only','Test pressure not exceed 90% yield','Depressurize completely before removing plugs'],responsibilities:[{role:'Test Engineer',duty:'Authorize test, verify calculations'},{role:'Test Operator',duty:'Operate pump, monitor pressure'},{role:'Inspector',duty:'Visual inspection, verify acceptance'},{role:'Safety Officer',duty:'Ensure barricade, oversee safety'}],revisionHistory:[{rev:'Rev. A',date:'2023-06-01',description:'Initial release'},{rev:'Rev. B',date:'2024-09-15',description:'Updated ASME references'},{rev:'Rev. C',date:'2026-07-26',description:'Updated stress values, added PED reference'}]};

  const bt = {purpose:'Detect leaks at welded joints and mechanical connections on pressure vessels, piping, and fittings.',scope:'Bubble testing during manufacture, repair, alteration, or in-service inspection.',references:['ASME Section V Article 6','ASME Section V Article 10','ASME PCC-2 Article 10','ASME B31.3'],definitions:['Bubble Test: Pressurized air/gas + soap solution detects leaks by bubble formation.','Test Pressure: 1.0x to 1.1x MAWP or as specified.','Surfactant: Soap-based solution applied to test surface.'],prerequisites:['Hydrostatic test completed and accepted','Surfaces cleaned and free of oil, grease, dirt','Welded joints ground smooth','Oil-free air or nitrogen supply available','Certified gauge installed'],equipment:['Pressurized air/gas supply','Pressure regulator with gauge','Certified test pressure gauge','Bubble solution (commercial or soap-water 10:1)','Application brush or spray bottle','Magnifying glass (5x-10x)','Marking crayon/chalk'],procedure:['Complete Pre-Test Checklist','Pressurize to specified test pressure','Verify pressure stabilization (gauge constant 5 min)','Apply bubble solution uniformly over all joints','Allow solution to settle 1-2 minutes','Visually inspect each joint for bubble formation','Use magnifying glass for critical joints','Mark any leak locations with crayon/chalk','Record leak locations, size, and bubble rate','If leaks found, depressurize, repair, and re-test','Document all test results and final disposition'],acceptanceCriteria:['No bubble formation (zero tolerance for vessels)','For piping: rate < 1 bubble/min per location','No continuous stream from any location','Pressure stable (<=1% drop during test)'],safetyRequirements:['Safety glasses and hearing protection','Do not exceed test pressure','Stand clear of openings','Adequate ventilation for nitrogen','Depressurize before applying solution'],responsibilities:[{role:'Test Technician',duty:'Apply solution, inspect for leaks'},{role:'Test Operator',duty:'Control pressurization, monitor gauge'},{role:'Inspector',duty:'Verify acceptance criteria'}],revisionHistory:[{rev:'Rev. 1',date:'2023-11-01',description:'Initial release'},{rev:'Rev. 2',date:'2025-03-10',description:'Added safety requirements'}]};

  try {
    await database.runAsync(
      'INSERT INTO procedures (id, name, code, regulationRef, rev, revDate, content, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['proc-001', 'Confined Space Procedure', 'CSP-001', 'OSHA 29 CFR 1910.146 / ASME PCC-2 Article 5', 'Rev. 3', '2025-01-15', JSON.stringify(cs), now, now]
    );
  } catch (e) { console.error('proc-001 FAILED:', e); }

  try {
    await database.runAsync(
      'INSERT INTO procedures (id, name, code, regulationRef, rev, revDate, content, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['proc-002', 'Hydrostatic Test Procedure', 'HYDRO-PRC-1029-R03', 'ASME BPVC VIII Div.1 UG-99 / ASME PCC-2 Article 5.0', 'Rev. C', '2026-07-26', JSON.stringify(ht), now, now]
    );
  } catch (e) { console.error('proc-002 FAILED:', e); }

  try {
    await database.runAsync(
      'INSERT INTO procedures (id, name, code, regulationRef, rev, revDate, content, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['proc-003', 'Bubble Test Procedure', 'BTP-001', 'ASME Section V Article 6 / ASME PCC-2 Article 10', 'Rev. 2', '2025-03-10', JSON.stringify(bt), now, now]
    );
  } catch (e) { console.error('proc-003 FAILED:', e); }
};

const seedElectrodeMaterials = async (database: WrappedDatabase) => {
  const now = new Date().toISOString();
  const electrodes = [
    { id: 'em-001', awsSpec: 'SFA/AWS A5.1:E7024', enIsoSpec: 'EN ISO 2560-A:E 42 0 RR 73', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '', notes: 'Iron powder titania electrode' },
    { id: 'em-002', awsSpec: 'SFA/AWS A5.1:E7016', enIsoSpec: 'EN ISO 2560-A:E 42 4B 12 H5', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '', notes: 'Low hydrogen potassium electrode' },
    { id: 'em-003', awsSpec: 'SFA/AWS A5.1:E6010', enIsoSpec: 'EN ISO 2560-A:E 38 2 C 21', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '', notes: 'Cellulose sodium electrode' },
    { id: 'em-004', awsSpec: 'SFA/AWS A5.1:E7018', enIsoSpec: 'EN ISO 2560-A:E 42 4 B 32 H5', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '', notes: 'Low hydrogen iron powder electrode' },
    { id: 'em-005', awsSpec: 'SFA/AWS A5.5:E7010-P1', enIsoSpec: 'EN ISO 2560-A:E 42 2 Z C 21', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '', notes: 'Cellulose electrode for pipeline' },
    { id: 'em-006', awsSpec: 'SFA/AWS A5.1:E6013', enIsoSpec: 'EN ISO 2560-A:E 38 0 RC 11', gostSpec: 'GOST 9467-75:E46', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '', notes: 'Titania potassium electrode' },
    { id: 'em-007', awsSpec: 'SFA/AWS A5.1:E7016-1', enIsoSpec: 'EN ISO 2560-A:E42 5 B 12 H5', gostSpec: 'GOST 9467-75:E50A', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '', notes: 'Low hydrogen with increased toughness' },
    { id: 'em-008', awsSpec: 'SFA/AWS A5.1:E6013', enIsoSpec: 'EN ISO 2560-A:E 38 0 RC 11', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '', notes: 'General purpose titania electrode' },
    { id: 'em-009', awsSpec: 'SFA/AWS A5.1:E6019', enIsoSpec: 'EN ISO 2560-A:E 35 2 RA 11', gostSpec: '', jisSpec: 'JIS:D4301', ksSpec: 'KS:E4301', csaSpec: '', werkstoffSpec: '', notes: 'Iron powder titania electrode' },
    { id: 'em-010', awsSpec: 'SFA/AWS A5.5:E8010-P1', enIsoSpec: 'EN ISO 2560-A:E 46 3 1NiMo C 21', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '', notes: 'Cellulose electrode for high strength steel' },
    { id: 'em-011', awsSpec: 'SFA/AWS A5.5:E8018-C1', enIsoSpec: 'EN ISO 2560-A:E 46 6 2Ni B 32 H5', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '', notes: '2.5% Nickel low hydrogen electrode' },
    { id: 'em-012', awsSpec: 'SFA/AWS A5.5:E8016-C2', enIsoSpec: 'EN ISO 2560-A:E 46 6 3 Ni B 12 H5', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '', notes: '3.5% Nickel low hydrogen electrode' },
    { id: 'em-013', awsSpec: 'SFA/AWS A5.5:E7018-A1', enIsoSpec: 'EN ISO 3580-A:E Mo B 3 2 H5', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '', notes: '0.5% Molybdenum low hydrogen electrode' },
    { id: 'em-014', awsSpec: 'SFA/AWS A5.4:E316L-17', enIsoSpec: 'EN ISO 3581-A:E 19 12 3 L R 1 2', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: 'CSA W48:E316L-17', werkstoffSpec: '1.4430', notes: 'Extra low carbon 316L rutile' },
    { id: 'em-015', awsSpec: 'SFA/AWS A5.4:E316L-15', enIsoSpec: 'EN ISO 3581-A:E 19 12 3 L B 2 2', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '1.4430', notes: 'Extra low carbon 316L basic' },
    { id: 'em-016', awsSpec: 'SFA/AWS A5.4:E318-17', enIsoSpec: 'EN ISO 3581-A:E 19 12 3 Nb R 3 2', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '1.4576', notes: '318 rutile with niobium stabilization' },
    { id: 'em-017', awsSpec: 'SFA/AWS A5.4:E318-15', enIsoSpec: 'EN ISO 3581-A:E 19 12 3 Nb B 42', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '1.4576', notes: '318 basic with niobium stabilization' },
    { id: 'em-018', awsSpec: 'SFA/AWS A5.4:E317L-17', enIsoSpec: 'EN ISO 3581-A:E Z 19 13 4 N L R 3 2', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '', notes: '317L extra low carbon rutile' },
    { id: 'em-019', awsSpec: 'SFA/AWS A5.4:E309L-17', enIsoSpec: 'EN ISO 3581-A:E 23 12 L R 3 2', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: 'CSA W48:E309L-17', werkstoffSpec: '', notes: '309L extra low carbon rutile' },
    { id: 'em-020', awsSpec: 'SFA/AWS A5.4:E309LMo-17', enIsoSpec: 'EN ISO 3581-A:E 23 12 2 L R 3 2', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '', notes: '309LMo extra low carbon with molybdenum' },
    { id: 'em-021', awsSpec: 'SFA/AWS A5.4:E309L-15', enIsoSpec: 'EN ISO 3581-A:E 23 12 L B 4 2', gostSpec: '', jisSpec: '', ksSpec: '', csaSpec: '', werkstoffSpec: '1.4332', notes: '309L extra low carbon basic' },
  ];

  for (const e of electrodes) {
    try {
      await database.runAsync(
        'INSERT INTO electrode_materials (id, awsSpec, enIsoSpec, gostSpec, jisSpec, ksSpec, csaSpec, werkstoffSpec, notes, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [e.id, e.awsSpec, e.enIsoSpec, e.gostSpec, e.jisSpec, e.ksSpec, e.csaSpec, e.werkstoffSpec, e.notes, now, now]
      );
    } catch (err) { console.error(e.id + ' FAILED:', err); }
  }
};

