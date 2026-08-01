import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { jobCompletionReportOperations, workOrderOperations, equipmentOperations, clientOperations } from '../database/operations';
import { WelderInfo, JCRPhoto, JCRComplianceRow, Client, Equipment } from '../types';
import { printForm } from '../utils/printUtils';

type Nav = any;
type Route = RouteProp<RootStackParamList, 'JobCompletionReport'>;

const defaultWelders: WelderInfo[] = [
  { welderId: 'W-02', welderName: 'Yeow Yoon Kong', icNo: '680717105021', qualificationRange: 'SMAW, 6G, Carbon Steel P-No.1, 6mm-32mm (ASME IX)', expiryDate: '31/08/2026' },
  { welderId: 'W-04', welderName: 'Govindad A/L Ponnurengam', icNo: '621112107307', qualificationRange: 'SMAW 6G, P-No.1, 6mm-32mm Carbon Steel, E7018 (ASME IX)', expiryDate: '31/08/2026' },
];

const defaultPhotos: JCRPhoto[] = [
  { stage: 1, caption: 'Crack location & PT indication (pre-repair)' },
  { stage: 2, caption: 'Grinding, mechanical removal & PT retest' },
  { stage: 3, caption: 'Preheat 150°C, GTAW root & SMAW fill by certified welders' },
  { stage: 4, caption: 'Final PT passed, dressed weld, ready for service' },
  { stage: 5, caption: 'Additional documentation photo' },
  { stage: 6, caption: 'Final overview photo' },
];

const defaultCompliance: JCRComplianceRow[] = [
  { phase: 'Defect Removal', standard: 'ASME PCC-2', testingMethod: 'Liquid Penetrant (PT-1)', result: 'PASSED' },
  { phase: 'Welding Joint', standard: 'ASME Section IX', testingMethod: 'GTAW / SMAW (Qualified Welders per Table above)', result: 'ACCEPTED' },
  { phase: 'Final NDT', standard: 'ASME Section V', testingMethod: 'Liquid Penetrant (PT-2)', result: 'PASSED' },
  { phase: 'Pressure Test', standard: 'Applicable Code', testingMethod: 'Hydrostatic (1.3x / 1.5x DP)', result: 'WITNESSED' },
];

export default function JobCompletionReportScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { workOrderId } = route.params;

  const [existingId, setExistingId] = useState<string | null>(null);
  const [projectTitle, setProjectTitle] = useState('Header Cover Stiffener Bar Crack Repair');
  const [jobId, setJobId] = useState('ST/JCR/2026/032');
  const [clientName, setClientName] = useState('');
  const [dateCompleted, setDateCompleted] = useState('');
  const [equipment, setEquipment] = useState('Water Tube Boiler (Model: WT-4500)');
  const [jkkpNo, setJkkpNo] = useState('');
  const [location, setLocation] = useState('');
  const [jobStatus, setJobStatus] = useState('100% COMPLETED');
  const [execSummary, setExecSummary] = useState(
    'Solvetech Sdn Bhd was commissioned to perform emergency weld repairs on One unit Header Cover Stiffener Bar Welding Joint Crack. The defect was identified during the routine boiler inspection by Dye Penetration Test. The repair work successfully removed the defect permanently and final NDT results showed no reoccurrence.\n\nAll works were carried out per ASME PCC-2 Article 2.1 and ASME Section I. Scope included defect removal via mechanical grinding, 100% Liquid Penetrant Testing (PT), preheating to 150°C, and welding using GTAW/SMAW processes. All stages photo-documented as attached. Welding performed by qualified welders under ASME Section IX.'
  );
  const [welders, setWelders] = useState<WelderInfo[]>(defaultWelders);
  const [photos, setPhotos] = useState<JCRPhoto[]>(defaultPhotos);
  const [complianceRows, setComplianceRows] = useState<JCRComplianceRow[]>(defaultCompliance);
  const [engineerSign, setEngineerSign] = useState('SHARUL AZMI SALIM SHAH\nDesign Engineer\nSolvetech Sdn Bhd');
  const [clientSign, setClientSign] = useState('');
  const [doshSign, setDoshSign] = useState('');
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientEquipment, setClientEquipment] = useState<Equipment[]>([]);
  const [selectedEquipId, setSelectedEquipId] = useState('');

  useEffect(() => {
    const now = new Date();
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    setDateCompleted(`${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`);
    clientOperations.getAll().then(setClients);

    workOrderOperations.getById(workOrderId).then(wo => {
      if (wo) {
        setSelectedClientId(wo.clientId);
        const c = wo.clientId;
        equipmentOperations.getByClientId(wo.clientId).then(list => {
          setClientEquipment(list);
          setSelectedEquipId(wo.equipmentId);
          const eq = list.find(e => e.id === wo.equipmentId);
          if (eq) {
            setEquipment(`${eq.name} (Reg: ${eq.registrationNumber})`);
            setJkkpNo(eq.registrationNumber);
          }
        });
      }
    });

    jobCompletionReportOperations.getByWorkOrderId(workOrderId).then(form => {
      if (!form) return;
      setExistingId(form.id);
      setProjectTitle(form.projectTitle || '');
      setJobId(form.jobId || '');
      setClientName(form.clientName || '');
      setDateCompleted(form.dateCompleted || '');
      setEquipment(form.equipment || '');
      setJkkpNo(form.jkkpNo || '');
      setLocation(form.location || '');
      setJobStatus(form.jobStatus || '');
      setExecSummary(form.execSummary || '');
      try { if (form.welders) setWelders(JSON.parse(form.welders)); } catch {}
      try { if (form.photos) setPhotos(JSON.parse(form.photos)); } catch {}
      try { if (form.complianceRows) setComplianceRows(JSON.parse(form.complianceRows)); } catch {}
      setEngineerSign(form.engineerSign || '');
      setClientSign(form.clientSign || '');
      setDoshSign(form.doshSign || '');
    });
  }, [workOrderId]);

  const handleClientChange = (clientId: string) => {
    setSelectedClientId(clientId);
    setSelectedEquipId('');
    setEquipment('');
    setJkkpNo('');
    const c = clients.find(cl => cl.id === clientId);
    if (c) setClientName(c.companyName);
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
      setEquipment(`${eq.name} (Reg: ${eq.registrationNumber})`);
      setJkkpNo(eq.registrationNumber);
    }
  };

  const updateWelder = (idx: number, field: string, value: string) => {
    setWelders(prev => prev.map((w, i) => i === idx ? { ...w, [field]: value } : w));
  };

  const addWelder = () => {
    setWelders(prev => [...prev, { welderId: '', welderName: '', icNo: '', qualificationRange: '', expiryDate: '' }]);
  };

  const removeWelder = (idx: number) => {
    setWelders(prev => prev.filter((_, i) => i !== idx));
  };

  const updatePhoto = (idx: number, value: string) => {
    setPhotos(prev => prev.map((p, i) => i === idx ? { ...p, caption: value } : p));
  };

  const updateCompliance = (idx: number, field: string, value: string) => {
    setComplianceRows(prev => prev.map((r, i) => i === idx ? { ...r, [field]: value } : r));
  };

  const addCompliance = () => {
    setComplianceRows(prev => [...prev, { phase: '', standard: '', testingMethod: '', result: '' }]);
  };

  const removeCompliance = (idx: number) => {
    setComplianceRows(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    const formData = {
      workOrderId,
      projectTitle, jobId, clientName, dateCompleted, equipment, jkkpNo, location, jobStatus,
      execSummary,
      welders: JSON.stringify(welders),
      photos: JSON.stringify(photos),
      complianceRows: JSON.stringify(complianceRows),
      engineerSign, clientSign, doshSign,
    };
    if (existingId) {
      await jobCompletionReportOperations.update(existingId, formData);
    } else {
      await jobCompletionReportOperations.create(formData);
    }
    navigation.goBack();
  };

  const buildPrintSections = () => {
    const headerHtml = `<div style="border:2px solid #002d54;display:flex;margin-bottom:20px;">
      <div style="width:100%;padding:12px;text-align:center;"><h1 style="font-size:18pt;margin:0;color:#002d54;text-transform:uppercase;">Job Completion Report (JCR)</h1></div>
    </div>`;

    const infoHtml = `<table style="width:100%;border-collapse:collapse;font-size:10pt;margin-bottom:16px;">
      <tr><td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;width:22%;color:#0c4a6e;">Project Title:</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(projectTitle)}</td>
          <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;width:22%;color:#0c4a6e;">Job ID:</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(jobId)}</td></tr>
      <tr><td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;color:#0c4a6e;">Client Name:</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(clientName)}</td>
          <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;color:#0c4a6e;">Date Completed:</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(dateCompleted)}</td></tr>
      <tr><td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;color:#0c4a6e;">Equipment:</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(equipment)}</td>
          <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;color:#0c4a6e;">JKKP No:</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(jkkpNo)}</td></tr>
      <tr><td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;color:#0c4a6e;">Location:</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(location)}</td>
          <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:700;color:#0c4a6e;">Job Status:</td><td style="border:1px solid #cbd5e1;padding:8px;"><span style="display:inline-block;padding:4px 12px;background:#3B82F6;color:white;font-weight:bold;border-radius:20px;">${escapeHtml(jobStatus)}</span></td></tr>
    </table>`;

    const summaryHtml = `<div style="border:1px solid #bfd7f5;background:#fefefe;padding:14px;font-size:10pt;line-height:1.55;min-height:100px;border-radius:6px;white-space:pre-wrap;">${escapeHtml(execSummary)}</div>`;

    const welderHtml = `<table style="width:100%;border-collapse:collapse;font-size:10pt;margin-top:10px;">
      <thead><tr style="background:#153E7E;color:white;"><th style="border:1px solid #2c5a7e;padding:8px;">Welder ID</th><th style="border:1px solid #2c5a7e;padding:8px;">Welder Name</th><th style="border:1px solid #2c5a7e;padding:8px;">IC No.</th><th style="border:1px solid #2c5a7e;padding:8px;">Qualification Range</th><th style="border:1px solid #2c5a7e;padding:8px;">Expiry Date</th></tr></thead><tbody>
      ${welders.map(w => `<tr><td style="border:1px solid #cbd5e1;padding:6px;">${escapeHtml(w.welderId)}</td><td style="border:1px solid #cbd5e1;padding:6px;">${escapeHtml(w.welderName)}</td><td style="border:1px solid #cbd5e1;padding:6px;">${escapeHtml(w.icNo)}</td><td style="border:1px solid #cbd5e1;padding:6px;">${escapeHtml(w.qualificationRange)}</td><td style="border:1px solid #cbd5e1;padding:6px;">${escapeHtml(w.expiryDate)}</td></tr>`).join('')}
    </tbody></table>
    <div style="font-size:8pt;margin-top:6px;color:#4a627a;text-align:right;">All welders are qualified in accordance with ASME Section IX</div>`;

    let photoHtml = '<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:8px;">';
    photos.forEach(p => {
      photoHtml += `<div style="flex:1;min-width:160px;background:#fafcff;border:1px solid #dce5f0;border-radius:12px;padding:10px;text-align:center;">
        <h4 style="font-size:10pt;margin:0;background:#eef3fc;display:inline-block;padding:4px 10px;border-radius:50px;color:#0a4b6e;">Stage ${p.stage}</h4>
        <div style="background:#f1f5f9;border:2px dashed #8ba0bc;border-radius:12px;min-height:100px;display:flex;flex-direction:column;align-items:center;justify-content:center;margin:8px 0;">
          <div style="font-size:28px;opacity:0.5;margin-bottom:4px;">🖼️</div>
          <div style="font-size:9px;color:#2c5a7a;">Photo placeholder</div>
        </div>
        <div style="font-size:9px;color:#5e6f8d;margin-top:4px;">${escapeHtml(p.caption)}</div>
      </div>`;
    });
    photoHtml += '</div>';

    const complianceHtml = `<table style="width:100%;border-collapse:collapse;font-size:10pt;margin-top:8px;">
      <thead><tr style="background:#eef2ff;"><th style="border:1px solid #cbd5e1;padding:8px;">Phase</th><th style="border:1px solid #cbd5e1;padding:8px;">Standard</th><th style="border:1px solid #cbd5e1;padding:8px;">Testing Method</th><th style="border:1px solid #cbd5e1;padding:8px;">Result</th></tr></thead><tbody>
      ${complianceRows.map(r => `<tr><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(r.phase)}</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(r.standard)}</td><td style="border:1px solid #cbd5e1;padding:8px;">${escapeHtml(r.testingMethod)}</td><td style="border:1px solid #cbd5e1;padding:8px;font-weight:700;">${escapeHtml(r.result)}</td></tr>`).join('')}
    </tbody></table>`;

    const signHtml = `<div style="display:flex;justify-content:space-between;margin-top:24px;gap:16px;flex-wrap:wrap;">
      <div style="flex:1;border-top:1px solid #1e2f3f;text-align:center;font-size:9pt;padding-top:8px;"><strong>${escapeHtml(engineerSign.split('\n')[0] || engineerSign)}</strong><br/>${escapeHtml(engineerSign.split('\n').slice(1).join('<br/>') || 'Design Engineer<br/>Solvetech Sdn Bhd')}</div>
      <div style="flex:1;border-top:1px solid #1e2f3f;text-align:center;font-size:9pt;padding-top:8px;"><strong>CLIENT REPRESENTATIVE</strong><br/>Mill Manager / Steam Engineer<br/>${escapeHtml(clientSign)}</div>
      <div style="flex:1;border-top:1px solid #1e2f3f;text-align:center;font-size:9pt;padding-top:8px;"><strong>DOSH/ThirdParty</strong><br/>${escapeHtml(doshSign)}</div>
    </div>`;

    return [
      { title: 'Job Completion Report', htmlContent: headerHtml + infoHtml },
      { title: '1.0 Executive Summary', htmlContent: summaryHtml },
      { title: '2.0 Welder Information & Qualification', htmlContent: welderHtml },
      { title: '3.0 Visual Photo Documentation', htmlContent: photoHtml },
      { title: '4.0 Compliance & Inspection Checklist', htmlContent: complianceHtml },
      { title: '5.0 Project Sign-Off & Acceptance', htmlContent: signHtml },
    ];
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.headerBox}>
          <View style={styles.titleSection}>
            <Text style={styles.mainTitle}>Job Completion Report (JCR)</Text>
          </View>
        </View>

        {/* Client & Equipment */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>CLIENT & EQUIPMENT</Text>
          <Text style={styles.infoLabel}>Client</Text>
          <View style={styles.optionsRow}>
            {clients.map(c => (
              <TouchableOpacity key={c.id} style={[styles.optionChip, selectedClientId === c.id && styles.optionChipActive]} onPress={() => handleClientChange(c.id)}>
                <Text style={[styles.optionChipText, selectedClientId === c.id && styles.optionChipTextActive]}>{c.companyName}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {clientEquipment.length > 0 && (
            <>
              <Text style={styles.infoLabel}>Equipment</Text>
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

        {/* Job Info Table */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Project Title:</Text>
            <TextInput style={styles.infoValue} value={projectTitle} onChangeText={setProjectTitle} placeholderTextColor={Colors.textLight} />
            <Text style={styles.infoLabel}>Job ID:</Text>
            <TextInput style={styles.infoValue} value={jobId} onChangeText={setJobId} placeholderTextColor={Colors.textLight} />
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Client Name:</Text>
            <TextInput style={styles.infoValue} value={clientName} onChangeText={setClientName} placeholderTextColor={Colors.textLight} />
            <Text style={styles.infoLabel}>Date Completed:</Text>
            <TextInput style={styles.infoValue} value={dateCompleted} onChangeText={setDateCompleted} placeholderTextColor={Colors.textLight} />
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Equipment:</Text>
            <TextInput style={styles.infoValue} value={equipment} onChangeText={setEquipment} placeholderTextColor={Colors.textLight} />
            <Text style={styles.infoLabel}>JKKP No:</Text>
            <TextInput style={styles.infoValue} value={jkkpNo} onChangeText={setJkkpNo} placeholderTextColor={Colors.textLight} />
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Location:</Text>
            <TextInput style={styles.infoValue} value={location} onChangeText={setLocation} placeholderTextColor={Colors.textLight} />
            <Text style={styles.infoLabel}>Job Status:</Text>
            <View style={styles.infoValue}>
              <Text style={styles.statusBadge}>{jobStatus}</Text>
            </View>
          </View>
        </View>

        {/* Executive Summary */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1.0 Executive Summary</Text>
          <TextInput style={[styles.summaryBox]} value={execSummary} onChangeText={setExecSummary} multiline placeholderTextColor={Colors.textLight} />
        </View>

        {/* Welder Information */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>2.0 Welder Information & Qualification</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator>
            <View>
              <View style={[styles.tableHeader, { backgroundColor: '#153E7E' }]}>
                <Text style={[styles.th, styles.colWid]}>Welder ID</Text>
                <Text style={[styles.th, styles.colName]}>Welder Name</Text>
                <Text style={[styles.th, styles.colIc]}>IC No.</Text>
                <Text style={[styles.th, styles.colQual]}>Qualification Range</Text>
                <Text style={[styles.th, styles.colExp]}>Expiry Date</Text>
                <View style={{ width: 24 }} />
              </View>
              {welders.map((w, i) => (
                <View key={i} style={styles.dataRow}>
                  <TextInput style={[styles.cell, styles.colWid]} value={w.welderId} onChangeText={v => updateWelder(i, 'welderId', v)} placeholderTextColor={Colors.textLight} />
                  <TextInput style={[styles.cell, styles.colName]} value={w.welderName} onChangeText={v => updateWelder(i, 'welderName', v)} placeholderTextColor={Colors.textLight} />
                  <TextInput style={[styles.cell, styles.colIc]} value={w.icNo} onChangeText={v => updateWelder(i, 'icNo', v)} placeholderTextColor={Colors.textLight} />
                  <TextInput style={[styles.cell, styles.colQual]} value={w.qualificationRange} onChangeText={v => updateWelder(i, 'qualificationRange', v)} multiline placeholderTextColor={Colors.textLight} />
                  <TextInput style={[styles.cell, styles.colExp]} value={w.expiryDate} onChangeText={v => updateWelder(i, 'expiryDate', v)} placeholderTextColor={Colors.textLight} />
                  <TouchableOpacity style={styles.delCell} onPress={() => removeWelder(i)}><Ionicons name="close-circle" size={18} color="#f44336" /></TouchableOpacity>
                </View>
              ))}
            </View>
          </ScrollView>
          <TouchableOpacity style={styles.addBtn} onPress={addWelder}>
            <Ionicons name="add-circle" size={16} color={Colors.white} />
            <Text style={styles.addBtnText}>Add Welder</Text>
          </TouchableOpacity>
        </View>

        {/* Photo Documentation */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>3.0 Visual Photo Documentation</Text>
          <View style={styles.photoGrid}>
            {photos.map((p, i) => (
              <View key={i} style={styles.photoCard}>
                <Text style={styles.photoStage}>Stage {p.stage}</Text>
                <View style={styles.photoPlaceholder}>
                  <Text style={styles.photoIcon}>🖼️</Text>
                  <Text style={styles.photoPlaceholderText}>Photo placeholder</Text>
                </View>
                <TextInput style={styles.photoCaption} value={p.caption} onChangeText={v => updatePhoto(i, v)} multiline placeholder="Caption..." placeholderTextColor={Colors.textLight} />
              </View>
            ))}
          </View>
        </View>

        {/* Compliance & Inspection Checklist */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>4.0 Compliance & Inspection Checklist</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator>
            <View>
              <View style={[styles.tableHeader, { backgroundColor: '#eef2ff' }]}>
                <Text style={[styles.th, { width: 120, color: '#1a1a1a' }]}>Phase</Text>
                <Text style={[styles.th, { width: 120, color: '#1a1a1a' }]}>Standard</Text>
                <Text style={[styles.th, { width: 180, color: '#1a1a1a' }]}>Testing Method</Text>
                <Text style={[styles.th, { width: 100, color: '#1a1a1a' }]}>Result</Text>
                <View style={{ width: 24 }} />
              </View>
              {complianceRows.map((r, i) => (
                <View key={i} style={styles.dataRow}>
                  <TextInput style={[styles.cell, { width: 120 }]} value={r.phase} onChangeText={v => updateCompliance(i, 'phase', v)} placeholderTextColor={Colors.textLight} />
                  <TextInput style={[styles.cell, { width: 120 }]} value={r.standard} onChangeText={v => updateCompliance(i, 'standard', v)} placeholderTextColor={Colors.textLight} />
                  <TextInput style={[styles.cell, { width: 180 }]} value={r.testingMethod} onChangeText={v => updateCompliance(i, 'testingMethod', v)} placeholderTextColor={Colors.textLight} />
                  <TextInput style={[styles.cell, { width: 100 }]} value={r.result} onChangeText={v => updateCompliance(i, 'result', v)} placeholderTextColor={Colors.textLight} />
                  <TouchableOpacity style={styles.delCell} onPress={() => removeCompliance(i)}><Ionicons name="close-circle" size={18} color="#f44336" /></TouchableOpacity>
                </View>
              ))}
            </View>
          </ScrollView>
          <TouchableOpacity style={styles.addBtn} onPress={addCompliance}>
            <Ionicons name="add-circle" size={16} color={Colors.white} />
            <Text style={styles.addBtnText}>Add Row</Text>
          </TouchableOpacity>
        </View>

        {/* Sign-Off */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>5.0 Project Sign-Off & Acceptance</Text>
          <Text style={styles.signOffNote}>We, the undersigned, confirm that the scope of work mentioned above has been completed satisfactorily. Welding was executed by qualified personnel listed in Section 2.0, and all photo records of repair progress are attached. The equipment is safe for commercial operation.</Text>
          <View style={styles.signRow}>
            <View style={styles.signBlock}>
              <Text style={styles.signLabel}>Design Engineer</Text>
              <Text style={styles.signName}>SHARUL AZMI SALIM SHAH</Text>
              <Text style={styles.signRole}>Solvetech Sdn Bhd</Text>
              <View style={styles.signUnderline} />
              <TextInput style={styles.signInput} value={engineerSign} onChangeText={setEngineerSign} placeholder="Engineer name" placeholderTextColor={Colors.textLight} />
            </View>
            <View style={styles.signBlock}>
              <Text style={styles.signLabel}>Client Representative</Text>
              <Text style={styles.signRole}>Mill Manager / Steam Engineer</Text>
              <View style={styles.signUnderline} />
              <TextInput style={styles.signInput} value={clientSign} onChangeText={setClientSign} placeholder="Client name" placeholderTextColor={Colors.textLight} />
            </View>
            <View style={styles.signBlock}>
              <Text style={styles.signLabel}>DOSH / Third Party</Text>
              <View style={styles.signUnderline} />
              <TextInput style={styles.signInput} value={doshSign} onChangeText={setDoshSign} placeholder="Name" placeholderTextColor={Colors.textLight} />
            </View>
          </View>
        </View>

        {/* Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.printButton} onPress={() => printForm('Job Completion Report (JCR)', buildPrintSections())}>
            <Ionicons name="print" size={20} color={Colors.white} />
            <Text style={styles.btnText}>Print to PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Ionicons name="save" size={20} color={Colors.white} />
            <Text style={styles.btnText}>Save Report</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>A-05-12 Radia Office, Persiaran Arkid, Seksyen U8 4100 Bukit Jelutong Shah Alam, Selangor</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function escapeHtml(s: string): string {
  if (s == null) return '';
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#e2e6e9' },
  content: { padding: Spacing.md, paddingBottom: 40 },
  headerBox: { flexDirection: 'row', borderWidth: 2, borderColor: '#002d54', marginBottom: Spacing.md, backgroundColor: Colors.white, borderRadius: BorderRadius.sm, overflow: 'hidden' },
  logoSection: { width: '30%', borderRightWidth: 2, borderRightColor: '#002d54', padding: Spacing.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f4f9' },
  logoText: { fontWeight: '800', fontSize: 14, color: '#002d54', textAlign: 'center' },
  titleSection: { width: '70%', padding: Spacing.sm, justifyContent: 'center', alignItems: 'center' },
  mainTitle: { color: '#002d54', fontWeight: '700', fontSize: 17, textTransform: 'uppercase', letterSpacing: 1 },
  infoCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: '#cbd5e1', marginBottom: Spacing.sm, overflow: 'hidden' },
  infoRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#cbd5e1' },
  infoLabel: { width: '25%', padding: Spacing.sm, fontWeight: '700', fontSize: 11, color: '#0c4a6e', backgroundColor: '#f1f5f9', borderRightWidth: 1, borderRightColor: '#cbd5e1' },
  infoValue: { flex: 1, padding: Spacing.sm, fontSize: 11, color: '#333', backgroundColor: 'transparent' },
  statusBadge: { backgroundColor: Colors.primary, color: Colors.white, fontWeight: '700', fontSize: 10, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, overflow: 'hidden', alignSelf: 'flex-start' },
  card: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: Spacing.md, elevation: 2, marginBottom: Spacing.sm, borderWidth: 1, borderColor: '#dce4ec' },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#153E7E', backgroundColor: '#eef2ff', padding: 6, paddingHorizontal: 12, marginBottom: Spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5, borderRadius: BorderRadius.sm, overflow: 'hidden' },
  summaryBox: { borderWidth: 1, borderColor: '#bfd7f5', borderRadius: BorderRadius.md, padding: Spacing.md, fontSize: 11, lineHeight: 18, color: '#333', backgroundColor: '#fefefe', minHeight: 120, textAlignVertical: 'top' },
  tableHeader: { flexDirection: 'row', borderRadius: BorderRadius.sm, overflow: 'hidden' },
  th: { padding: 8, fontWeight: '700', fontSize: 10, color: Colors.white, textAlign: 'center', borderRightWidth: 1, borderRightColor: '#2c5a7e' },
  dataRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#cbd5e1' },
  cell: { padding: 6, fontSize: 11, color: '#333', backgroundColor: 'transparent', borderRightWidth: 1, borderRightColor: '#cbd5e1' },
  colWid: { width: 80, textAlign: 'center' },
  colName: { width: 140 },
  colIc: { width: 110 },
  colQual: { width: 220 },
  colExp: { width: 90, textAlign: 'center' },
  delCell: { width: 24, justifyContent: 'center', alignItems: 'center' },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#153E7E', borderRadius: BorderRadius.sm, padding: 8, gap: 6, marginTop: 6 },
  addBtnText: { fontSize: 12, fontWeight: '600', color: Colors.white },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  photoCard: { flex: 1, minWidth: 160, backgroundColor: '#fafcff', borderWidth: 1, borderColor: '#dce5f0', borderRadius: BorderRadius.lg, padding: Spacing.sm, alignItems: 'center' },
  photoStage: { fontSize: 11, fontWeight: '700', color: '#0a4b6e', backgroundColor: '#eef3fc', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 50, overflow: 'hidden', marginBottom: 6 },
  photoPlaceholder: { width: '100%', backgroundColor: '#f1f5f9', borderWidth: 2, borderColor: '#8ba0bc', borderStyle: 'dashed', borderRadius: BorderRadius.lg, paddingVertical: 30, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  photoIcon: { fontSize: 32, opacity: 0.6, marginBottom: 4 },
  photoPlaceholderText: { fontSize: 9, color: '#2c5a7a' },
  photoCaption: { width: '100%', fontSize: 9, color: '#5e6f8d', textAlign: 'center', padding: 4, backgroundColor: 'transparent' },
  signOffNote: { fontSize: 10, color: Colors.textSecondary, marginBottom: Spacing.md, lineHeight: 16 },
  signRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginTop: 8 },
  signBlock: { flex: 1, borderTopWidth: 1, borderTopColor: '#1e2f3f', paddingTop: 8, alignItems: 'center' },
  signLabel: { fontSize: 11, fontWeight: '700', color: '#333', marginBottom: 4 },
  signName: { fontSize: 10, fontWeight: '600', color: '#002d54' },
  signRole: { fontSize: 9, color: Colors.textSecondary, marginBottom: 6 },
  signUnderline: { width: '100%', height: 1, backgroundColor: '#ccc', marginVertical: 4 },
  signInput: { width: '100%', fontSize: 10, color: '#333', textAlign: 'center', padding: 4, backgroundColor: 'transparent' },
  footer: { borderTopWidth: 1, borderTopColor: '#ddd', paddingTop: Spacing.sm, marginTop: Spacing.md },
  footerText: { fontSize: 8, color: '#6c757d', textAlign: 'center' },
  buttonRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  printButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#5a626e', borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  btnText: { ...Typography.button, color: Colors.white },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: Spacing.sm },
  optionChip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: '#cbd5e1' },
  optionChipActive: { backgroundColor: '#153E7E', borderColor: '#153E7E' },
  optionChipText: { fontSize: 11, color: '#333' },
  optionChipTextActive: { color: Colors.white },
});
