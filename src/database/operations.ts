import { getDatabase } from './index';
import {
  Client,
  Equipment,
  WorkOrder,
  AssessmentForm,
  MethodStatement,
  InspectionTestPlan,
  JobSafetyAnalysis,
  JobCompletionReport,
  SteelMaterial,
  ThicknessMeasurement,
  HydrostaticTestReport,
  Procedure,
  ElectrodeMaterial,
  WeldingProcedureSpec,
} from '../types';
import { v4 as uuidv4 } from 'uuid';

// ─── Client Operations ────────────────────────────────────────────────
export const clientOperations = {
  getAll: async (): Promise<Client[]> => {
    const db = await getDatabase();
    return db.getAllAsync<Client>('SELECT * FROM clients ORDER BY createdAt DESC');
  },

  getById: async (id: string): Promise<Client | null> => {
    const db = await getDatabase();
    return db.getFirstAsync<Client>('SELECT * FROM clients WHERE id = ?', [id]);
  },

  create: async (client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Promise<Client> => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO clients (id, companyName, contactPerson, email, phone, address, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, client.companyName, client.contactPerson, client.email, client.phone, client.address, now, now]
    );
    return { id, ...client, createdAt: now, updatedAt: now };
  },

  update: async (id: string, client: Partial<Client>): Promise<void> => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields = [];
    const values = [];
    if (client.companyName !== undefined) { fields.push('companyName = ?'); values.push(client.companyName); }
    if (client.contactPerson !== undefined) { fields.push('contactPerson = ?'); values.push(client.contactPerson); }
    if (client.email !== undefined) { fields.push('email = ?'); values.push(client.email); }
    if (client.phone !== undefined) { fields.push('phone = ?'); values.push(client.phone); }
    if (client.address !== undefined) { fields.push('address = ?'); values.push(client.address); }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE clients SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete: async (id: string): Promise<void> => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM clients WHERE id = ?', [id]);
  },
};

// ─── Equipment Operations ─────────────────────────────────────────────
export const equipmentOperations = {
  getAll: async (): Promise<Equipment[]> => {
    const db = await getDatabase();
    return db.getAllAsync<Equipment>('SELECT * FROM equipment ORDER BY createdAt DESC');
  },

  getByClientId: async (clientId: string): Promise<Equipment[]> => {
    const db = await getDatabase();
    return db.getAllAsync<Equipment>('SELECT * FROM equipment WHERE clientId = ? ORDER BY createdAt DESC', [clientId]);
  },

  getById: async (id: string): Promise<Equipment | null> => {
    const db = await getDatabase();
    return db.getFirstAsync<Equipment>('SELECT * FROM equipment WHERE id = ?', [id]);
  },

  create: async (equipment: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Equipment> => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO equipment (id, clientId, type, registrationNumber, name, manufacturer, yearOfManufacture, capacity, workingPressure, testPressure, designCode, size, designPressure, designTemperature, shellHeadMaterial, fuelType, numberOfTubes, heatingSurface, serialNumber, location, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, equipment.clientId, equipment.type, equipment.registrationNumber, equipment.name, equipment.manufacturer || '', equipment.yearOfManufacture || 0, equipment.capacity || '', equipment.workingPressure || '', equipment.testPressure || '', equipment.designCode || '', equipment.size || '', equipment.designPressure || '', equipment.designTemperature || '', equipment.shellHeadMaterial || '', equipment.fuelType || '', equipment.numberOfTubes || 0, equipment.heatingSurface || '', equipment.serialNumber || '', equipment.location || '', equipment.status, now, now]
    );
    return { id, ...equipment, createdAt: now, updatedAt: now };
  },

  update: async (id: string, equipment: Partial<Equipment>): Promise<void> => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields = [];
    const values = [];
    if (equipment.type !== undefined) { fields.push('type = ?'); values.push(equipment.type); }
    if (equipment.registrationNumber !== undefined) { fields.push('registrationNumber = ?'); values.push(equipment.registrationNumber); }
    if (equipment.name !== undefined) { fields.push('name = ?'); values.push(equipment.name); }
    if (equipment.manufacturer !== undefined) { fields.push('manufacturer = ?'); values.push(equipment.manufacturer); }
    if (equipment.yearOfManufacture !== undefined) { fields.push('yearOfManufacture = ?'); values.push(equipment.yearOfManufacture); }
    if (equipment.capacity !== undefined) { fields.push('capacity = ?'); values.push(equipment.capacity); }
    if (equipment.workingPressure !== undefined) { fields.push('workingPressure = ?'); values.push(equipment.workingPressure); }
    if (equipment.testPressure !== undefined) { fields.push('testPressure = ?'); values.push(equipment.testPressure); }
    if (equipment.designCode !== undefined) { fields.push('designCode = ?'); values.push(equipment.designCode); }
    if (equipment.size !== undefined) { fields.push('size = ?'); values.push(equipment.size); }
    if (equipment.designPressure !== undefined) { fields.push('designPressure = ?'); values.push(equipment.designPressure); }
    if (equipment.designTemperature !== undefined) { fields.push('designTemperature = ?'); values.push(equipment.designTemperature); }
    if (equipment.shellHeadMaterial !== undefined) { fields.push('shellHeadMaterial = ?'); values.push(equipment.shellHeadMaterial); }
    if (equipment.fuelType !== undefined) { fields.push('fuelType = ?'); values.push(equipment.fuelType); }
    if (equipment.numberOfTubes !== undefined) { fields.push('numberOfTubes = ?'); values.push(equipment.numberOfTubes); }
    if (equipment.heatingSurface !== undefined) { fields.push('heatingSurface = ?'); values.push(equipment.heatingSurface); }
    if (equipment.serialNumber !== undefined) { fields.push('serialNumber = ?'); values.push(equipment.serialNumber); }
    if (equipment.location !== undefined) { fields.push('location = ?'); values.push(equipment.location); }
    if (equipment.status !== undefined) { fields.push('status = ?'); values.push(equipment.status); }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE equipment SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete: async (id: string): Promise<void> => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM equipment WHERE id = ?', [id]);
  },
};

// ─── Work Order Operations ────────────────────────────────────────────
export const workOrderOperations = {
  getAll: async (): Promise<WorkOrder[]> => {
    const db = await getDatabase();
    return db.getAllAsync<WorkOrder>('SELECT * FROM work_orders ORDER BY createdAt DESC');
  },

  getByEquipmentId: async (equipmentId: string): Promise<WorkOrder[]> => {
    const db = await getDatabase();
    return db.getAllAsync<WorkOrder>('SELECT * FROM work_orders WHERE equipmentId = ? ORDER BY createdAt DESC', [equipmentId]);
  },

  getById: async (id: string): Promise<WorkOrder | null> => {
    const db = await getDatabase();
    return db.getFirstAsync<WorkOrder>('SELECT * FROM work_orders WHERE id = ?', [id]);
  },

  create: async (workOrder: Omit<WorkOrder, 'id' | 'createdAt' | 'updatedAt'>): Promise<WorkOrder> => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO work_orders (id, equipmentId, clientId, type, description, status, assignedEngineer, startDate, endDate, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, workOrder.equipmentId, workOrder.clientId, workOrder.type, workOrder.description || '', workOrder.status, workOrder.assignedEngineer || '', workOrder.startDate || '', workOrder.endDate || '', now, now]
    );
    return { id, ...workOrder, createdAt: now, updatedAt: now };
  },

  update: async (id: string, workOrder: Partial<WorkOrder>): Promise<void> => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields = [];
    const values = [];
    if (workOrder.description !== undefined) { fields.push('description = ?'); values.push(workOrder.description); }
    if (workOrder.status !== undefined) { fields.push('status = ?'); values.push(workOrder.status); }
    if (workOrder.assignedEngineer !== undefined) { fields.push('assignedEngineer = ?'); values.push(workOrder.assignedEngineer); }
    if (workOrder.endDate !== undefined) { fields.push('endDate = ?'); values.push(workOrder.endDate); }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE work_orders SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete: async (id: string): Promise<void> => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM work_orders WHERE id = ?', [id]);
  },
};

// ─── Assessment Form Operations ───────────────────────────────────────
const assessmentFormFields = [
  'assessmentDate', 'certificateExpirationDate', 'firstInspection',
  'equipmentLocationName', 'natureOfBusiness', 'kindOfInspection', 'certificateRenewal',
  'equipmentLocationAddress', 'certificateBusinessName', 'certificateContactName',
  'certificateContactEmail', 'certificateMailingAddress', 'invoiceBusinessName',
  'invoiceContactName', 'invoiceContactEmail', 'invoiceAddress',
  'equipmentType', 'equipmentTypeOther', 'certificateDuration',
  'equipmentUse', 'equipmentUseOther', 'orientation', 'length', 'diameter',
  'stampedMAWP', 'minPRDRequiredCapacity', 'numberOfPRDs', 'totalPRDCapacity',
  'setPressure1', 'capacity1', 'setPressure2', 'capacity2', 'setPressure3', 'capacity3',
  'overpressureProtectionByDesign', 'sizeFt3Gallons',
  'outstandingViolations', 'pressureTest', 'pressureTestPSI', 'pressureTestDate',
  'inspectorComments', 'adverseConditionsFound', 'requirements',
  'personExplainedName', 'personExplainedTitle', 'personExplainedEmail', 'personExplainedPhone',
  'nbCommissionNumber', 'employedBy', 'identificationNumber', 'inspectorSignature', 'inspectorDate',
  'complianceStatus', 'notes',
];

export const assessmentFormOperations = {
  getByWorkOrderId: async (workOrderId: string): Promise<AssessmentForm | null> => {
    const db = await getDatabase();
    return db.getFirstAsync<AssessmentForm>('SELECT * FROM assessment_forms WHERE workOrderId = ?', [workOrderId]);
  },

  create: async (form: Omit<AssessmentForm, 'id' | 'createdAt' | 'updatedAt'>): Promise<AssessmentForm> => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const cols = ['id', 'workOrderId', ...assessmentFormFields, 'createdAt', 'updatedAt'];
    const placeholders = cols.map(() => '?').join(', ');
    const values = [id, form.workOrderId, ...assessmentFormFields.map(f => (form as any)[f] !== undefined ? (form as any)[f] : ''), now, now];
    await db.runAsync(`INSERT INTO assessment_forms (${cols.join(', ')}) VALUES (${placeholders})`, values);
    return { id, ...form, createdAt: now, updatedAt: now };
  },

  update: async (id: string, form: Partial<AssessmentForm>): Promise<void> => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];
    for (const f of assessmentFormFields) {
      if ((form as any)[f] !== undefined) { fields.push(`${f} = ?`); values.push((form as any)[f]); }
    }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE assessment_forms SET ${fields.join(', ')} WHERE id = ?`, values);
  },
};

// ─── Method Statement Operations ──────────────────────────────────────
const methodStatementFields = [
  'docNo', 'revision', 'date', 'project', 'location', 'equipmentName', 'preparedBy', 'approvedBy',
  'scopeTitle', 'scopePurpose', 'scopeIncluded', 'scopeExcluded', 'scopeLocation',
  'refStandards', 'refProjectDocs', 'refDrawings',
  'manpower', 'majorEquipment', 'handTools', 'safetyEquipment', 'materials',
  'methodPreWork', 'methodIsolation', 'methodRemoval', 'methodInstallation', 'methodTesting',
  'methodInstallation2', 'methodTesting2', 'methodTesting3',
  'hazards', 'mandatoryPPE', 'taskPPE', 'envControls',
  'qualityActivities', 'holdPoints',
  'testingPreTest', 'testingPrep', 'testingFilling', 'testingPressurization', 'testingInspection', 'testingAcceptance', 'testingCompletion', 'testingRecom',
  'emergencyContacts', 'fireProcedures', 'injuryProcedures', 'confinedSpaceRescue',
  'preparedName', 'preparedDesignation', 'reviewedName', 'reviewedDesignation',
  'approvedName', 'approvedDesignation', 'clientName', 'clientDesignation',
];

export const methodStatementOperations = {
  getByWorkOrderId: async (workOrderId: string): Promise<MethodStatement | null> => {
    const db = await getDatabase();
    return db.getFirstAsync<MethodStatement>('SELECT * FROM method_statements WHERE workOrderId = ?', [workOrderId]);
  },

  create: async (form: Omit<MethodStatement, 'id' | 'createdAt' | 'updatedAt'>): Promise<MethodStatement> => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const cols = ['id', 'workOrderId', ...methodStatementFields, 'createdAt', 'updatedAt'];
    const placeholders = cols.map(() => '?').join(', ');
    const values = [id, form.workOrderId, ...methodStatementFields.map(f => (form as any)[f] !== undefined ? (form as any)[f] : ''), now, now];
    await db.runAsync(`INSERT INTO method_statements (${cols.join(', ')}) VALUES (${placeholders})`, values);
    return { id, ...form, createdAt: now, updatedAt: now };
  },

  update: async (id: string, form: Partial<MethodStatement>): Promise<void> => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];
    for (const f of methodStatementFields) {
      if ((form as any)[f] !== undefined) { fields.push(`${f} = ?`); values.push((form as any)[f]); }
    }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE method_statements SET ${fields.join(', ')} WHERE id = ?`, values);
  },
};

// ─── Inspection Test Plan Operations ──────────────────────────────────
const itpFields = ['docNo', 'project', 'client', 'rev', 'date', 'equipment', 'material', 'weldProcess', 'notes', 'rows'];

export const inspectionTestPlanOperations = {
  getByWorkOrderId: async (workOrderId: string): Promise<InspectionTestPlan | null> => {
    const db = await getDatabase();
    return db.getFirstAsync<InspectionTestPlan>('SELECT * FROM inspection_test_plans WHERE workOrderId = ?', [workOrderId]);
  },

  create: async (form: Omit<InspectionTestPlan, 'id' | 'createdAt' | 'updatedAt'>): Promise<InspectionTestPlan> => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const cols = ['id', 'workOrderId', ...itpFields, 'createdAt', 'updatedAt'];
    const placeholders = cols.map(() => '?').join(', ');
    const values = [id, form.workOrderId, ...itpFields.map(f => (form as any)[f] !== undefined ? (form as any)[f] : ''), now, now];
    await db.runAsync(`INSERT INTO inspection_test_plans (${cols.join(', ')}) VALUES (${placeholders})`, values);
    return { id, ...form, createdAt: now, updatedAt: now };
  },

  update: async (id: string, form: Partial<InspectionTestPlan>): Promise<void> => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];
    for (const f of itpFields) {
      if ((form as any)[f] !== undefined) { fields.push(`${f} = ?`); values.push((form as any)[f]); }
    }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE inspection_test_plans SET ${fields.join(', ')} WHERE id = ?`, values);
  },
};

// ─── Job Safety Analysis Operations ───────────────────────────────────
const jsaFields = ['jobTitle', 'date', 'location', 'refNo', 'equipmentRegNo', 'equipmentSerialNo', 'rows', 'ppeItems', 'safetyControls', 'responsibilities', 'emergencyProcedures', 'safetyOfficer', 'maintenanceSupervisor', 'operationsManager'];

export const jobSafetyAnalysisOperations = {
  getByWorkOrderId: async (workOrderId: string): Promise<JobSafetyAnalysis | null> => {
    const db = await getDatabase();
    return db.getFirstAsync<JobSafetyAnalysis>('SELECT * FROM job_safety_analyses WHERE workOrderId = ?', [workOrderId]);
  },

  create: async (form: Omit<JobSafetyAnalysis, 'id' | 'createdAt' | 'updatedAt'>): Promise<JobSafetyAnalysis> => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const cols = ['id', 'workOrderId', ...jsaFields, 'createdAt', 'updatedAt'];
    const placeholders = cols.map(() => '?').join(', ');
    const values = [id, form.workOrderId, ...jsaFields.map(f => (form as any)[f] !== undefined ? (form as any)[f] : ''), now, now];
    await db.runAsync(`INSERT INTO job_safety_analyses (${cols.join(', ')}) VALUES (${placeholders})`, values);
    return { id, ...form, createdAt: now, updatedAt: now };
  },

  update: async (id: string, form: Partial<JobSafetyAnalysis>): Promise<void> => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];
    for (const f of jsaFields) {
      if ((form as any)[f] !== undefined) { fields.push(`${f} = ?`); values.push((form as any)[f]); }
    }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE job_safety_analyses SET ${fields.join(', ')} WHERE id = ?`, values);
  },
};

const jcrFields = ['projectTitle', 'jobId', 'clientName', 'dateCompleted', 'equipment', 'jkkpNo', 'location', 'jobStatus', 'execSummary', 'welders', 'photos', 'complianceRows', 'engineerSign', 'clientSign', 'doshSign'];

export const jobCompletionReportOperations = {
  getByWorkOrderId: async (workOrderId: string): Promise<JobCompletionReport | null> => {
    const db = await getDatabase();
    return db.getFirstAsync<JobCompletionReport>('SELECT * FROM job_completion_reports WHERE workOrderId = ?', [workOrderId]);
  },

  create: async (form: Omit<JobCompletionReport, 'id' | 'createdAt' | 'updatedAt'>): Promise<JobCompletionReport> => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const cols = ['id', 'workOrderId', ...jcrFields, 'createdAt', 'updatedAt'];
    const placeholders = cols.map(() => '?').join(', ');
    const values = [id, form.workOrderId, ...jcrFields.map(f => (form as any)[f] !== undefined ? (form as any)[f] : ''), now, now];
    await db.runAsync(`INSERT INTO job_completion_reports (${cols.join(', ')}) VALUES (${placeholders})`, values);
    return { id, ...form, createdAt: now, updatedAt: now };
  },

  update: async (id: string, form: Partial<JobCompletionReport>): Promise<void> => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];
    for (const f of jcrFields) {
      if ((form as any)[f] !== undefined) { fields.push(`${f} = ?`); values.push((form as any)[f]); }
    }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE job_completion_reports SET ${fields.join(', ')} WHERE id = ?`, values);
  },
};

// ─── Steel Material Operations ────────────────────────────────────────
export const steelMaterialOperations = {
  getAll: async (): Promise<SteelMaterial[]> => {
    const db = await getDatabase();
    return db.getAllAsync<SteelMaterial>('SELECT * FROM steel_materials ORDER BY materialGrade ASC');
  },

  getById: async (id: string): Promise<SteelMaterial | null> => {
    const db = await getDatabase();
    return db.getFirstAsync<SteelMaterial>('SELECT * FROM steel_materials WHERE id = ?', [id]);
  },

  search: async (query: string): Promise<SteelMaterial[]> => {
    const db = await getDatabase();
    return db.getAllAsync<SteelMaterial>(
      'SELECT * FROM steel_materials WHERE materialGrade LIKE ? OR materialType LIKE ? OR standard LIKE ? ORDER BY materialGrade ASC',
      [`%${query}%`, `%${query}%`, `%${query}%`]
    );
  },

  create: async (material: Omit<SteelMaterial, 'id' | 'createdAt' | 'updatedAt'>): Promise<SteelMaterial> => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO steel_materials (id, materialGrade, materialType, standard, tensileStrength, yieldStrength, elongation, impactStrength, chemicalComposition, maxThickness, temperatureRange, applications, notes, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, material.materialGrade, material.materialType, material.standard, material.tensileStrength, material.yieldStrength, material.elongation, material.impactStrength, material.chemicalComposition, material.maxThickness, material.temperatureRange, material.applications, material.notes, now, now]
    );
    return { id, ...material, createdAt: now, updatedAt: now };
  },

  update: async (id: string, material: Partial<SteelMaterial>): Promise<void> => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields = [];
    const values = [];
    if (material.materialGrade !== undefined) { fields.push('materialGrade = ?'); values.push(material.materialGrade); }
    if (material.materialType !== undefined) { fields.push('materialType = ?'); values.push(material.materialType); }
    if (material.standard !== undefined) { fields.push('standard = ?'); values.push(material.standard); }
    if (material.tensileStrength !== undefined) { fields.push('tensileStrength = ?'); values.push(material.tensileStrength); }
    if (material.yieldStrength !== undefined) { fields.push('yieldStrength = ?'); values.push(material.yieldStrength); }
    if (material.elongation !== undefined) { fields.push('elongation = ?'); values.push(material.elongation); }
    if (material.impactStrength !== undefined) { fields.push('impactStrength = ?'); values.push(material.impactStrength); }
    if (material.chemicalComposition !== undefined) { fields.push('chemicalComposition = ?'); values.push(material.chemicalComposition); }
    if (material.maxThickness !== undefined) { fields.push('maxThickness = ?'); values.push(material.maxThickness); }
    if (material.temperatureRange !== undefined) { fields.push('temperatureRange = ?'); values.push(material.temperatureRange); }
    if (material.applications !== undefined) { fields.push('applications = ?'); values.push(material.applications); }
    if (material.notes !== undefined) { fields.push('notes = ?'); values.push(material.notes); }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE steel_materials SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete: async (id: string): Promise<void> => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM steel_materials WHERE id = ?', [id]);
  },
};

// ─── Thickness Measurement Operations ──────────────────────────────────
export const thicknessMeasurementOperations = {
  getAll: async (): Promise<ThicknessMeasurement[]> => {
    const db = await getDatabase();
    return db.getAllAsync<ThicknessMeasurement>('SELECT * FROM thickness_measurements ORDER BY createdAt DESC');
  },

  getById: async (id: string): Promise<ThicknessMeasurement | null> => {
    const db = await getDatabase();
    return db.getFirstAsync<ThicknessMeasurement>('SELECT * FROM thickness_measurements WHERE id = ?', [id]);
  },

  getByEquipmentId: async (equipmentId: string): Promise<ThicknessMeasurement[]> => {
    const db = await getDatabase();
    return db.getAllAsync<ThicknessMeasurement>('SELECT * FROM thickness_measurements WHERE equipmentId = ? ORDER BY createdAt DESC', [equipmentId]);
  },

  create: async (data: Omit<ThicknessMeasurement, 'id' | 'createdAt' | 'updatedAt'>): Promise<ThicknessMeasurement> => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO thickness_measurements (id, equipmentId, clientId, vesselTag, description, pidRef, serviceFluid, material, nominalOD, nominalWall, millUT, designPressure, designTemp, corrosionAllowance, inServiceDate, circuits, readings, inspectorName, inspectorCert, inspectionDate, nextDueDate, inspectionHistory, asmeMinThickness, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, data.equipmentId, data.clientId, data.vesselTag, data.description, data.pidRef, data.serviceFluid, data.material, data.nominalOD, data.nominalWall, data.millUT, data.designPressure, data.designTemp, data.corrosionAllowance, data.inServiceDate, data.circuits, data.readings, data.inspectorName, data.inspectorCert, data.inspectionDate, data.nextDueDate, data.inspectionHistory, data.asmeMinThickness, now, now]
    );
    return { id, ...data, createdAt: now, updatedAt: now };
  },

  update: async (id: string, data: Partial<ThicknessMeasurement>): Promise<void> => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields = [];
    const values = [];
    const allowedFields = ['equipmentId', 'clientId', 'vesselTag', 'description', 'pidRef', 'serviceFluid', 'material', 'nominalOD', 'nominalWall', 'millUT', 'designPressure', 'designTemp', 'corrosionAllowance', 'inServiceDate', 'circuits', 'readings', 'inspectorName', 'inspectorCert', 'inspectionDate', 'nextDueDate', 'inspectionHistory', 'asmeMinThickness'];
    for (const f of allowedFields) {
      if ((data as any)[f] !== undefined) { fields.push(`${f} = ?`); values.push((data as any)[f]); }
    }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE thickness_measurements SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete: async (id: string): Promise<void> => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM thickness_measurements WHERE id = ?', [id]);
  },
};

const hydrostaticReportFields = [
  'clientName', 'equipmentRegNo', 'testNo', 'location', 'equipmentName', 'testDate',
  'testMedium', 'gases', 'flammable', 'flammableOther', 'cryogenic', 'cryogenicOther',
  'systemType', 'systemTypeOther', 'pipingTypes', 'pipingOther', 'pipingLabelsInstalled',
  'pipingLetterColor', 'pipingBackgroundColor', 'gaugeManufacturer', 'gaugeType', 'gaugeTypeOther',
  'gaugeSerialNumber', 'gaugeRange', 'gaugeCalibrationDate', 'prdSetPoint', 'prdCapacity',
  'prdCalibrationDate', 'safetyExclusionZone', 'safetyTestAreaControls', 'safetyAdditional',
  'safetyOther', 'disposal', 'disposalOther', 'testType', 'systemDesignPressure',
  'requiredTestPressure', 'actualTestPressure', 'testFluid', 'testFluidOther',
  'testFluidTemperature', 'durationOfHold', 'maxLeakageRate', 'gauge1Serial', 'gauge1Range',
  'gauge1CalDate', 'gauge2Serial', 'gauge2Range', 'gauge2CalDate', 'hoseFittingCondition',
  'systemProperlyVented', 'systemStableAtTestPressure', 'visualInspectionJoints',
  'testResultHeldPressure', 'testResultExplanation', 'remarks', 'testedByName',
  'testedBySignature', 'testedByDate', 'witnessedByName', 'witnessedBySignature',
  'witnessedByDate', 'companyName',
];

export const hydrostaticTestReportOperations = {
  getAll: async (): Promise<HydrostaticTestReport[]> => {
    const db = await getDatabase();
    return db.getAllAsync<HydrostaticTestReport>('SELECT * FROM hydrostatic_test_reports ORDER BY createdAt DESC');
  },

  getById: async (id: string): Promise<HydrostaticTestReport | null> => {
    const db = await getDatabase();
    return db.getFirstAsync<HydrostaticTestReport>('SELECT * FROM hydrostatic_test_reports WHERE id = ?', [id]);
  },

  create: async (data: Omit<HydrostaticTestReport, 'id' | 'createdAt' | 'updatedAt'>): Promise<HydrostaticTestReport> => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const cols = ['id', ...hydrostaticReportFields, 'createdAt', 'updatedAt'];
    const placeholders = cols.map(() => '?').join(', ');
    const values = [id, ...hydrostaticReportFields.map(f => (data as any)[f] !== undefined ? (data as any)[f] : ''), now, now];
    await db.runAsync(`INSERT INTO hydrostatic_test_reports (${cols.join(', ')}) VALUES (${placeholders})`, values);
    return { id, ...data, createdAt: now, updatedAt: now };
  },

  update: async (id: string, data: Partial<HydrostaticTestReport>): Promise<void> => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];
    for (const f of hydrostaticReportFields) {
      if ((data as any)[f] !== undefined) { fields.push(`${f} = ?`); values.push((data as any)[f]); }
    }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE hydrostatic_test_reports SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete: async (id: string): Promise<void> => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM hydrostatic_test_reports WHERE id = ?', [id]);
  },
};

// ─── Procedure Operations ──────────────────────────────────────────────
export const procedureOperations = {
  getAll: async (): Promise<Procedure[]> => {
    const db = await getDatabase();
    return db.getAllAsync<Procedure>('SELECT * FROM procedures ORDER BY code ASC');
  },

  getById: async (id: string): Promise<Procedure | null> => {
    const db = await getDatabase();
    return db.getFirstAsync<Procedure>('SELECT * FROM procedures WHERE id = ?', [id]);
  },
};

export const electrodeMaterialOperations = {
  getAll: async (): Promise<ElectrodeMaterial[]> => {
    const db = await getDatabase();
    return db.getAllAsync<ElectrodeMaterial>('SELECT * FROM electrode_materials ORDER BY awsSpec ASC');
  },

  getById: async (id: string): Promise<ElectrodeMaterial | null> => {
    const db = await getDatabase();
    return db.getFirstAsync<ElectrodeMaterial>('SELECT * FROM electrode_materials WHERE id = ?', [id]);
  },

  create: async (data: Omit<ElectrodeMaterial, 'id' | 'createdAt' | 'updatedAt'>): Promise<ElectrodeMaterial> => {
    const db = await getDatabase();
    const id = 'em-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    const now = new Date().toISOString();
    await db.runAsync(
      'INSERT INTO electrode_materials (id, awsSpec, enIsoSpec, gostSpec, jisSpec, ksSpec, csaSpec, werkstoffSpec, notes, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, data.awsSpec, data.enIsoSpec, data.gostSpec, data.jisSpec, data.ksSpec, data.csaSpec, data.werkstoffSpec, data.notes, now, now]
    );
    return (await electrodeMaterialOperations.getById(id))!;
  },

  update: async (id: string, data: Partial<ElectrodeMaterial>): Promise<void> => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];
    if (data.awsSpec !== undefined) { fields.push('awsSpec = ?'); values.push(data.awsSpec); }
    if (data.enIsoSpec !== undefined) { fields.push('enIsoSpec = ?'); values.push(data.enIsoSpec); }
    if (data.gostSpec !== undefined) { fields.push('gostSpec = ?'); values.push(data.gostSpec); }
    if (data.jisSpec !== undefined) { fields.push('jisSpec = ?'); values.push(data.jisSpec); }
    if (data.ksSpec !== undefined) { fields.push('ksSpec = ?'); values.push(data.ksSpec); }
    if (data.csaSpec !== undefined) { fields.push('csaSpec = ?'); values.push(data.csaSpec); }
    if (data.werkstoffSpec !== undefined) { fields.push('werkstoffSpec = ?'); values.push(data.werkstoffSpec); }
    if (data.notes !== undefined) { fields.push('notes = ?'); values.push(data.notes); }
    fields.push('updatedAt = ?');
    values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE electrode_materials SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete: async (id: string): Promise<void> => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM electrode_materials WHERE id = ?', [id]);
  },
};

// ─── Welding Procedure Spec Operations ───────────────────────────────
const wpsFields = [
  'wpsNo', 'revision', 'date', 'supportingPqr',
  'companyName', 'companyAddress',
  'materialSpec', 'pNumber', 'groupNumber', 'thicknessRange', 'diameterRange', 'materialCondition',
  'jointType', 'grooveType', 'grooveAngle', 'rootOpening', 'rootFace', 'backing', 'backingMaterial',
  'fillerMetalAWS', 'fillerMetalFNo', 'fillerMetalSize', 'depositArea', 'consumableInsert', 'fluxType',
  'weldingPosition', 'positionOfProgression',
  'preheatTemp', 'preheatMethod', 'interpassTemp',
  'pwhtRequired', 'pwhtTemp', 'pwhtTime', 'pwhtMethod',
  'shieldingGasType', 'shieldingGasFlowRate',
  'trailingGasType', 'trailingGasFlowRate',
  'backingGasType', 'backingGasFlowRate',
  'process', 'currentType', 'currentAmps', 'voltageRange', 'travelSpeed', 'wireFeedSpeed', 'technique',
  'tensileTest', 'bendTest', 'impactTest', 'hardnessTest', 'ndeRequired',
  'preparedByName', 'preparedByTitle', 'preparedByDate',
  'checkedByName', 'checkedByTitle', 'checkedByDate',
  'approvedByName', 'approvedByTitle', 'approvedByDate',
];

export const weldingProcedureSpecOperations = {
  getByWorkOrderId: async (workOrderId: string): Promise<WeldingProcedureSpec | null> => {
    const db = await getDatabase();
    return db.getFirstAsync<WeldingProcedureSpec>('SELECT * FROM welding_procedure_specs WHERE workOrderId = ?', [workOrderId]);
  },

  create: async (form: Omit<WeldingProcedureSpec, 'id' | 'createdAt' | 'updatedAt'>): Promise<WeldingProcedureSpec> => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const cols = ['id', 'workOrderId', ...wpsFields, 'createdAt', 'updatedAt'];
    const placeholders = cols.map(() => '?').join(', ');
    const values = [id, form.workOrderId, ...wpsFields.map(f => (form as any)[f] !== undefined ? (form as any)[f] : ''), now, now];
    await db.runAsync(`INSERT INTO welding_procedure_specs (${cols.join(', ')}) VALUES (${placeholders})`, values);
    return { id, ...form, createdAt: now, updatedAt: now };
  },

  update: async (id: string, form: Partial<WeldingProcedureSpec>): Promise<void> => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];
    for (const f of wpsFields) {
      if ((form as any)[f] !== undefined) { fields.push(`${f} = ?`); values.push((form as any)[f]); }
    }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE welding_procedure_specs SET ${fields.join(', ')} WHERE id = ?`, values);
  },
};

const pqrFields = [
  'companyName', 'pqrNumber', 'wpsNumber', 'date', 'weldingProcess',
  'baseMetal1', 'baseMetal2', 'thickness', 'fillerMetal',
  'tensileStrength', 'bendTest', 'impactTest', 'hardnessTest', 'ndtMethod', 'result', 'notes',
  'preparedByName', 'preparedByTitle', 'preparedByDate',
  'checkedByName', 'checkedByTitle', 'checkedByDate',
  'approvedByName', 'approvedByTitle', 'approvedByDate',
];

export const pqrOperations = {
  getById: async (id: string) => {
    const db = await getDatabase();
    return db.getFirstAsync('SELECT * FROM procedure_qualification_records WHERE id = ?', [id]);
  },

  create: async (form: Record<string, any>) => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const cols = ['id', ...pqrFields, 'createdAt', 'updatedAt'];
    const placeholders = cols.map(() => '?').join(', ');
    const values = [id, ...pqrFields.map(f => form[f] !== undefined ? form[f] : ''), now, now];
    await db.runAsync(`INSERT INTO procedure_qualification_records (${cols.join(', ')}) VALUES (${placeholders})`, values);
    return { id, ...form, createdAt: now, updatedAt: now };
  },

  update: async (id: string, form: Record<string, any>) => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];
    for (const f of pqrFields) {
      if (form[f] !== undefined) { fields.push(`${f} = ?`); values.push(form[f]); }
    }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE procedure_qualification_records SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete: async (id: string) => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM procedure_qualification_records WHERE id = ?', [id]);
  },
};

const wqtFields = [
  'companyName', 'welderName', 'welderId', 'date',
  'weldingProcess', 'position', 'pipeDiameter', 'wallThickness', 'material', 'fillerMetal',
  'visualInspection', 'bendTest', 'radiography', 'testResult', 'notes',
  'testConductedBy', 'witnessedBy', 'approvalDate',
];

export const wqtOperations = {
  getById: async (id: string) => {
    const db = await getDatabase();
    return db.getFirstAsync('SELECT * FROM welder_qualification_tests WHERE id = ?', [id]);
  },

  create: async (form: Record<string, any>) => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const cols = ['id', ...wqtFields, 'createdAt', 'updatedAt'];
    const placeholders = cols.map(() => '?').join(', ');
    const values = [id, ...wqtFields.map(f => form[f] !== undefined ? form[f] : ''), now, now];
    await db.runAsync(`INSERT INTO welder_qualification_tests (${cols.join(', ')}) VALUES (${placeholders})`, values);
    return { id, ...form, createdAt: now, updatedAt: now };
  },

  update: async (id: string, form: Record<string, any>) => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];
    for (const f of wqtFields) {
      if (form[f] !== undefined) { fields.push(`${f} = ?`); values.push(form[f]); }
    }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE welder_qualification_tests SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete: async (id: string) => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM welder_qualification_tests WHERE id = ?', [id]);
  },
};

// ─── EN WPS Operations ───────────────────────────────────────────────
const enWpsFields = [
  'wpsNumber', 'revision', 'wpqrNumber',
  'manufacturer', 'jointType', 'weldType', 'weldPreparation',
  'preparationCleaning', 'parentMaterialGroup', 'materialThickness',
  'outsideDiameter', 'weldingPosition', 'otherInfo',
  'rootGap', 'rootFace', 'groovePreparation', 'bevelAngle',
  'runs',
  'fillerDesignation', 'specialBaking', 'designationGasFlux',
  'shieldingGas', 'backingGas', 'shieldingFlowRate', 'backingFlowRate',
  'tungstenElectrode', 'backGouging',
  'preheatTemp', 'interpassTemp', 'preheatMaintenance',
  'pwht', 'pwhtTime', 'pwhtTemperature', 'pwhtMethod', 'heatingCoolingRate',
  'weaving', 'oscillationAmplitude', 'oscillationFrequency',
  'oscillationMethod', 'pulseWelding', 'contactTubeDistance',
  'plasmaWelding', 'torchAngle', 'otherInfo2',
  'notes',
  'preparedByName', 'preparedByTitle', 'preparedByDate',
  'checkedByName', 'checkedByTitle', 'checkedByDate',
  'approvedByName', 'approvedByTitle', 'approvedByDate',
];

export const enWpsOperations = {
  getAll: async () => {
    const db = await getDatabase();
    return db.getAllAsync('SELECT * FROM en_wps ORDER BY createdAt DESC');
  },

  getById: async (id: string) => {
    const db = await getDatabase();
    return db.getFirstAsync('SELECT * FROM en_wps WHERE id = ?', [id]);
  },

  create: async (form: Record<string, any>) => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const cols = ['id', ...enWpsFields, 'createdAt', 'updatedAt'];
    const placeholders = cols.map(() => '?').join(', ');
    const values = [id, ...enWpsFields.map(f => form[f] !== undefined ? form[f] : ''), now, now];
    await db.runAsync(`INSERT INTO en_wps (${cols.join(', ')}) VALUES (${placeholders})`, values);
    return { id, ...form, createdAt: now, updatedAt: now };
  },

  update: async (id: string, form: Record<string, any>) => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];
    for (const f of enWpsFields) {
      if (form[f] !== undefined) { fields.push(`${f} = ?`); values.push(form[f]); }
    }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE en_wps SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete: async (id: string) => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM en_wps WHERE id = ?', [id]);
  },
};

// ─── EN PQR Operations ───────────────────────────────────────────────
const enPqrFields = [
  'pqrNumber', 'pqrRevision', 'pqrDate',
  'pwpsNumber', 'pwpsRevision',
  'weldedTo', 'productForm', 'specification', 'groupNo',
  'diameter', 'thickness', 'notes',
  'jointDesign', 'backing', 'retainers', 'grooveAngle', 'rootOpening', 'rootFace',
  'process1', 'type1', 'process2', 'type2',
  'fillerManufacturer', 'fillerDesignationType', 'fillerDesignation',
  'fillerSize', 'depositedThickness', 'mmaCoating',
  'position', 'preheatTemp', 'interpassTemp',
  'shieldingGas', 'shieldingFlow', 'shieldingComposition',
  'backingGas', 'backingFlow', 'backingComposition',
  'fillerSizeRoot', 'fillerSizeHot', 'fillerSizeFill', 'fillerSizeCap',
  'tungstenSize', 'dcPulsing',
  'weaveType', 'maxRunWidth', 'multiSinglePass',
  'closedChamber', 'surfacePrep', 'interpassCleaning', 'backGougingMethod',
  'approvedJointType', 'approvedParentMetal', 'approvedThickness',
  'approvedDiameter', 'approvedFilletThroat', 'approvedBranchAngle',
  'approvedPreheat', 'approvedInterpass', 'approvedPWHT',
  'approvedProcess', 'approvedProcessType', 'approvedWeldedThickness',
  'approvedWeldedDiameter', 'approvedFillerType', 'approvedShieldingGas',
  'approvedPosition', 'approvedPreheatTemp', 'approvedInterpassTemp',
  'approvedCurrentPolarity', 'approvedMultiSingle', 'approvedHeatInput',
  'approvedMetalTransfer', 'approvedBackingGas',
  'weldRunData',
  'visualTest', 'ptMpiTest', 'rtUtTest', 'temperature',
  'examiner', 'referenceNo',
  'tensileData', 'bendData',
  'impactType', 'impactSize', 'impactRequirement',
  'impactWeldMetal', 'impactFL', 'impactFL2mm', 'impactFL5mm',
  'macroExamination', 'hardnessTest',
  'additionalTests', 'otherNotes',
  'preparedByName', 'preparedByTitle', 'preparedByDate',
  'checkedByName', 'checkedByTitle', 'checkedByDate',
  'approvedByName', 'approvedByTitle', 'approvedByDate',
];

export const enPqrOperations = {
  getAll: async () => {
    const db = await getDatabase();
    return db.getAllAsync('SELECT * FROM en_pqr ORDER BY createdAt DESC');
  },

  getById: async (id: string) => {
    const db = await getDatabase();
    return db.getFirstAsync('SELECT * FROM en_pqr WHERE id = ?', [id]);
  },

  create: async (form: Record<string, any>) => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const cols = ['id', ...enPqrFields, 'createdAt', 'updatedAt'];
    const placeholders = cols.map(() => '?').join(', ');
    const values = [id, ...enPqrFields.map(f => form[f] !== undefined ? form[f] : ''), now, now];
    await db.runAsync(`INSERT INTO en_pqr (${cols.join(', ')}) VALUES (${placeholders})`, values);
    return { id, ...form, createdAt: now, updatedAt: now };
  },

  update: async (id: string, form: Record<string, any>) => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];
    for (const f of enPqrFields) {
      if (form[f] !== undefined) { fields.push(`${f} = ?`); values.push(form[f]); }
    }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE en_pqr SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete: async (id: string) => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM en_pqr WHERE id = ?', [id]);
  },
};

// ─── EN WQT Operations ───────────────────────────────────────────────
const enWqtFields = [
  'certificateNo', 'dateOfWelding', 'testStandard', 'testLevel',
  'welderName', 'welderIdNo', 'dateOfBirth', 'employer',
  'productForm', 'materialType', 'materialGroup', 'materialSpec',
  'testPieceDimensions', 'jointType', 'weldType', 'weldingProcess',
  'backing', 'grooveAngle', 'rootOpening', 'rootFace',
  'fillerMetalRoot', 'fillerMetalFill', 'fillerMetalCap',
  'shieldingGasRoot', 'shieldingGasFillCap',
  'weldingPosition',
  'rootProcess', 'rootFillerClass', 'rootFillerDia', 'rootCurrentPolarity',
  'rootAmps', 'rootVolts', 'rootSpeed', 'rootHeatInput', 'rootKFactor',
  'hotProcess', 'hotFillerClass', 'hotFillerDia', 'hotCurrentPolarity',
  'hotAmps', 'hotVolts', 'hotSpeed', 'hotHeatInput', 'hotKFactor',
  'fillProcess', 'fillFillerClass', 'fillFillerDia', 'fillCurrentPolarity',
  'fillAmps', 'fillVolts', 'fillSpeed', 'fillHeatInput', 'fillKFactor',
  'capProcess', 'capFillerClass', 'capFillerDia', 'capCurrentPolarity',
  'capAmps', 'capVolts', 'capSpeed', 'capHeatInput', 'capKFactor',
  'preheatTemp', 'interpassTemp',
  'tungstenType', 'tungstenSize',
  'weldingTechnique', 'weaveOrStringer', 'maxWeaveWidth',
  'cleaningMethod', 'backGouging', 'surfacePrep',
  'multiSinglePass', 'closedChamber',
  'visualInspection', 'visualRemarks',
  'ptMpiTest', 'ptMpiRemarks',
  'rtUtTest', 'rtUtRemarks', 'rtUtReferenceNo',
  'bendTestType', 'bendTestResult', 'bendTestFormerDiameter',
  'bendTestAngle', 'bendTestRemarks',
  'bendSpecimen1', 'bendSpecimen2', 'bendSpecimen3', 'bendSpecimen4',
  'fractureTest', 'fractureRemarks',
  'macroscopicExam', 'macroscopicRemarks',
  'hardnessTest', 'hardnessRemarks',
  'tensileTest', 'tensileRemarks',
  'otherTests', 'otherRemarks',
  'overallResult', 'remarks',
  'testedByName', 'testedByTitle', 'testedByDate',
  'witnessedByName', 'witnessedByTitle', 'witnessedByDate',
  'approvedByName', 'approvedByTitle', 'approvedByDate',
];

export const enWqtOperations = {
  getAll: async () => {
    const db = await getDatabase();
    return db.getAllAsync('SELECT * FROM en_wqt ORDER BY createdAt DESC');
  },

  getById: async (id: string) => {
    const db = await getDatabase();
    return db.getFirstAsync('SELECT * FROM en_wqt WHERE id = ?', [id]);
  },

  create: async (form: Record<string, any>) => {
    const db = await getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const cols = ['id', ...enWqtFields, 'createdAt', 'updatedAt'];
    const placeholders = cols.map(() => '?').join(', ');
    const values = [id, ...enWqtFields.map(f => form[f] !== undefined ? form[f] : ''), now, now];
    await db.runAsync(`INSERT INTO en_wqt (${cols.join(', ')}) VALUES (${placeholders})`, values);
    return { id, ...form, createdAt: now, updatedAt: now };
  },

  update: async (id: string, form: Record<string, any>) => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];
    for (const f of enWqtFields) {
      if (form[f] !== undefined) { fields.push(`${f} = ?`); values.push(form[f]); }
    }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE en_wqt SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete: async (id: string) => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM en_wqt WHERE id = ?', [id]);
  },
};

// ─── Welding Joint Design Operations ──────────────────────────────────
const weldingJointDesignFields = [
  'jointName', 'jointType', 'standard', 'description', 'weldPreparation',
  'backingStrip', 'rootGap', 'rootFace', 'bevelAngle', 'includedAngle',
  'notes', 'photoUri',
];

export const weldingJointDesignOperations = {
  getAll: async () => {
    const db = await getDatabase();
    return await db.getAllAsync<any>('SELECT * FROM welding_joint_designs ORDER BY createdAt DESC');
  },

  getById: async (id: string) => {
    const db = await getDatabase();
    return await db.getFirstAsync<any>('SELECT * FROM welding_joint_designs WHERE id = ?', [id]);
  },

  create: async (form: Record<string, any>) => {
    const db = await getDatabase();
    const id = `wjd-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const now = new Date().toISOString();
    const cols: string[] = ['id', ...weldingJointDesignFields, 'createdAt', 'updatedAt'];
    const placeholders = cols.map(() => '?').join(', ');
    const values = [id, ...weldingJointDesignFields.map(f => form[f] || ''), now, now];
    await db.runAsync(`INSERT INTO welding_joint_designs (${cols.join(', ')}) VALUES (${placeholders})`, values);
    return { id, ...form, createdAt: now, updatedAt: now };
  },

  update: async (id: string, form: Record<string, any>) => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const fields: string[] = [];
    const values: any[] = [];
    for (const f of weldingJointDesignFields) {
      if (form[f] !== undefined) { fields.push(`${f} = ?`); values.push(form[f]); }
    }
    fields.push('updatedAt = ?'); values.push(now);
    values.push(id);
    await db.runAsync(`UPDATE welding_joint_designs SET ${fields.join(', ')} WHERE id = ?`, values);
  },

  delete: async (id: string) => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM welding_joint_designs WHERE id = ?', [id]);
  },
};
