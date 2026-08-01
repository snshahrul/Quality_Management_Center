import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { jobSafetyAnalysisOperations, workOrderOperations, equipmentOperations, clientOperations } from '../database/operations';
import { JSARow, Client, Equipment } from '../types';
import { printForm } from '../utils/printUtils';

type Nav = any;
type Route = RouteProp<RootStackParamList, 'JobSafetyAnalysis'>;

const defaultRows: JSARow[] = [
  { id: 1, step: 'Pre-job meeting with team (Technicians, Safety Officer, Supervisor)', hazard: 'Miscommunication, inadequate risk awareness', likelihood: 2, severity: 2, risk: 4, controls: 'Conduct toolbox talk, confirm PPE, permits, review job plan & emergency procedures' },
  { id: 2, step: 'Isolate and lockout/tagout (LOTO) of all energy sources', hazard: 'Unexpected energization, residual pressure/steam/electricity', likelihood: 3, severity: 4, risk: 12, controls: 'Apply LOTO per energy control, verify zero energy state with pressure gauge & lock devices' },
  { id: 3, step: 'Vent and depressurize steriliser shell', hazard: 'Trapped pressure release, steam or hot liquid ejection', likelihood: 3, severity: 5, risk: 15, controls: 'Open drain/vent valves slowly, allow full depressurization, verify via gauge, use steam shields' },
  { id: 4, step: 'Cool system to ambient temperature', hazard: 'Hot surfaces, thermal stress, burns', likelihood: 2, severity: 2, risk: 4, controls: 'Allow natural/forced cooling, use thermal gloves during inspection' },
  { id: 5, step: 'Remove access panels / inspection doors', hazard: 'Sharp edges, residual fluids, sudden release', likelihood: 2, severity: 3, risk: 6, controls: 'Wear cut-resistant gloves, check for fluids before removal' },
  { id: 6, step: 'Inspect damaged liner plate and surrounding area', hazard: 'Cracks, corrosion, hidden damage, contaminants', likelihood: 3, severity: 3, risk: 9, controls: 'Use inspection lights, document findings, confirm no hidden damage or corrosion' },
  { id: 7, step: 'Mark and measure old liner plate for removal', hazard: 'Wrong marking leading to improper fit', likelihood: 1, severity: 2, risk: 2, controls: 'Use alignment templates, grease pencil, verify measurements' },
  { id: 8, step: 'Cut damaged plate with oxy-cutter (thermal cutting)', hazard: 'UV radiation, flying debris, fire risk, gas leaks', likelihood: 4, severity: 5, risk: 20, controls: 'Full PPE (face shield, FR clothing, welding gloves). Fire watch, fire blankets, secure gas cylinders, CO\xB2 extinguisher standby.' },
  { id: 9, step: 'Remove cut pieces of liner plate', hazard: 'Sharp edges, heavy lifting, ergonomic risk', likelihood: 3, severity: 3, risk: 9, controls: 'Use hoist, slings, cut-resistant gloves, avoid manual lifting of heavy sections' },
  { id: 10, step: 'Clean weld joint area and shell surface', hazard: 'Sharp edges, dust/fumes, poor ventilation', likelihood: 2, severity: 3, risk: 6, controls: 'Use goggles, respirator, wire brush, vacuum, ensure ventilation' },
  { id: 11, step: 'Fit and align new liner plate', hazard: 'Pinch points, misalignment, improper fit', likelihood: 2, severity: 2, risk: 4, controls: 'Use alignment pins, check gaps, use lifting aids, teamwork coordination' },
  { id: 12, step: 'Tack weld and final welding of liner plate', hazard: 'Arc flash, fumes, heat stress, fire', likelihood: 3, severity: 4, risk: 12, controls: 'Use welding screen, adequate ventilation, fire watch, PPE, welding curtains' },
  { id: 13, step: 'Post-weld inspection and NDT (if required)', hazard: 'Incomplete weld, residual stress, undetected defects', likelihood: 2, severity: 2, risk: 4, controls: 'Perform visual and dye penetrant test, follow code requirements' },
  { id: 14, step: 'Reinstall access covers, restore system', hazard: 'Foreign objects left inside, improper reassembly', likelihood: 2, severity: 2, risk: 4, controls: 'Tool count, clean area, torque bolts to specification' },
  { id: 15, step: 'Remove LOTO, perform functional test', hazard: 'Unexpected start, pressure surge', likelihood: 3, severity: 3, risk: 9, controls: 'Follow LOTO removal protocol, communicate with operations, test under supervision' },
];

const defaultPpe: { item: string; purpose: string }[] = [
  { item: 'Flame-Resistant (FR) Coveralls', purpose: 'Protect against heat and fire' },
  { item: 'Welding Helmet (Auto-darkening)', purpose: 'Eye/face protection from UV and sparks' },
  { item: 'Welding Gloves (Leather)', purpose: 'Heat and cut resistance' },
  { item: 'Steel-Toe Safety Boots', purpose: 'Foot protection' },
  { item: 'Respirator (P100 or supplied-air)', purpose: 'Protection from fumes and dust' },
  { item: 'Cut-Resistant Gloves', purpose: 'Handling sharp edges' },
  { item: 'Hearing Protection', purpose: 'Noise control during cutting/grinding' },
  { item: 'Face Shield (backup)', purpose: 'Extra layer for flying debris' },
];

const defaultResponsibilities: { role: string; responsibility: string }[] = [
  { role: 'Safety Officer', responsibility: 'Oversee JSA compliance, conduct audits, enforce controls' },
  { role: 'Supervisor', responsibility: 'Ensure procedures followed, PPE compliance, report issues' },
  { role: 'Welder/Cutter', responsibility: 'Follow safe work practices, use PPE, communicate hazards' },
  { role: 'Technician', responsibility: 'Assist lifting/alignment, follow safety instructions' },
  { role: 'Operations Team', responsibility: 'Confirm isolation and accept equipment after handover' },
];

function riskColor(risk: number): string {
  if (risk <= 5) return '#ccffcc';
  if (risk <= 10) return '#fff3bf';
  if (risk <= 16) return '#ffe0cc';
  return '#ffcdd2';
}

function riskTextColor(risk: number): string {
  if (risk <= 5) return '#006400';
  if (risk <= 10) return '#aa6f00';
  if (risk <= 16) return '#c23b00';
  return '#a51c30';
}

export default function JobSafetyAnalysisScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { workOrderId } = route.params;

  const [existingId, setExistingId] = useState<string | null>(null);
  const [jobTitle, setJobTitle] = useState('Replacement of Damaged Liner Plate on Horizontal Steriliser Shell Wall');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('Pharmaceutical Plant, Unit B');
  const [refNo, setRefNo] = useState('JSA-HSV-2025-007');
  const [equipmentRegNo, setEquipmentRegNo] = useState('');
  const [equipmentSerialNo, setEquipmentSerialNo] = useState('');
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientEquipment, setClientEquipment] = useState<Equipment[]>([]);
  const [selectedEquipId, setSelectedEquipId] = useState('');
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [rows, setRows] = useState<JSARow[]>(defaultRows);
  const [ppeItems, setPpeItems] = useState(defaultPpe);
  const [safetyControls, setSafetyControls] = useState(
    'Fire Prevention: Fire watch during cutting/welding. Extinguishers and fire blankets ready.\n' +
    'Ventilation: LEV or forced air circulation during welding/cutting.\n' +
    'Confined Space: Follow Confined Space Entry Permit if interior entry required.\n' +
    'Waste Management: Collect slag, metal cuttings; dispose per hazardous waste rules.\n' +
    'Noise & Vibration: Rotate tasks, provide breaks, use dampening tools.'
  );
  const [responsibilities, setResponsibilities] = useState(defaultResponsibilities);
  const [emergencyProcedures, setEmergencyProcedures] = useState(
    'Fire: Activate alarm, use extinguisher, evacuate if uncontrolled.\n' +
    'Burns: Cool with water (15 mins), sterile dressing, seek medical aid.\n' +
    'Inhalation: Move to fresh air, oxygen if available, call emergency.\n' +
    'Gas Leak: Evacuate area, shut supply if safe, isolate zone.'
  );
  const [safetyOfficer, setSafetyOfficer] = useState('');
  const [maintenanceSupervisor, setMaintenanceSupervisor] = useState('');
  const [operationsManager, setOperationsManager] = useState('');

  useEffect(() => {
    setDate(new Date().toLocaleDateString('en-GB'));
    clientOperations.getAll().then(setClients);

    workOrderOperations.getById(workOrderId).then(wo => {
      if (wo) {
        setSelectedClientId(wo.clientId);
        equipmentOperations.getByClientId(wo.clientId).then(list => {
          setClientEquipment(list);
          setSelectedEquipId(wo.equipmentId);
          const eq = list.find(e => e.id === wo.equipmentId);
          if (eq) {
            setSelectedEquipment(eq);
            setEquipmentRegNo(eq.registrationNumber);
            setEquipmentSerialNo(eq.serialNumber);
          }
        });
      }
    });

    jobSafetyAnalysisOperations.getByWorkOrderId(workOrderId).then(form => {
      if (!form) return;
      setExistingId(form.id);
      setJobTitle(form.jobTitle || '');
      setDate(form.date || '');
      setLocation(form.location || '');
      setRefNo(form.refNo || '');
      setEquipmentRegNo(form.equipmentRegNo || '');
      setEquipmentSerialNo(form.equipmentSerialNo || '');
      try { if (form.rows) setRows(JSON.parse(form.rows)); } catch {}
      try { if (form.ppeItems) setPpeItems(JSON.parse(form.ppeItems)); } catch {}
      setSafetyControls(form.safetyControls || '');
      try { if (form.responsibilities) setResponsibilities(JSON.parse(form.responsibilities)); } catch {}
      setEmergencyProcedures(form.emergencyProcedures || '');
      setSafetyOfficer(form.safetyOfficer || '');
      setMaintenanceSupervisor(form.maintenanceSupervisor || '');
      setOperationsManager(form.operationsManager || '');
    });
  }, [workOrderId]);

  const handleClientChange = (clientId: string) => {
    setSelectedClientId(clientId);
    setSelectedEquipId('');
    setSelectedEquipment(null);
    setEquipmentRegNo('');
    setEquipmentSerialNo('');
    if (clientId) {
      equipmentOperations.getByClientId(clientId).then(list => setClientEquipment(list));
    } else {
      setClientEquipment([]);
    }
  };

  const handleEquipmentChange = (equipId: string) => {
    setSelectedEquipId(equipId);
    const eq = clientEquipment.find(e => e.id === equipId);
    if (eq) {
      setSelectedEquipment(eq);
      setEquipmentRegNo(eq.registrationNumber);
      setEquipmentSerialNo(eq.serialNumber);
    }
  };

  const updateRow = (id: number, field: string, value: any) => {
    setRows(prev => prev.map(r => {
      if (r.id !== id) return r;
      const updated = { ...r, [field]: value };
      if (field === 'likelihood' || field === 'severity') {
        updated.likelihood = Math.min(5, Math.max(1, parseInt(String(updated.likelihood)) || 1));
        updated.severity = Math.min(5, Math.max(1, parseInt(String(updated.severity)) || 1));
        updated.risk = updated.likelihood * updated.severity;
      }
      return updated;
    }));
  };

  const addRow = () => {
    const newId = rows.length > 0 ? Math.max(...rows.map(r => r.id)) + 1 : 1;
    setRows(prev => [...prev, { id: newId, step: 'New task step', hazard: 'Identify hazards...', likelihood: 2, severity: 2, risk: 4, controls: 'Describe control measures...' }]);
  };

  const removeRow = (id: number) => {
    setRows(prev => prev.filter(r => r.id !== id));
  };

  const updatePpe = (idx: number, field: string, value: string) => {
    setPpeItems(prev => prev.map((p, i) => i === idx ? { ...p, [field]: value } : p));
  };

  const addPpe = () => {
    setPpeItems(prev => [...prev, { item: '', purpose: '' }]);
  };

  const removePpe = (idx: number) => {
    setPpeItems(prev => prev.filter((_, i) => i !== idx));
  };

  const updateResp = (idx: number, field: string, value: string) => {
    setResponsibilities(prev => prev.map((r, i) => i === idx ? { ...r, [field]: value } : r));
  };

  const addResp = () => {
    setResponsibilities(prev => [...prev, { role: '', responsibility: '' }]);
  };

  const removeResp = (idx: number) => {
    setResponsibilities(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    const formData = {
      workOrderId,
      jobTitle, date, location, refNo, equipmentRegNo, equipmentSerialNo,
      rows: JSON.stringify(rows),
      ppeItems: JSON.stringify(ppeItems),
      safetyControls,
      responsibilities: JSON.stringify(responsibilities),
      emergencyProcedures,
      safetyOfficer, maintenanceSupervisor, operationsManager,
    };
    if (existingId) {
      await jobSafetyAnalysisOperations.update(existingId, formData);
    } else {
      await jobSafetyAnalysisOperations.create(formData);
    }
    navigation.goBack();
  };

  const buildPrintSections = () => {
    const riskClass = (rsk: number) => {
      if (rsk <= 5) return 'low'; if (rsk <= 10) return 'med'; if (rsk <= 16) return 'high'; return 'extreme';
    };
    const riskStyle = (rsk: number) => {
      const map: Record<string, string> = { low: '#ccffcc', med: '#fff3bf', high: '#ffe0cc', extreme: '#ffcdd2' };
      return `background:${map[riskClass(rsk)]};font-weight:800;text-align:center;`;
    };

    let tableHtml = `<table style="width:100%;border-collapse:collapse;font-size:9pt;">
      <thead><tr style="background:#1e2f3a;color:white;">
        <th style="border:1px solid #2c3e44;padding:6px;width:4%">#</th>
        <th style="border:1px solid #2c3e44;padding:6px;width:22%">Task Steps</th>
        <th style="border:1px solid #2c3e44;padding:6px;width:20%">Hazards Identified</th>
        <th style="border:1px solid #2c3e44;padding:6px;width:4%">L</th>
        <th style="border:1px solid #2c3e44;padding:6px;width:4%">S</th>
        <th style="border:1px solid #2c3e44;padding:6px;width:6%">Risk</th>
        <th style="border:1px solid #2c3e44;padding:6px;width:40%">Control Measures</th>
      </tr></thead><tbody>`;
    rows.forEach((r, i) => {
      tableHtml += `<tr>
        <td style="border:1px solid #ccc;padding:4px;text-align:center;">${i + 1}</td>
        <td style="border:1px solid #ccc;padding:4px;">${r.step}</td>
        <td style="border:1px solid #ccc;padding:4px;">${r.hazard}</td>
        <td style="border:1px solid #ccc;padding:4px;text-align:center;">${r.likelihood}</td>
        <td style="border:1px solid #ccc;padding:4px;text-align:center;">${r.severity}</td>
        <td style="border:1px solid #ccc;padding:4px;${riskStyle(r.risk)}">${r.risk}</td>
        <td style="border:1px solid #ccc;padding:4px;">${r.controls}</td>
      </tr>`;
    });
    tableHtml += '</tbody></table>';

    const legend = `<div style="display:flex;flex-wrap:wrap;gap:12px;margin:10px 0;font-size:8pt;">
      <span style="background:#ccffcc;padding:2px 10px;border-radius:12px;font-weight:bold;">Low Risk (1-5)</span>
      <span style="background:#fff3bf;padding:2px 10px;border-radius:12px;font-weight:bold;">Medium Risk (6-10)</span>
      <span style="background:#ffe0cc;padding:2px 10px;border-radius:12px;font-weight:bold;">High Risk (12-16)</span>
      <span style="background:#ffcdd2;padding:2px 10px;border-radius:12px;font-weight:bold;">Extreme Risk (18-25)</span>
    </div>`;

    const ppeHtml = `<table style="width:100%;border-collapse:collapse;font-size:9pt;margin-top:8px;">
      <thead><tr style="background:#334e68;color:white;"><th style="border:1px solid #cbd5e1;padding:6px;">PPE Item</th><th style="border:1px solid #cbd5e1;padding:6px;">Purpose</th></tr></thead><tbody>
      ${ppeItems.map(p => `<tr><td style="border:1px solid #cbd5e1;padding:6px;">${p.item}</td><td style="border:1px solid #cbd5e1;padding:6px;">${p.purpose}</td></tr>`).join('')}
    </tbody></table>`;

    const respHtml = `<table style="width:100%;border-collapse:collapse;font-size:9pt;margin-top:8px;">
      <thead><tr style="background:#1f3b4c;color:white;"><th style="border:1px solid #cbd5e1;padding:6px;">Role</th><th style="border:1px solid #cbd5e1;padding:6px;">Responsibility</th></tr></thead><tbody>
      ${responsibilities.map(r => `<tr><td style="border:1px solid #cbd5e1;padding:6px;">${r.role}</td><td style="border:1px solid #cbd5e1;padding:6px;">${r.responsibility}</td></tr>`).join('')}
    </tbody></table>`;

    const headerHtml = `<table style="width:100%;border-collapse:collapse;font-size:9pt;margin-bottom:12px;">
      <tr><td style="border:1px solid #cbd5e1;padding:8px;width:15%;font-weight:700;">Job Title:</td><td style="border:1px solid #cbd5e1;padding:8px;width:35%;">${jobTitle}</td>
          <td style="border:1px solid #cbd5e1;padding:8px;width:15%;font-weight:700;">Date:</td><td style="border:1px solid #cbd5e1;padding:8px;width:35%;">${date}</td></tr>
      <tr><td style="border:1px solid #cbd5e1;padding:8px;font-weight:700;">Location:</td><td style="border:1px solid #cbd5e1;padding:8px;">${location}</td>
          <td style="border:1px solid #cbd5e1;padding:8px;font-weight:700;">Ref No:</td><td style="border:1px solid #cbd5e1;padding:8px;">${refNo}</td></tr>
      <tr><td style="border:1px solid #cbd5e1;padding:8px;font-weight:700;">Equipment Reg.No.:</td><td style="border:1px solid #cbd5e1;padding:8px;">${equipmentRegNo}</td>
          <td style="border:1px solid #cbd5e1;padding:8px;font-weight:700;">Equipment Serial No:</td><td style="border:1px solid #cbd5e1;padding:8px;">${equipmentSerialNo}</td></tr>
    </table>`;

    const emergencyHtml = `<div style="font-size:9pt;white-space:pre-wrap;">${emergencyProcedures}</div>`;
    const controlsHtml = `<div style="font-size:9pt;white-space:pre-wrap;">${safetyControls}</div>`;

    const approvalHtml = `<div style="display:flex;justify-content:space-between;margin-top:16px;">
      <div style="flex:1;text-align:center;border-top:2px dashed #a0c4e2;padding-top:12px;margin:0 8px;"><strong>Safety Officer</strong><br/>Signature: __________________<br/>Date: ___/___/___<br/>${safetyOfficer}</div>
      <div style="flex:1;text-align:center;border-top:2px dashed #a0c4e2;padding-top:12px;margin:0 8px;"><strong>Maintenance Supervisor</strong><br/>Signature: __________________<br/>Date: ___/___/___<br/>${maintenanceSupervisor}</div>
      <div style="flex:1;text-align:center;border-top:2px dashed #a0c4e2;padding-top:12px;margin:0 8px;"><strong>Operations Manager</strong><br/>Signature: __________________<br/>Date: ___/___/___<br/>${operationsManager}</div>
    </div>`;

    return [
      { title: 'Job Safety Analysis (JSA)', htmlContent: headerHtml + tableHtml + legend },
      { title: 'Personal Protective Equipment (PPE)', htmlContent: ppeHtml },
      { title: 'Safety & Environmental Controls', htmlContent: controlsHtml },
      { title: 'Responsibilities', htmlContent: respHtml },
      { title: 'Emergency Procedures', htmlContent: emergencyHtml },
      { title: 'Approval', htmlContent: approvalHtml },
    ];
  };

  const renderJsaRow = (row: JSARow, idx: number) => (
    <View key={row.id} style={styles.dataRow}>
      <View style={[styles.cell, styles.cellNum]}>
        <Text style={styles.numText}>{idx + 1}</Text>
      </View>
      <TextInput style={[styles.cell, styles.cellStep]} value={row.step} onChangeText={v => updateRow(row.id, 'step', v)} multiline placeholderTextColor={Colors.textLight} />
      <TextInput style={[styles.cell, styles.cellHazard]} value={row.hazard} onChangeText={v => updateRow(row.id, 'hazard', v)} multiline placeholderTextColor={Colors.textLight} />
      <TextInput style={[styles.cell, styles.cellL]} value={String(row.likelihood)} onChangeText={v => updateRow(row.id, 'likelihood', v)} keyboardType="number-pad" placeholderTextColor={Colors.textLight} />
      <TextInput style={[styles.cell, styles.cellS]} value={String(row.severity)} onChangeText={v => updateRow(row.id, 'severity', v)} keyboardType="number-pad" placeholderTextColor={Colors.textLight} />
      <View style={[styles.cell, styles.cellRisk, { backgroundColor: riskColor(row.risk) }]}>
        <Text style={[styles.riskText, { color: riskTextColor(row.risk) }]}>{row.risk}</Text>
      </View>
      <TextInput style={[styles.cell, styles.cellControls]} value={row.controls} onChangeText={v => updateRow(row.id, 'controls', v)} multiline placeholderTextColor={Colors.textLight} />
      <TouchableOpacity style={styles.delCell} onPress={() => removeRow(row.id)}>
        <Ionicons name="close-circle" size={18} color="#f44336" />
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Client & Equipment */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { color: '#0a4b6e', fontWeight: '700' }]}>CLIENT & EQUIPMENT</Text>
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
          {selectedEquipment && (
            <View style={styles.eqGrid}>
              <View style={styles.eqCol}><Text style={styles.label}>Reg. No</Text><Text style={styles.eqValue}>{selectedEquipment.registrationNumber || '—'}</Text></View>
              <View style={styles.eqCol}><Text style={styles.label}>Serial No</Text><Text style={styles.eqValue}>{selectedEquipment.serialNumber || '—'}</Text></View>
              <View style={styles.eqCol}><Text style={styles.label}>Type</Text><Text style={styles.eqValue}>{selectedEquipment.type || '—'}</Text></View>
              <View style={styles.eqCol}><Text style={styles.label}>Mfr</Text><Text style={styles.eqValue}>{selectedEquipment.manufacturer || '—'}</Text></View>
              <View style={styles.eqCol}><Text style={styles.label}>Year</Text><Text style={styles.eqValue}>{selectedEquipment.yearOfManufacture || '—'}</Text></View>
              <View style={styles.eqCol}><Text style={styles.label}>Code</Text><Text style={styles.eqValue}>{selectedEquipment.designCode || '—'}</Text></View>
            </View>
          )}
        </View>

        {/* Header */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { color: '#0a4b6e', textAlign: 'center', borderBottomWidth: 3, borderBottomColor: '#0a4b6e', paddingBottom: 10 }]}>JOB SAFETY ANALYSIS (JSA)</Text>
          <View style={styles.headerGrid}>
            <View style={styles.headerRow}>
              <Text style={styles.headerLabel}>Job Title:</Text>
              <TextInput style={styles.headerInput} value={jobTitle} onChangeText={setJobTitle} placeholderTextColor={Colors.textLight} />
            </View>
            <View style={styles.headerRow}>
              <Text style={styles.headerLabel}>Date:</Text>
              <TextInput style={styles.headerInput} value={date} onChangeText={setDate} placeholderTextColor={Colors.textLight} />
            </View>
            <View style={styles.headerRow}>
              <Text style={styles.headerLabel}>Location:</Text>
              <TextInput style={styles.headerInput} value={location} onChangeText={setLocation} placeholderTextColor={Colors.textLight} />
            </View>
            <View style={styles.headerRow}>
              <Text style={styles.headerLabel}>Ref No:</Text>
              <TextInput style={styles.headerInput} value={refNo} onChangeText={setRefNo} placeholderTextColor={Colors.textLight} />
            </View>
          </View>
        </View>

        {/* JSA Table */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>JSA Table</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator>
            <View>
              <View style={styles.tableHeader}>
                <Text style={[styles.headerCell, styles.cellNum]}>#</Text>
                <Text style={[styles.headerCell, styles.cellStep]}>Task Steps</Text>
                <Text style={[styles.headerCell, styles.cellHazard]}>Hazards Identified</Text>
                <Text style={[styles.headerCell, styles.cellL]}>L</Text>
                <Text style={[styles.headerCell, styles.cellS]}>S</Text>
                <Text style={[styles.headerCell, styles.cellRiskHdr]}>Risk</Text>
                <Text style={[styles.headerCell, styles.cellControls]}>Control Measures</Text>
                <View style={{ width: 24 }} />
              </View>
              {rows.map((row, idx) => renderJsaRow(row, idx))}
            </View>
          </ScrollView>

          <View style={styles.legendRow}>
            {[
              { label: 'Low (1-5)', color: '#ccffcc', textColor: '#006400' },
              { label: 'Med (6-10)', color: '#fff3bf', textColor: '#aa6f00' },
              { label: 'High (12-16)', color: '#ffe0cc', textColor: '#c23b00' },
              { label: 'Extreme (18-25)', color: '#ffcdd2', textColor: '#a51c30' },
            ].map(l => (
              <View key={l.label} style={[styles.legendBadge, { backgroundColor: l.color }]}>
                <Text style={{ fontSize: 9, fontWeight: '700', color: l.textColor }}>{l.label}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity style={styles.addRowBtn} onPress={addRow}>
            <Ionicons name="add-circle" size={16} color={Colors.white} />
            <Text style={styles.addRowBtnText}>Add New Task Row</Text>
          </TouchableOpacity>
        </View>

        {/* PPE */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Personal Protective Equipment (PPE)</Text>
          {ppeItems.map((p, i) => (
            <View key={i} style={styles.ppeRow}>
              <TextInput style={[styles.ppeInput, { flex: 1 }]} value={p.item} onChangeText={v => updatePpe(i, 'item', v)} placeholder="PPE Item" placeholderTextColor={Colors.textLight} />
              <TextInput style={[styles.ppeInput, { flex: 1 }]} value={p.purpose} onChangeText={v => updatePpe(i, 'purpose', v)} placeholder="Purpose" placeholderTextColor={Colors.textLight} />
              <TouchableOpacity onPress={() => removePpe(i)}><Ionicons name="close-circle" size={18} color="#f44336" /></TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity style={styles.addSmallBtn} onPress={addPpe}>
            <Ionicons name="add" size={16} color={Colors.primary} />
            <Text style={styles.addSmallBtnText}>Add PPE Item</Text>
          </TouchableOpacity>
        </View>

        {/* Safety Controls */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Safety & Environmental Controls</Text>
          <TextInput style={[styles.input, { height: 140 }]} value={safetyControls} onChangeText={setSafetyControls} multiline placeholderTextColor={Colors.textLight} />
        </View>

        {/* Responsibilities */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Responsibilities</Text>
          {responsibilities.map((r, i) => (
            <View key={i} style={styles.ppeRow}>
              <TextInput style={[styles.ppeInput, { flex: 1 }]} value={r.role} onChangeText={v => updateResp(i, 'role', v)} placeholder="Role" placeholderTextColor={Colors.textLight} />
              <TextInput style={[styles.ppeInput, { flex: 1 }]} value={r.responsibility} onChangeText={v => updateResp(i, 'responsibility', v)} placeholder="Responsibility" placeholderTextColor={Colors.textLight} />
              <TouchableOpacity onPress={() => removeResp(i)}><Ionicons name="close-circle" size={18} color="#f44336" /></TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity style={styles.addSmallBtn} onPress={addResp}>
            <Ionicons name="add" size={16} color={Colors.primary} />
            <Text style={styles.addSmallBtnText}>Add Responsibility</Text>
          </TouchableOpacity>
        </View>

        {/* Emergency Procedures */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Emergency Procedures</Text>
          <TextInput style={[styles.input, { height: 120 }]} value={emergencyProcedures} onChangeText={setEmergencyProcedures} multiline placeholderTextColor={Colors.textLight} />
        </View>

        {/* Approval */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Approval</Text>
          <View style={styles.approvalRow}>
            <View style={styles.approvalBlock}>
              <Text style={styles.approvalLabel}>Safety Officer</Text>
              <View style={styles.signatureLine} />
              <TextInput style={styles.approvalInput} value={safetyOfficer} onChangeText={setSafetyOfficer} placeholder="Name" placeholderTextColor={Colors.textLight} />
            </View>
            <View style={styles.approvalBlock}>
              <Text style={styles.approvalLabel}>Maintenance Supervisor</Text>
              <View style={styles.signatureLine} />
              <TextInput style={styles.approvalInput} value={maintenanceSupervisor} onChangeText={setMaintenanceSupervisor} placeholder="Name" placeholderTextColor={Colors.textLight} />
            </View>
            <View style={styles.approvalBlock}>
              <Text style={styles.approvalLabel}>Operations Manager</Text>
              <View style={styles.signatureLine} />
              <TextInput style={styles.approvalInput} value={operationsManager} onChangeText={setOperationsManager} placeholder="Name" placeholderTextColor={Colors.textLight} />
            </View>
          </View>
        </View>

        {/* Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.printButton} onPress={() => printForm('Job Safety Analysis (JSA)', buildPrintSections())}>
            <Ionicons name="print" size={20} color={Colors.white} />
            <Text style={styles.btnText}>Print to PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Ionicons name="save" size={20} color={Colors.white} />
            <Text style={styles.btnText}>Save JSA</Text>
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
  sectionTitle: { ...Typography.h4, color: '#0a4b6e', fontWeight: '700', marginBottom: Spacing.sm, borderLeftWidth: 4, borderLeftColor: '#0a4b6e', paddingLeft: 10 },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.sm, ...Typography.body, backgroundColor: Colors.inputBg, color: Colors.text, textAlignVertical: 'top' },
  headerGrid: { backgroundColor: '#fefefe', borderRadius: BorderRadius.md, overflow: 'hidden' },
  headerRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#cbd5e1' },
  headerLabel: { width: 140, padding: 8, fontWeight: '700', fontSize: 12, color: '#333', backgroundColor: '#f8f9fa', borderRightWidth: 1, borderRightColor: '#cbd5e1' },
  headerInput: { flex: 1, padding: 8, fontSize: 12, color: '#333', backgroundColor: 'transparent' },
  tableHeader: { flexDirection: 'row', backgroundColor: '#1e2f3a', borderRadius: BorderRadius.sm, overflow: 'hidden' },
  headerCell: { padding: 6, fontSize: 10, fontWeight: '700', color: '#fff', textAlign: 'center', borderRightWidth: 1, borderRightColor: '#2c3e44' },
  dataRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#ccc', minHeight: CELL_H },
  cell: { padding: 4, fontSize: 11, color: Colors.text, backgroundColor: 'transparent', borderRightWidth: 1, borderRightColor: '#ccc', justifyContent: 'center' },
  cellNum: { width: 30, alignItems: 'center', justifyContent: 'center' },
  cellStep: { width: 160 },
  cellHazard: { width: 140 },
  cellL: { width: 35, textAlign: 'center', padding: 0 },
  cellS: { width: 35, textAlign: 'center', padding: 0 },
  cellRisk: { width: 45, alignItems: 'center', justifyContent: 'center' },
  cellRiskHdr: { width: 45, textAlign: 'center' },
  cellControls: { width: 200 },
  numText: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary },
  riskText: { fontSize: 12, fontWeight: '800', textAlign: 'center' },
  delCell: { width: 24, justifyContent: 'center', alignItems: 'center' },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8, marginBottom: 8 },
  legendBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 30 },
  addRowBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: BorderRadius.sm, padding: 8, gap: 6, marginTop: 4 },
  addRowBtnText: { fontSize: 12, fontWeight: '600', color: Colors.white },
  ppeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  ppeInput: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.sm, padding: 6, fontSize: 11, color: Colors.text, backgroundColor: Colors.inputBg },
  addSmallBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  addSmallBtnText: { fontSize: 11, fontWeight: '600', color: Colors.primary },
  approvalRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginTop: 8 },
  approvalBlock: { flex: 1, alignItems: 'center', borderTopWidth: 2, borderTopColor: '#a0c4e2', borderStyle: 'dashed', paddingTop: 10 },
  approvalLabel: { fontSize: 11, fontWeight: '700', color: '#333', marginBottom: 8 },
  signatureLine: { width: '100%', height: 1, backgroundColor: '#ccc', marginBottom: 4 },
  approvalInput: { width: '100%', textAlign: 'center', fontSize: 11, color: Colors.text, backgroundColor: 'transparent', padding: 4 },
  buttonRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  printButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1e4a6e', borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  btnText: { ...Typography.button, color: Colors.white },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: Spacing.xs },
  optionChip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.border },
  optionChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  optionChipText: { fontSize: 11, color: Colors.text },
  optionChipTextActive: { color: Colors.white },
  eqGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  eqCol: { width: '32%' },
  eqValue: { fontSize: 12, color: Colors.text, marginBottom: 2 },
  label: { fontSize: 11, fontWeight: '600', marginBottom: 2, marginTop: 4, color: '#555' },
});
