import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { pqrOperations, weldingJointDesignOperations } from '../database/operations';
import { printPqr } from '../utils/printUtils';

type Nav = any;
type Route = RouteProp<RootStackParamList, 'PQR'>;

export default function PQRFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { pqrId } = route.params || {};

  const [existingId, setExistingId] = useState<string | null>(null);
  const [jointDesigns, setJointDesigns] = useState<any[]>([]);
  const [selectedJointDesignId, setSelectedJointDesignId] = useState<string | null>(null);

  // General Information
  const [companyName, setCompanyName] = useState('');
  const [pqrNumber, setPqrNumber] = useState('');
  const [wpsNumber, setWpsNumber] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [weldingProcess, setWeldingProcess] = useState('SMAW');

  // Base Metals & Filler
  const [baseMetal1, setBaseMetal1] = useState('');
  const [baseMetal2, setBaseMetal2] = useState('');
  const [thickness, setThickness] = useState('');
  const [fillerMetal, setFillerMetal] = useState('');

  // Test Results
  const [tensileStrength, setTensileStrength] = useState('');
  const [bendTest, setBendTest] = useState('');
  const [impactTest, setImpactTest] = useState('');
  const [hardnessTest, setHardnessTest] = useState('');
  const [ndtMethod, setNdtMethod] = useState('');
  const [result, setResult] = useState('Pass');

  // Additional
  const [notes, setNotes] = useState('');

  // Approval
  const [preparedByName, setPreparedByName] = useState('');
  const [preparedByTitle, setPreparedByTitle] = useState('');
  const [preparedByDate, setPreparedByDate] = useState(new Date().toISOString().split('T')[0]);
  const [checkedByName, setCheckedByName] = useState('');
  const [checkedByTitle, setCheckedByTitle] = useState('');
  const [checkedByDate, setCheckedByDate] = useState('');
  const [approvedByName, setApprovedByName] = useState('');
  const [approvedByTitle, setApprovedByTitle] = useState('');
  const [approvedByDate, setApprovedByDate] = useState('');

  useEffect(() => {
    weldingJointDesignOperations.getAll().then(setJointDesigns);
    const loadPqr = async (id: string) => {
      const db = await (await import('../database')).getDatabase();
      const form = await db.getFirstAsync<any>('SELECT * FROM procedure_qualification_records WHERE id = ?', [id]);
      if (!form) return;
      setExistingId(form.id);
      setCompanyName(form.companyName || '');
      setPqrNumber(form.pqrNumber || '');
      setWpsNumber(form.wpsNumber || '');
      setDate(form.date || '');
      setWeldingProcess(form.weldingProcess || 'SMAW');
      setBaseMetal1(form.baseMetal1 || '');
      setBaseMetal2(form.baseMetal2 || '');
      setThickness(form.thickness || '');
      setFillerMetal(form.fillerMetal || '');
      setTensileStrength(form.tensileStrength || '');
      setBendTest(form.bendTest || '');
      setImpactTest(form.impactTest || '');
      setHardnessTest(form.hardnessTest || '');
      setNdtMethod(form.ndtMethod || '');
      setResult(form.result || 'Pass');
      setNotes(form.notes || '');
      setPreparedByName(form.preparedByName || '');
      setPreparedByTitle(form.preparedByTitle || '');
      setPreparedByDate(form.preparedByDate || '');
      setCheckedByName(form.checkedByName || '');
      setCheckedByTitle(form.checkedByTitle || '');
      setCheckedByDate(form.checkedByDate || '');
      setApprovedByName(form.approvedByName || '');
      setApprovedByTitle(form.approvedByTitle || '');
      setApprovedByDate(form.approvedByDate || '');
    };

    if (pqrId) {
      loadPqr(pqrId);
    }
  }, [pqrId]);

  const collectData = () => ({
    companyName, pqrNumber, wpsNumber, date, weldingProcess,
    baseMetal1, baseMetal2, thickness, fillerMetal,
    tensileStrength, bendTest, impactTest, hardnessTest, ndtMethod, result, notes,
    preparedByName, preparedByTitle, preparedByDate,
    checkedByName, checkedByTitle, checkedByDate,
    approvedByName, approvedByTitle, approvedByDate,
  });

  const handleSave = async () => {
    const data = collectData();
    if (existingId) {
      await pqrOperations.update(existingId, data);
    } else {
      await pqrOperations.create(data);
    }
    navigation.goBack();
  };

  const handlePrint = () => {
    printPqr({
      companyName, pqrNumber, wpsNumber, date, weldingProcess,
      baseMetal1, baseMetal2, thickness, fillerMetal,
      tensileStrength, bendTest, impactTest, hardnessTest, ndtMethod, result, notes,
      preparedByName, preparedByTitle, preparedByDate,
      checkedByName, checkedByTitle, checkedByDate,
      approvedByName, approvedByTitle, approvedByDate,
    });
  };

  // Table-style input for 2-column layout
  const renderTableCell = (label: string, value: string, onChange: (v: string) => void, opts?: { placeholder?: string; numeric?: boolean }) => (
    <View style={styles.tableCell}>
      <Text style={styles.tableLabel}>{label}</Text>
      <TextInput
        style={styles.tableInput}
        value={value}
        onChangeText={onChange}
        placeholder={opts?.placeholder || ''}
        placeholderTextColor={Colors.textLight}
        keyboardType={opts?.numeric ? 'numeric' : 'default'}
      />
    </View>
  );

  // Table row with 2 label-value pairs
  const renderTableRow2 = (
    l1: string, v1: string, onChange1: (v: string) => void, p1: string,
    l2: string, v2: string, onChange2: (v: string) => void, p2: string
  ) => (
    <View style={styles.tableRow}>
      {renderTableCell(l1, v1, onChange1, { placeholder: p1 })}
      {renderTableCell(l2, v2, onChange2, { placeholder: p2 })}
    </View>
  );

  const renderCheckGroup = (label: string, options: string[], value: string, onChange: (v: string) => void) => (
    <View style={styles.tableRow}>
      <View style={styles.tableCellWide}>
        <Text style={styles.tableLabel}>{label}</Text>
        <View style={styles.checkRow}>
          {options.map(o => (
            <TouchableOpacity key={o} style={[styles.checkBtn, value === o && styles.checkBtnActive]} onPress={() => onChange(o)}>
              <Text style={[styles.checkBtnText, value === o && styles.checkBtnTextActive]}>{o}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderSection = (title: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>PROCEDURE QUALIFICATION RECORD</Text>
          <Text style={styles.headerSub}>PQR Form — ASME Section IX</Text>
        </View>

        {/* 1. General Information */}
        {renderSection('GENERAL INFORMATION', <>
          {renderTableRow2('Company Name', companyName, setCompanyName, 'Enter company name', 'PQR Number', pqrNumber, setPqrNumber, 'e.g., PQR-001')}
          {renderTableRow2('Supporting WPS No.', wpsNumber, setWpsNumber, 'e.g., WPS-001', 'Date', date, setDate, 'MM/DD/YYYY')}
          {renderTableCell('Welding Process', weldingProcess, setWeldingProcess, { placeholder: 'SMAW, GTAW, etc.' })}
        </>)}

        {/* 2. Base Metals & Filler */}
        {renderSection('BASE METALS & FILLER', <>
          {renderTableRow2('Base Metal 1', baseMetal1, setBaseMetal1, 'e.g., SA-516 Gr 70', 'Base Metal 2', baseMetal2, setBaseMetal2, 'e.g., SA-516 Gr 70')}
          {renderTableRow2('Thickness Range', thickness, setThickness, 'e.g., 6mm - 25mm', 'Filler Metal Used', fillerMetal, setFillerMetal, 'e.g., E7018')}
        </>)}

        {/* 3. Joint Design */}
        {renderSection('JOINT DESIGN', <>
          <View style={styles.jointDesignSection}>
            <Text style={styles.jointDesignLabel}>Select Joint Design from Library</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.jointDesignSelector}>
              {jointDesigns.map(design => (
                <TouchableOpacity
                  key={design.id}
                  style={[styles.jointDesignChip, selectedJointDesignId === design.id && styles.jointDesignChipActive]}
                  onPress={() => {
                    setSelectedJointDesignId(design.id);
                  }}
                >
                  <Text style={[styles.jointDesignChipText, selectedJointDesignId === design.id && styles.jointDesignChipTextActive]}>
                    {design.jointName}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </>)}

        {/* 4. Test Results */}
        {renderSection('TEST RESULTS', <>
          {renderTableRow2('Tensile Strength (MPa)', tensileStrength, setTensileStrength, 'e.g., 520 MPa', 'Bend Test', bendTest, setBendTest, 'e.g., Face/Root bend')}
          {renderTableRow2('Impact Test', impactTest, setImpactTest, 'e.g., 27J at -29°C', 'Hardness Test', hardnessTest, setHardnessTest, 'e.g., HV10 values')}
          {renderTableCell('NDT Method', ndtMethod, setNdtMethod, { placeholder: 'RT, UT, MT, PT' })}
          {renderCheckGroup('Overall Result', ['Pass', 'Fail'], result, setResult)}
        </>)}

        {/* 4. Additional Information */}
        {renderSection('ADDITIONAL INFORMATION', <>
          <View style={styles.tableRow}>
            <View style={styles.tableCellWide}>
              <Text style={styles.tableLabel}>NOTES / REMARKS</Text>
              <TextInput
                style={[styles.tableInput, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Additional notes"
                placeholderTextColor={Colors.textLight}
                multiline
                numberOfLines={3}
              />
            </View>
          </View>
        </>)}

        {/* 5. Approval */}
        {renderSection('APPROVAL', <>
          <View style={styles.approvalRow}>
            <View style={styles.approvalCol}>
              <Text style={styles.approvalTitle}>PREPARED BY</Text>
              {renderTableCell('Name', preparedByName, setPreparedByName)}
              {renderTableCell('Title', preparedByTitle, setPreparedByTitle)}
              {renderTableCell('Date', preparedByDate, setPreparedByDate, { placeholder: 'MM/DD/YYYY' })}
            </View>
            <View style={styles.approvalCol}>
              <Text style={styles.approvalTitle}>CHECKED BY</Text>
              {renderTableCell('Name', checkedByName, setCheckedByName)}
              {renderTableCell('Title', checkedByTitle, setCheckedByTitle)}
              {renderTableCell('Date', checkedByDate, setCheckedByDate, { placeholder: 'MM/DD/YYYY' })}
            </View>
            <View style={styles.approvalCol}>
              <Text style={styles.approvalTitle}>APPROVED BY</Text>
              {renderTableCell('Name', approvedByName, setApprovedByName)}
              {renderTableCell('Title', approvedByTitle, setApprovedByTitle)}
              {renderTableCell('Date', approvedByDate, setApprovedByDate, { placeholder: 'MM/DD/YYYY' })}
            </View>
          </View>
        </>)}

        {/* Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.printButton} onPress={handlePrint}>
            <Ionicons name="print" size={20} color={Colors.white} />
            <Text style={styles.saveButtonText}>Print to PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Ionicons name="save" size={20} color={Colors.white} />
            <Text style={styles.saveButtonText}>{existingId ? 'Update PQR' : 'Save PQR'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: 60 },
  header: { backgroundColor: Colors.primaryDark, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.md, alignItems: 'center' },
  headerTitle: { ...Typography.h3, color: Colors.white, textAlign: 'center', fontWeight: 'bold' },
  headerSub: { ...Typography.caption, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.xs },

  // Section styles
  section: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, marginBottom: Spacing.sm, elevation: 1, overflow: 'hidden' },
  sectionHeader: { backgroundColor: Colors.primary + '15', borderBottomWidth: 1, borderBottomColor: Colors.border, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md },
  sectionTitle: { ...Typography.h4, color: Colors.primary, fontWeight: '700', fontSize: 13 },
  sectionBody: { padding: Spacing.sm },

  // Table styles
  tableRow: { flexDirection: 'row', marginBottom: 2 },
  tableCell: { flex: 1, borderWidth: 0.5, borderColor: Colors.border, padding: 4 },
  tableCellWide: { flex: 1, borderWidth: 0.5, borderColor: Colors.border, padding: 4 },
  tableLabel: { fontSize: 9, fontWeight: '600', color: Colors.textSecondary, marginBottom: 2, textTransform: 'uppercase' },
  tableInput: { borderWidth: 1, borderColor: Colors.border, borderRadius: 3, padding: 4, fontSize: 12, backgroundColor: Colors.inputBg, color: Colors.text },
  textArea: { height: 70, textAlignVertical: 'top' },

  // Check row
  checkRow: { flexDirection: 'row', gap: Spacing.xs },
  checkBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.inputBg },
  checkBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '20' },
  checkBtnText: { fontSize: 10, color: Colors.text, fontWeight: '600' },
  checkBtnTextActive: { color: Colors.primary },

  // Approval
  approvalRow: { flexDirection: 'row', gap: Spacing.sm },
  approvalCol: { flex: 1 },
  approvalTitle: { ...Typography.caption, fontWeight: 'bold', color: Colors.primary, marginBottom: Spacing.xs, textAlign: 'center' },

  // Buttons
  buttonRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  printButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.secondary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButtonText: { ...Typography.button, color: Colors.white },
  jointDesignSection: { marginBottom: Spacing.sm },
  jointDesignLabel: { fontSize: 10, fontWeight: '600', color: Colors.textSecondary, marginBottom: Spacing.xs },
  jointDesignSelector: { maxHeight: 40, marginBottom: Spacing.sm },
  jointDesignChip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
    backgroundColor: Colors.inputBg, borderRadius: BorderRadius.sm,
    borderWidth: 1, borderColor: Colors.border, marginRight: Spacing.sm,
  },
  jointDesignChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  jointDesignChipText: { fontSize: 10, color: Colors.text },
  jointDesignChipTextActive: { color: Colors.white },
});
