import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { inspectionTestPlanOperations, workOrderOperations, equipmentOperations, clientOperations } from '../database/operations';
import { ITPRow, Client, Equipment } from '../types';
import { printForm } from '../utils/printUtils';

type Nav = any;
type Route = RouteProp<RootStackParamList, 'InspectionTestPlan'>;

const ROLE_OPTIONS = ['Hold', 'Witness', 'Review', 'Approve', 'Perform', 'Not Req.'];

const defaultRows: ITPRow[] = [
  { type: 'header', content: '1.0 MATERIAL VERIFICATION & PREPARATION' },
  { type: 'activity', no: '1.1', activity: 'Material Receiving & Identification - 9mm S275JR plate', ref: 'EN10025 / MTC 3.1', criteria: 'Mill cert traceability, thickness 9mm ±0.5', freq: 'Each plate', contractor: 'Hold', owner: 'Review', tp: 'Witness', record: 'Material Test Certificate' },
  { type: 'activity', no: '1.2', activity: 'Visual Inspection of Base Metal', ref: 'ISO 17637', criteria: 'No pitting, cracks, scale removed', freq: '100%', contractor: 'Perform', owner: 'Witness', tp: 'Not Req.', record: 'Surface prep report' },
  { type: 'activity', no: '1.3', activity: 'WPS & Welder Qualification Verification', ref: 'WPS/PQR / EN ISO 15614', criteria: 'WPS qualified, welder certs valid', freq: 'Per job', contractor: 'Review', owner: 'Approve', tp: 'Review', record: 'WPS, PQR, WPQ' },
  { type: 'header', content: '2.0 FIT-UP & TACK WELDING' },
  { type: 'activity', no: '2.1', activity: 'Joint Fit-up & Alignment', ref: 'WPS / Drawing', criteria: 'Bevel 30-35°, root gap 2-4mm, misalignment ≤1.5mm', freq: '100%', contractor: 'Hold', owner: 'Witness', tp: 'Witness', record: 'Fit-up checklist' },
  { type: 'activity', no: '2.2', activity: 'Tack Welding Inspection', ref: 'ISO 5817', criteria: 'Tacks sound, no cracks, min 25mm', freq: '100%', contractor: 'Perform', owner: 'Review', tp: 'Not Req.', record: 'Tack weld log' },
  { type: 'header', content: '3.0 WELDING & IN-PROCESS CONTROLS' },
  { type: 'activity', no: '3.1', activity: 'Root & Hot Pass Visual Inspection', ref: 'WPS / ISO 17637', criteria: 'Full penetration, no porosity >1mm', freq: 'Per pass', contractor: 'Perform', owner: 'Witness', tp: 'Not Req.', record: 'Daily welding log' },
  { type: 'activity', no: '3.2', activity: 'Interpass Temperature Monitoring', ref: 'WPS (≤250°C)', criteria: 'Max interpass 250°C, recorded every 2hr', freq: 'Periodic', contractor: 'Perform', owner: 'Review', tp: 'Not Req.', record: 'Temp log' },
  { type: 'activity', no: '3.3', activity: 'In-Process Slag Removal & Cleaning', ref: 'WPS', criteria: 'Complete slag removal between passes', freq: 'Each pass', contractor: 'Perform', owner: 'Review', tp: 'Not Req.', record: 'Visual checklist' },
  { type: 'header', content: '4.0 POST-WELD INSPECTION & NDT' },
  { type: 'activity', no: '4.1', activity: 'Final Visual Inspection (VT)', ref: 'ISO 5817', criteria: 'Reinforcement ≤3mm, undercut ≤0.5mm, no cracks', freq: '100%', contractor: 'Hold', owner: 'Witness', tp: 'Witness', record: 'Visual Report' },
  { type: 'activity', no: '4.2', activity: 'MT / PT Testing', ref: 'ASME Sec V / ISO 23278', criteria: 'No linear indications >1.5mm, rounded >3mm', freq: '100%', contractor: 'Hold', owner: 'Witness', tp: 'Witness', record: 'NDT report' },
  { type: 'activity', no: '4.3', activity: 'Dimensional Check & Profile', ref: 'Drawing', criteria: 'Reinforcement ≤3mm, flatness ±3mm', freq: 'Random', contractor: 'Perform', owner: 'Review', tp: 'Not Req.', record: 'Dimensional report' },
  { type: 'header', content: '5.0 FINAL TESTING & HANDOVER' },
  { type: 'activity', no: '5.1', activity: 'Hydrostatic / Pressure Test', ref: 'ASME VIII', criteria: 'No leakage, 1.3x MAWP for 30 min', freq: 'Per vessel', contractor: 'Hold', owner: 'Witness', tp: 'Witness', record: 'Pressure test log' },
  { type: 'activity', no: '5.2', activity: 'Documentation & Handover Package', ref: 'ITP & MDR', criteria: 'All records compiled, NCRs closed', freq: 'Final', contractor: 'Hold', owner: 'Approve', tp: 'Review', record: 'Final Dossier' },
];

export default function InspectionTestPlanScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { workOrderId } = route.params;

  const [existingId, setExistingId] = useState<string | null>(null);
  const [docNo, setDocNo] = useState('ITP-STL-LINER-001');
  const [project, setProject] = useState('Steriliser Liner Plate Replacement - 9mm EN10025 S275JR');
  const [client, setClient] = useState('');
  const [rev, setRev] = useState('01');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [equipmentName, setEquipmentName] = useState('');
  const [equipmentRegNo, setEquipmentRegNo] = useState('');
  const [material, setMaterial] = useState('9mm Thk - EN10025 S275JR');
  const [weldProcess, setWeldProcess] = useState('SMAW (E7018-1)');
  const [notes, setNotes] = useState('Material S275JR - Yield ≥355 MPa, Tensile 470-630 MPa. NDT: 100% Visual + MT (or PT) on final weld. All Hold points require client/third party approval before proceeding.');
  const [rows, setRows] = useState<ITPRow[]>(defaultRows);

  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientEquipment, setClientEquipment] = useState<Equipment[]>([]);
  const [selectedEquipId, setSelectedEquipId] = useState('');

  useEffect(() => {
    setDate(new Date().toISOString().split('T')[0]);
    clientOperations.getAll().then(setClients);

    workOrderOperations.getById(workOrderId).then(wo => {
      if (wo) {
        setSelectedClientId(wo.clientId);
        equipmentOperations.getByClientId(wo.clientId).then(list => {
          setClientEquipment(list);
          setSelectedEquipId(wo.equipmentId);
          const eq = list.find(e => e.id === wo.equipmentId);
          if (eq) {
            setEquipmentName(eq.name);
            const cl = list.find(e => e.id === wo.equipmentId);
          }
        });
      }
    });

    inspectionTestPlanOperations.getByWorkOrderId(workOrderId).then(form => {
      if (!form) return;
      setExistingId(form.id);
      setDocNo(form.docNo || '');
      setProject(form.project || '');
      setClient(form.client || '');
      setRev(form.rev || '');
      setDate(form.date || '');
      setEquipmentName(form.equipment || '');
      setMaterial(form.material || '');
      setWeldProcess(form.weldProcess || '');
      setNotes(form.notes || '');
      try { if (form.rows) setRows(JSON.parse(form.rows)); } catch {}
    });
  }, [workOrderId]);

  const handleClientChange = (clientId: string) => {
    setSelectedClientId(clientId);
    setSelectedEquipId('');
    setEquipmentName('');
    const c = clients.find(cl => cl.id === clientId);
    setClient(c ? c.companyName : '');
    if (clientId) {
      equipmentOperations.getByClientId(clientId).then(list => setClientEquipment(list));
    } else {
      setClientEquipment([]);
    }
  };

  const handleEquipmentChange = (equipId: string) => {
    setSelectedEquipId(equipId);
    const eq = clientEquipment.find(e => e.id === equipId);
    if (eq) setEquipmentName(eq.name);
  };

  const updateRow = (idx: number, field: string, value: string) => {
    setRows(prev => prev.map((r, i) => i === idx ? { ...r, [field]: value } as ITPRow : r));
  };

  const addActivity = () => {
    const newRow: ITPRow = { type: 'activity', no: '', activity: '', ref: '', criteria: '', freq: '100%', contractor: 'Perform', owner: 'Review', tp: 'Not Req.', record: '' };
    setRows(prev => [...prev, newRow]);
  };

  const addHeader = () => {
    setRows(prev => [...prev, { type: 'header', content: 'NEW SECTION' }]);
  };

  const removeRow = (idx: number) => {
    setRows(prev => prev.filter((_, i) => i !== idx));
  };

  const cycleRole = (current: string): string => {
    const idx = ROLE_OPTIONS.indexOf(current);
    return ROLE_OPTIONS[(idx + 1) % ROLE_OPTIONS.length];
  };

  const handleSave = async () => {
    const formData = { workOrderId, docNo, project, client, rev, date, location, equipment: equipmentName, equipmentRegNo, material, weldProcess, notes, rows: JSON.stringify(rows) };
    if (existingId) {
      await inspectionTestPlanOperations.update(existingId, formData);
    } else {
      await inspectionTestPlanOperations.create(formData);
    }
    navigation.goBack();
  };

  const escapeHtml = (s: string) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

  const buildPrintSections = () => {
    const headerHtml = `<div style="margin-bottom:16px;">
      <table style="width:100%;border-collapse:collapse;font-size:10pt;">
        <tr><td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;width:20%;color:#0c4a6e;">Title:</td><td style="border:1px solid #cbd5e1;padding:8px;" colspan="3">${escapeHtml(project)}</td></tr>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;color:#0c4a6e;">Location:</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(location)}</td>
            <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;width:20%;color:#0c4a6e;">Equipment:</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(equipmentName)}</td></tr>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;color:#0c4a6e;">Reg. No:</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(equipmentRegNo)}</td>
            <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;color:#0c4a6e;">Doc No:</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(docNo)}</td></tr>
        <tr><td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;color:#0c4a6e;">Rev:</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(rev)}</td>
            <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;color:#0c4a6e;">Date:</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(date)}</td></tr>
      </table>
    </div>`;
    const headers = ['No', 'Inspection Activity', 'Reference Doc', 'Acceptance Criteria', 'Frequency', 'Contractor', 'Owner', 'Third Party', 'Record'];
    let tableHtml = `<table class="itp-table" style="width:100%;border-collapse:collapse;font-size:8pt;"><thead><tr style="background:#e0e0e0;">${headers.map(h => `<th style="border:1px solid #999;padding:4px;text-align:center;">${h}</th>`).join('')}</tr></thead><tbody>`;
    for (const row of rows) {
      if (row.type === 'header') {
        tableHtml += `<tr style="background:#f2f2f2;"><td colspan="9" style="border:1px solid #999;padding:6px;font-weight:700;">${row.content || ''}</td></tr>`;
      } else {
        tableHtml += `<tr><td style="border:1px solid #ccc;padding:3px;text-align:center;">${row.no || ''}</td><td style="border:1px solid #ccc;padding:3px;">${row.activity || ''}</td><td style="border:1px solid #ccc;padding:3px;">${row.ref || ''}</td><td style="border:1px solid #ccc;padding:3px;">${row.criteria || ''}</td><td style="border:1px solid #ccc;padding:3px;text-align:center;">${row.freq || ''}</td><td style="border:1px solid #ccc;padding:3px;text-align:center;font-weight:600;">${row.contractor || ''}</td><td style="border:1px solid #ccc;padding:3px;text-align:center;font-weight:600;">${row.owner || ''}</td><td style="border:1px solid #ccc;padding:3px;text-align:center;font-weight:600;">${row.tp || ''}</td><td style="border:1px solid #ccc;padding:3px;">${row.record || ''}</td></tr>`;
      }
    }
    tableHtml += '</tbody></table>';
    const legend = '<div style="font-size:8pt;margin-top:8px;color:#555;"><strong>Legend:</strong> H - Hold Point | W - Witness | R - Review | P - Perform | A - Approve</div>';
    return [{ title: 'Inspection and Test Plan', htmlContent: headerHtml + tableHtml + legend }];
  };

  const renderActivityRow = (row: ITPRow, idx: number) => (
    <View key={idx} style={styles.dataRow}>
      <TextInput style={[styles.cell, styles.cellNo]} value={row.no || ''} onChangeText={v => updateRow(idx, 'no', v)} placeholderTextColor={Colors.textLight} />
      <TextInput style={[styles.cell, styles.cellActivity]} value={row.activity || ''} onChangeText={v => updateRow(idx, 'activity', v)} multiline placeholderTextColor={Colors.textLight} />
      <TextInput style={[styles.cell, styles.cellRef]} value={row.ref || ''} onChangeText={v => updateRow(idx, 'ref', v)} placeholderTextColor={Colors.textLight} />
      <TextInput style={[styles.cell, styles.cellCriteria]} value={row.criteria || ''} onChangeText={v => updateRow(idx, 'criteria', v)} placeholderTextColor={Colors.textLight} />
      <TextInput style={[styles.cell, styles.cellFreq]} value={row.freq || ''} onChangeText={v => updateRow(idx, 'freq', v)} placeholderTextColor={Colors.textLight} />
      <TouchableOpacity style={[styles.cell, styles.cellRole]} onPress={() => updateRow(idx, 'contractor', cycleRole(row.contractor || 'Perform'))}>
        <Text style={styles.roleText}>{row.contractor || 'Perform'}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.cell, styles.cellRole]} onPress={() => updateRow(idx, 'owner', cycleRole(row.owner || 'Review'))}>
        <Text style={styles.roleText}>{row.owner || 'Review'}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.cell, styles.cellRole]} onPress={() => updateRow(idx, 'tp', cycleRole(row.tp || 'Not Req.'))}>
        <Text style={styles.roleText}>{row.tp || 'Not Req.'}</Text>
      </TouchableOpacity>
      <TextInput style={[styles.cell, styles.cellRecord]} value={row.record || ''} onChangeText={v => updateRow(idx, 'record', v)} placeholderTextColor={Colors.textLight} />
      <TouchableOpacity style={styles.delCell} onPress={() => removeRow(idx)}>
        <Ionicons name="close-circle" size={20} color="#f44336" />
      </TouchableOpacity>
    </View>
  );

  const renderHeaderRow = (row: ITPRow, idx: number) => (
    <View key={idx} style={styles.sectionRow}>
      <TextInput style={styles.sectionInput} value={row.content || ''} onChangeText={v => updateRow(idx, 'content', v)} placeholder="SECTION TITLE" placeholderTextColor={Colors.textLight} />
      <TouchableOpacity style={styles.delCell} onPress={() => removeRow(idx)}>
        <Ionicons name="close-circle" size={20} color="#f44336" />
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { color: '#1a73e8' }]}>INSPECTION AND TEST PLAN (ITP)</Text>
          <View style={styles.headerGrid}>
            <View style={styles.headerRow}>
              <Text style={styles.headerLabel}>Title:</Text>
              <TextInput style={styles.headerInput} value={project} onChangeText={setProject} placeholderTextColor={Colors.textLight} />
            </View>
            <View style={styles.headerRow}>
              <Text style={styles.headerLabel}>Location:</Text>
              <TextInput style={styles.headerInput} value={location} onChangeText={setLocation} placeholderTextColor={Colors.textLight} />
            </View>
            <View style={styles.headerRow}>
              <Text style={styles.headerLabel}>Equipment:</Text>
              <TextInput style={styles.headerInput} value={equipmentName} onChangeText={setEquipmentName} placeholderTextColor={Colors.textLight} />
            </View>
            <View style={styles.headerRow}>
              <Text style={styles.headerLabel}>Reg. No:</Text>
              <TextInput style={styles.headerInput} value={equipmentRegNo} onChangeText={setEquipmentRegNo} placeholderTextColor={Colors.textLight} />
            </View>
            <View style={styles.headerRow}>
              <Text style={styles.headerLabel}>Doc No:</Text>
              <TextInput style={styles.headerInput} value={docNo} onChangeText={setDocNo} placeholderTextColor={Colors.textLight} />
            </View>
            <View style={styles.headerRow}>
              <Text style={styles.headerLabel}>Rev / Date:</Text>
              <View style={{ flex: 1, flexDirection: 'row' }}>
                <TextInput style={[styles.headerInput, { flex: 1 }]} value={rev} onChangeText={setRev} placeholderTextColor={Colors.textLight} />
                <TextInput style={[styles.headerInput, { flex: 2 }]} value={date} onChangeText={setDate} placeholder="Date" placeholderTextColor={Colors.textLight} />
              </View>
            </View>
          </View>
        </View>

        {/* Client & Equipment */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { color: '#1a73e8' }]}>CLIENT & EQUIPMENT</Text>
          <Text style={styles.label}>Client</Text>
          <View style={styles.optionsRow}>
            {clients.map(c => (
              <TouchableOpacity key={c.id} style={[styles.optionChip, selectedClientId === c.id && styles.optionChipActive]} onPress={() => handleClientChange(c.id)}>
                <Text style={[styles.optionChipText, selectedClientId === c.id && styles.optionChipTextActive]}>{c.companyName}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {clientEquipment.length > 0 && (
            <>
              <Text style={styles.label}>Equipment</Text>
              <View style={styles.optionsRow}>
                {clientEquipment.map(e => (
                  <TouchableOpacity key={e.id} style={[styles.optionChip, selectedEquipId === e.id && styles.optionChipActive]} onPress={() => handleEquipmentChange(e.id)}>
                    <Text style={[styles.optionChipText, selectedEquipId === e.id && styles.optionChipTextActive]}>{e.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
        </View>

        {/* Equipment bar */}
        <View style={styles.equipBar}>
          <Text style={styles.equipText}><Text style={{ fontWeight: '700' }}>Equipment:</Text> {equipmentName || '—'} | <Text style={{ fontWeight: '700' }}>Material:</Text> {material} | <Text style={{ fontWeight: '700' }}>Weld Process:</Text> {weldProcess}</Text>
        </View>
        <View style={styles.row}>
          <TextInput style={[styles.input, { flex: 1 }]} value={material} onChangeText={setMaterial} placeholder="Material" placeholderTextColor={Colors.textLight} />
          <TextInput style={[styles.input, { flex: 1 }]} value={weldProcess} onChangeText={setWeldProcess} placeholder="Weld process" placeholderTextColor={Colors.textLight} />
        </View>

        {/* Toolbar */}
        <View style={styles.toolbar}>
          <TouchableOpacity style={styles.toolBtn} onPress={addActivity}>
            <Ionicons name="add-circle" size={16} color={Colors.white} />
            <Text style={styles.toolBtnText}>Add Activity</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.toolBtn, { backgroundColor: '#555' }]} onPress={addHeader}>
            <Ionicons name="add-circle" size={16} color={Colors.white} />
            <Text style={styles.toolBtnText}>Add Header</Text>
          </TouchableOpacity>
        </View>

        {/* Table */}
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View>
            <View style={styles.tableHeader}>
              <Text style={[styles.headerCell, styles.cellNo]}>No</Text>
              <Text style={[styles.headerCell, styles.cellActivity]}>Inspection Activity</Text>
              <Text style={[styles.headerCell, styles.cellRef]}>Ref Doc</Text>
              <Text style={[styles.headerCell, styles.cellCriteria]}>Acceptance Criteria</Text>
              <Text style={[styles.headerCell, styles.cellFreq]}>Freq</Text>
              <Text style={[styles.headerCell, styles.cellRole]}>Contractor</Text>
              <Text style={[styles.headerCell, styles.cellRole]}>Owner</Text>
              <Text style={[styles.headerCell, styles.cellRole]}>3rd Party</Text>
              <Text style={[styles.headerCell, styles.cellRecord]}>Record</Text>
              <View style={{ width: 28 }} />
            </View>
            {rows.map((row, idx) => row.type === 'header' ? renderHeaderRow(row, idx) : renderActivityRow(row, idx))}
          </View>
        </ScrollView>

        {/* Legend */}
        <View style={styles.legendBar}>
          <Text style={styles.legendText}><Text style={{ fontWeight: '700' }}>Legend:</Text> H - Hold Point | W - Witness | R - Review | P - Perform | A - Approve | <Text style={{ backgroundColor: '#e0e0e0', paddingHorizontal: 4 }}>Section Header</Text></Text>
        </View>

        {/* Notes */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { color: '#1a73e8' }]}>NOTES</Text>
          <TextInput style={[styles.input, { height: 80 }]} value={notes} onChangeText={setNotes} multiline placeholderTextColor={Colors.textLight} />
        </View>

        {/* Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.printButton} onPress={() => printForm('Inspection and Test Plan (ITP)', buildPrintSections())}>
            <Ionicons name="print" size={20} color={Colors.white} />
            <Text style={styles.btnText}>Print to PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Ionicons name="save" size={20} color={Colors.white} />
            <Text style={styles.btnText}>Save ITP</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const CELL_H = 48;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: 40 },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, elevation: 2, marginBottom: Spacing.sm },
  cardTitle: { ...Typography.h3, marginBottom: Spacing.sm, color: Colors.primary, fontWeight: '700' },
  label: { ...Typography.bodySmall, fontWeight: '600', marginBottom: 2, marginTop: Spacing.xs, color: Colors.textSecondary },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.sm, ...Typography.body, backgroundColor: Colors.inputBg, color: Colors.text, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: Spacing.sm },
  half: { flex: 1 },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: Spacing.xs },
  optionChip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.border },
  optionChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  optionChipText: { fontSize: 11, color: Colors.text },
  optionChipTextActive: { color: Colors.white },
  equipBar: { backgroundColor: '#f9f6e0', borderRadius: BorderRadius.md, padding: Spacing.sm, marginBottom: Spacing.sm },
  equipText: { ...Typography.bodySmall, color: '#333' },
  toolbar: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  toolBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, borderRadius: BorderRadius.sm, paddingVertical: 6, paddingHorizontal: 12, gap: 4 },
  toolBtnText: { ...Typography.bodySmall, color: Colors.white, fontWeight: '600' },
  tableHeader: { flexDirection: 'row', backgroundColor: '#e0e0e0', borderWidth: 1, borderColor: '#999', borderRadius: BorderRadius.sm, overflow: 'hidden' },
  headerCell: { padding: 6, ...Typography.bodySmall, fontWeight: '700', color: '#1a1a1a', textAlign: 'center', borderRightWidth: 1, borderRightColor: '#999' },
  dataRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#ccc', minHeight: CELL_H },
  cell: { padding: 4, ...Typography.bodySmall, color: Colors.text, backgroundColor: 'transparent', borderRightWidth: 1, borderRightColor: '#ccc' },
  cellNo: { width: 40, textAlign: 'center' },
  cellActivity: { width: 180 },
  cellRef: { width: 100 },
  cellCriteria: { width: 120 },
  cellFreq: { width: 65, textAlign: 'center' },
  cellRole: { width: 75, justifyContent: 'center', alignItems: 'center' },
  cellRecord: { width: 100 },
  roleText: { ...Typography.bodySmall, color: Colors.primary, fontWeight: '600', textAlign: 'center' },
  delCell: { width: 28, justifyContent: 'center', alignItems: 'center' },
  sectionRow: { flexDirection: 'row', backgroundColor: '#f2f2f2', borderBottomWidth: 1, borderBottomColor: '#ccc', minHeight: CELL_H, alignItems: 'center' },
  sectionInput: { flex: 1, padding: 8, ...Typography.bodySmall, fontWeight: '700', color: Colors.text, backgroundColor: 'transparent' },
  legendBar: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.sm, marginBottom: Spacing.sm },
  legendText: { ...Typography.bodySmall, color: Colors.textSecondary },
  buttonRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  printButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.secondary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  btnText: { ...Typography.button, color: Colors.white },
  headerGrid: { backgroundColor: '#fefefe', borderRadius: BorderRadius.md, overflow: 'hidden' },
  headerRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#cbd5e1' },
  headerLabel: { width: 120, padding: 8, fontWeight: '700', fontSize: 12, color: '#333', backgroundColor: '#f8f9fa', borderRightWidth: 1, borderRightColor: '#cbd5e1' },
  headerInput: { flex: 1, padding: 8, fontSize: 12, color: '#333', backgroundColor: 'transparent' },
});
