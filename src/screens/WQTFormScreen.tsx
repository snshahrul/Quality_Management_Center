import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { wqtOperations } from '../database/operations';
import { printWqt } from '../utils/printUtils';

type Nav = any;
type Route = RouteProp<RootStackParamList, 'WQT'>;

export default function WQTFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { wqtId } = route.params || {};

  const [existingId, setExistingId] = useState<string | null>(null);

  // Welder Information
  const [companyName, setCompanyName] = useState('');
  const [welderName, setWelderName] = useState('');
  const [welderId, setWelderId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Test Details
  const [weldingProcess, setWeldingProcess] = useState('SMAW');
  const [position, setPosition] = useState('6G');
  const [pipeDiameter, setPipeDiameter] = useState('');
  const [wallThickness, setWallThickness] = useState('');
  const [material, setMaterial] = useState('');
  const [fillerMetal, setFillerMetal] = useState('');

  // Test Results
  const [visualInspection, setVisualInspection] = useState('Pass');
  const [bendTest, setBendTest] = useState('Pass');
  const [radiography, setRadiography] = useState('N/A');
  const [testResult, setTestResult] = useState('Pass');

  // Additional
  const [notes, setNotes] = useState('');

  // Approval
  const [testConductedBy, setTestConductedBy] = useState('');
  const [witnessedBy, setWitnessedBy] = useState('');
  const [approvalDate, setApprovalDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    const loadWqt = async (id: string) => {
      const db = await (await import('../database')).getDatabase();
      const form = await db.getFirstAsync<any>('SELECT * FROM welder_qualification_tests WHERE id = ?', [id]);
      if (!form) return;
      setExistingId(form.id);
      setCompanyName(form.companyName || '');
      setWelderName(form.welderName || '');
      setWelderId(form.welderId || '');
      setDate(form.date || '');
      setWeldingProcess(form.weldingProcess || 'SMAW');
      setPosition(form.position || '6G');
      setPipeDiameter(form.pipeDiameter || '');
      setWallThickness(form.wallThickness || '');
      setMaterial(form.material || '');
      setFillerMetal(form.fillerMetal || '');
      setVisualInspection(form.visualInspection || 'Pass');
      setBendTest(form.bendTest || 'Pass');
      setRadiography(form.radiography || 'N/A');
      setTestResult(form.testResult || 'Pass');
      setNotes(form.notes || '');
      setTestConductedBy(form.testConductedBy || '');
      setWitnessedBy(form.witnessedBy || '');
      setApprovalDate(form.approvalDate || '');
    };

    if (wqtId) {
      loadWqt(wqtId);
    }
  }, [wqtId]);

  const collectData = () => ({
    companyName, welderName, welderId, date,
    weldingProcess, position, pipeDiameter, wallThickness, material, fillerMetal,
    visualInspection, bendTest, radiography, testResult, notes,
    testConductedBy, witnessedBy, approvalDate,
  });

  const handleSave = async () => {
    const data = collectData();
    if (existingId) {
      await wqtOperations.update(existingId, data);
    } else {
      await wqtOperations.create(data);
    }
    navigation.goBack();
  };

  const handlePrint = () => {
    printWqt({
      companyName, welderName, welderId, date,
      weldingProcess, position, pipeDiameter, wallThickness, material, fillerMetal,
      visualInspection, bendTest, radiography, testResult, notes,
      testConductedBy, witnessedBy, approvalDate,
    });
  };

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
          <Text style={styles.headerTitle}>WELDER QUALIFICATION TEST</Text>
          <Text style={styles.headerSub}>WQT Form — ASME Section IX</Text>
        </View>

        {/* 1. Welder Information */}
        {renderSection('WELDER INFORMATION', <>
          {renderTableRow2('Company Name', companyName, setCompanyName, 'Enter company name', 'Welder Name', welderName, setWelderName, 'Enter welder full name')}
          {renderTableRow2('Welder ID / Stamp', welderId, setWelderId, 'Enter welder ID number', 'Test Date', date, setDate, 'MM/DD/YYYY')}
        </>)}

        {/* 2. Test Details */}
        {renderSection('TEST DETAILS', <>
          {renderTableRow2('Welding Process', weldingProcess, setWeldingProcess, 'SMAW, GTAW, etc.', 'Position Qualified', position, setPosition, '1G, 2G, 5G, 6G, etc.')}
          {renderTableRow2('Pipe Diameter', pipeDiameter, setPipeDiameter, 'e.g., 6 inch / 168mm', 'Wall Thickness', wallThickness, setWallThickness, 'e.g., Schedule 80 / 10.97mm')}
          {renderTableRow2('Material Grade', material, setMaterial, 'e.g., API 5L X52', 'Filler Metal', fillerMetal, setFillerMetal, 'e.g., E6010 + E7018')}
        </>)}

        {/* 3. Test Results */}
        {renderSection('TEST RESULTS', <>
          {renderCheckGroup('Visual Inspection', ['Pass', 'Fail'], visualInspection, setVisualInspection)}
          {renderCheckGroup('Bend Test', ['Pass', 'Fail'], bendTest, setBendTest)}
          {renderCheckGroup('Radiography', ['Pass', 'Fail', 'N/A'], radiography, setRadiography)}
          {renderCheckGroup('Overall Result', ['Pass', 'Fail'], testResult, setTestResult)}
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
          {renderTableRow2('Test Conducted By', testConductedBy, setTestConductedBy, 'Name', 'Witnessed By', witnessedBy, setWitnessedBy, 'Name')}
          {renderTableCell('Approval Date', approvalDate, setApprovalDate, { placeholder: 'MM/DD/YYYY' })}
        </>)}

        {/* Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.printButton} onPress={handlePrint}>
            <Ionicons name="print" size={20} color={Colors.white} />
            <Text style={styles.saveButtonText}>Print to PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Ionicons name="save" size={20} color={Colors.white} />
            <Text style={styles.saveButtonText}>{existingId ? 'Update WQT' : 'Save WQT'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: 60 },
  header: { backgroundColor: '#16c79a', borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.md, alignItems: 'center' },
  headerTitle: { ...Typography.h3, color: Colors.white, textAlign: 'center', fontWeight: 'bold' },
  headerSub: { ...Typography.caption, color: Colors.white, textAlign: 'center', marginTop: Spacing.xs, opacity: 0.8 },

  section: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, marginBottom: Spacing.sm, elevation: 1, overflow: 'hidden' },
  sectionHeader: { backgroundColor: '#16c79a15', borderBottomWidth: 1, borderBottomColor: Colors.border, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md },
  sectionTitle: { ...Typography.h4, color: '#16c79a', fontWeight: '700', fontSize: 13 },
  sectionBody: { padding: Spacing.sm },

  tableRow: { flexDirection: 'row', marginBottom: 2 },
  tableCell: { flex: 1, borderWidth: 0.5, borderColor: Colors.border, padding: 4 },
  tableCellWide: { flex: 1, borderWidth: 0.5, borderColor: Colors.border, padding: 4 },
  tableLabel: { fontSize: 9, fontWeight: '600', color: Colors.textSecondary, marginBottom: 2, textTransform: 'uppercase' },
  tableInput: { borderWidth: 1, borderColor: Colors.border, borderRadius: 3, padding: 4, fontSize: 12, backgroundColor: Colors.inputBg, color: Colors.text },
  textArea: { height: 70, textAlignVertical: 'top' },

  checkRow: { flexDirection: 'row', gap: Spacing.xs },
  checkBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.inputBg },
  checkBtnActive: { borderColor: '#16c79a', backgroundColor: '#16c79a20' },
  checkBtnText: { fontSize: 10, color: Colors.text, fontWeight: '600' },
  checkBtnTextActive: { color: '#16c79a' },

  buttonRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  printButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.secondary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#16c79a', borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButtonText: { ...Typography.button, color: Colors.white },
});
