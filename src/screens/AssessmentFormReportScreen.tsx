import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { assessmentFormOperations, workOrderOperations, equipmentOperations } from '../database/operations';
import { AssessmentForm, WorkOrder, Equipment } from '../types';
import { printForm } from '../utils/printUtils';

type Route = RouteProp<RootStackParamList, 'AssessmentFormReport'>;

export default function AssessmentFormReportScreen() {
  const route = useRoute<Route>();
  const { workOrderId } = route.params || {} as { workOrderId: string };
  const navigation = useNavigation();

  const [form, setForm] = useState<AssessmentForm | null>(null);
  const [workOrder, setWorkOrder] = useState<WorkOrder | null>(null);
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      assessmentFormOperations.getByWorkOrderId(workOrderId),
      workOrderOperations.getById(workOrderId),
    ]).then(([f, wo]) => {
      setForm(f);
      setWorkOrder(wo);
      if (wo) {
        equipmentOperations.getById(wo.equipmentId).then(setEquipment);
      }
      setLoading(false);
    });
  }, [workOrderId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="hourglass" size={32} color={Colors.textLight} />
      </View>
    );
  }

  const renderField = (label: string, value?: string | number | null, emptyText = '—') => (
    <View style={styles.fieldRow}>
      <Text style={styles.fieldLabel}>{label}:</Text>
      <Text style={styles.fieldValue}>{value || emptyText}</Text>
    </View>
  );

  const statusColor = (s?: string) => {
    if (s === 'compliant') return Colors.success;
    if (s === 'non_compliant') return Colors.error;
    return Colors.warning;
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Report Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>PRESSURE VESSELS REPORT OF INSPECTION</Text>
        <Text style={styles.headerSub}>Standard Form for Jurisdictions Operating Under the ASME Code & Equivalent</Text>
      </View>

      {/* Section 1 */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>1.</Text>
        <View style={styles.sectionContent}>
          {renderField('DATE INSPECTED', form?.assessmentDate)}
          {renderField('CERTIFICATE EXPIRATION DATE', '')}
          {renderField('REG. NUMBER', equipment?.registrationNumber)}
          {renderField('Serial NUMBER', equipment?.serialNumber)}
          <View style={styles.inlineRow}>
            <Text style={styles.fieldLabel}>FIRST INSPECTION:</Text>
            <Text style={[styles.checkBox, !form?.id && styles.checkBoxActive]}>YES</Text>
            <Text style={[styles.checkBox, form?.id && styles.checkBoxActive]}>NO</Text>
          </View>
        </View>
      </View>

      {/* Section 2 */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>2.</Text>
        <View style={styles.sectionContent}>
          {renderField('EQUIPMENT LOCATION NAME', equipment?.location)}
          {renderField('NATURE OF BUSINESS', '')}
          <View style={styles.inlineRow}>
            <Text style={styles.fieldLabel}>KIND OF INSPECTION:</Text>
            <Text style={[styles.checkBox]}>INTERNAL</Text>
            <Text style={[styles.checkBox, true && styles.checkBoxActive]}>EXTERNAL</Text>
          </View>
          <View style={styles.inlineRow}>
            <Text style={styles.fieldLabel}>CERTIFICATE RENEWAL:</Text>
            <Text style={[styles.checkBox]}>YES</Text>
            <Text style={[styles.checkBox, true && styles.checkBoxActive]}>NO</Text>
          </View>
        </View>
      </View>

      {/* Section 3 */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>3.</Text>
        <View style={styles.sectionContent}>
          {renderField('EQUIPMENT LOCATION ADDRESS', equipment?.location)}
        </View>
      </View>

      {/* Section 4 */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>4.</Text>
        <View style={styles.sectionContent}>
          {renderField('CERTIFICATE BUSINESS NAME', '')}
          {renderField('CERTIFICATE CONTACT (NAME)', '')}
          {renderField('(Email)', '')}
        </View>
      </View>

      {/* Section 5 */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>5.</Text>
        <View style={styles.sectionContent}>
          {renderField('CERTIFICATE MAILING ADDRESS', '')}
        </View>
      </View>

      {/* Section 6 */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>6.</Text>
        <View style={styles.sectionContent}>
          {renderField('INVOICE BUSINESS (Name)', '')}
          {renderField('CERTIFICATE INVOICE CONTACT (Name)', '')}
          {renderField('(Email)', '')}
        </View>
      </View>

      {/* Section 7 */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>7.</Text>
        <View style={styles.sectionContent}>
          {renderField('INVOICE ADDRESS', '')}
        </View>
      </View>

      {/* Section 8 */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>8.</Text>
        <View style={styles.sectionContent}>
          <View style={styles.inlineRow}>
            <Text style={styles.fieldLabel}>TYPE:</Text>
            <Text style={[styles.checkBox]}>AIR TANK</Text>
            <Text style={[styles.checkBox]}>WATER TANK</Text>
            <Text style={[styles.checkBox, true && styles.checkBoxActive]}>PRESSURE VESSEL</Text>
          </View>
          {renderField('ASME/OTHER CODE', equipment?.designCode)}
          {renderField('MANUFACTURER', equipment?.manufacturer)}
          {renderField('YEAR BUILT', equipment?.yearOfManufacture)}
          <View style={styles.inlineRow}>
            <Text style={styles.fieldLabel}>MANHOLE / HANDHOLE / NEITHER:</Text>
            <Text style={[styles.checkBox, true && styles.checkBoxActive]}>NEITHER</Text>
          </View>
          {renderField('CERTIFICATE DURATION (MONTHS)', '')}
        </View>
      </View>

      {/* Section 9 */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>9.</Text>
        <View style={styles.sectionContent}>
          <View style={styles.inlineRow}>
            <Text style={styles.fieldLabel}>USE:</Text>
            <Text style={[styles.checkBox]}>STORAGE</Text>
            <Text style={[styles.checkBox, true && styles.checkBoxActive]}>PROCESS</Text>
            <Text style={[styles.checkBox]}>HEAT EXCHANGE</Text>
            <Text style={[styles.checkBox]}>OTHER</Text>
          </View>
          <View style={styles.inlineRow}>
            <Text style={styles.fieldLabel}>ORIENTATION:</Text>
            <Text style={[styles.checkBox]}>HORIZONTAL</Text>
            <Text style={[styles.checkBox, true && styles.checkBoxActive]}>VERTICAL</Text>
          </View>
          {renderField('LENGTH', equipment?.size)}
          {renderField('DIAMETER', '')}
        </View>
      </View>

      {/* Section 10 */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>10.</Text>
        <View style={styles.sectionContent}>
          {renderField('STAMPED MAWP', equipment?.designPressure ? `${equipment.designPressure} psi` : '')}
          {renderField('MINIMUM PRD REQUIRED CAPACITY', '')}
          {renderField('NUMBER OF PRDs', '')}
          {renderField('TOTAL CAPACITY', '')}
          {renderField('SET PRESSURE', equipment?.workingPressure ? `${equipment.workingPressure} psi` : '')}
          {renderField('OVERPRESSURE PROTECTION BY SYSTEM DESIGN', '')}
          {renderField('SIZE (ft3 or Gallons)', equipment?.capacity)}
        </View>
      </View>

      {/* Section 11 */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>11.</Text>
        <View style={styles.sectionContent}>
          <Text style={styles.fieldLabel}>ARE THERE ANY KNOWN OUTSTANDING (OPEN) VIOLATIONS FOR THIS EQUIPMENT?</Text>
          <View style={styles.inlineRow}>
            <Text style={[styles.checkBox, form?.complianceStatus === 'compliant' && styles.checkBoxActive]}>YES</Text>
            <Text style={[styles.checkBox, form?.complianceStatus !== 'compliant' && styles.checkBoxActive]}>NO</Text>
          </View>
          {renderField('PRESSURE TEST', form?.pressureTest === 'YES' ? `${form.pressureTestPSI || ''} psi on ${form.pressureTestDate || ''}` : form?.pressureTest || '')}
        </View>
      </View>

      {/* Defect Photos */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber} />
        <View style={styles.sectionContent}>
          <Text style={styles.fieldLabel}>DEFECT PHOTOS</Text>
          <View style={styles.photoRow}>
            <View style={styles.photoPlaceholder}>
              <Ionicons name="camera" size={32} color={Colors.textLight} />
              <Text style={styles.photoLabel}>Photo 1</Text>
            </View>
            <View style={styles.photoPlaceholder}>
              <Ionicons name="camera" size={32} color={Colors.textLight} />
              <Text style={styles.photoLabel}>Photo 2</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Section 12 — Inspector's Comments */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>12.</Text>
        <View style={styles.sectionContent}>
          <Text style={styles.fieldLabel}>INSPECTOR'S COMMENTS:</Text>
          <View style={styles.textBox}>
            <Text style={styles.fieldValue}>{form?.inspectorComments || '—'}</Text>
          </View>
        </View>
      </View>

      {/* Section 13 — Adverse Conditions */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>13.</Text>
        <View style={styles.sectionContent}>
          <Text style={styles.fieldLabel}>ADVERSE CONDITIONS FOUND:</Text>
          <View style={styles.textBox}>
            <Text style={styles.fieldValue}>{form?.adverseConditionsFound || '—'}</Text>
          </View>
        </View>
      </View>

      {/* Section 14 — Requirements */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>14.</Text>
        <View style={styles.sectionContent}>
          <Text style={styles.fieldLabel}>REQUIREMENTS:</Text>
          <View style={styles.textBox}>
            <Text style={styles.fieldValue}>{form?.requirements || '—'}</Text>
          </View>
        </View>
      </View>

      {/* Section 15 */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>15.</Text>
        <View style={styles.sectionContent}>
          <Text style={styles.fieldLabel}>PERSON TO WHOM REQUIREMENTS WERE EXPLAINED:</Text>
          {renderField('(Name)', form?.personExplainedName)}
          {renderField('(Title)', '')}
          {renderField('(Email)', '')}
          {renderField('(Phone Number)', '')}
        </View>
      </View>

      {/* Section 16 — Certification */}
      <View style={styles.section}>
        <Text style={styles.sectionNumber}>16.</Text>
        <View style={styles.sectionContent}>
          <Text style={styles.certText}>I HEREBY CERTIFY THIS IS A TRUE REPORT OF MY INSPECTION:</Text>
          <View style={styles.signatureArea}>
            {renderField('NB COMMISSION NUMBER', '')}
            {renderField('EMPLOYED BY', '')}
            {renderField('IDENTIFICATION NUMBER', '')}
            {renderField('SIGNATURE OF INSPECTOR', form?.personExplainedName)}
            {renderField('DATE', form?.assessmentDate)}
          </View>
        </View>
      </View>

      {/* Compliance Badge */}
      {form?.complianceStatus && (
        <View style={[styles.complianceBadge, { backgroundColor: statusColor(form.complianceStatus) + '20', borderColor: statusColor(form.complianceStatus) }]}>
          <Ionicons name={form.complianceStatus === 'compliant' ? 'checkmark-circle' : form.complianceStatus === 'non_compliant' ? 'close-circle' : 'alert-circle'} size={20} color={statusColor(form.complianceStatus)} />
          <Text style={[styles.complianceText, { color: statusColor(form.complianceStatus) }]}>
            {form.complianceStatus.replace('_', ' ').toUpperCase()}
          </Text>
        </View>
      )}

      {/* Additional Notes */}
      {form?.notes ? (
        <View style={styles.section}>
          <Text style={styles.notesTitle}>ADDITIONAL NOTES</Text>
          <View style={styles.textBox}>
            <Text style={styles.fieldValue}>{form.notes}</Text>
          </View>
        </View>
      ) : null}

      {/* Print Button */}
      <TouchableOpacity style={styles.printButton} onPress={() => {
        printForm('Pressure Vessel — Report of Inspection', [
          { title: '1. Inspection Info', fields: [
            { label: 'Date Inspected', value: form?.assessmentDate || '' },
            { label: 'Certificate Expiration Date', value: form?.certificateExpirationDate || '' },
            { label: 'Reg. Number', value: equipment?.registrationNumber || '' },
            { label: 'Serial Number', value: equipment?.serialNumber || '' },
            { label: 'First Inspection', value: form?.firstInspection || '' },
          ]},
          { title: '2. Location & Business', fields: [
            { label: 'Equipment Location Name', value: form?.equipmentLocationName || '' },
            { label: 'Nature of Business', value: form?.natureOfBusiness || '' },
            { label: 'Kind of Inspection', value: form?.kindOfInspection || '' },
            { label: 'Certificate Renewal', value: form?.certificateRenewal || '' },
          ]},
          { title: '3-7. Addresses', fields: [
            { label: 'Equipment Location Address', value: form?.equipmentLocationAddress || '' },
            { label: 'Certificate Business Name', value: form?.certificateBusinessName || '' },
            { label: 'Certificate Contact', value: form?.certificateContactName || '' },
            { label: 'Certificate Mailing Address', value: form?.certificateMailingAddress || '' },
            { label: 'Invoice Business', value: form?.invoiceBusinessName || '' },
            { label: 'Invoice Contact', value: form?.invoiceContactName || '' },
            { label: 'Invoice Address', value: form?.invoiceAddress || '' },
          ]},
          { title: '8. Equipment Details', fields: [
            { label: 'Type', value: form?.equipmentType || equipment?.type === 'pressure_vessel' ? 'Pressure Vessel' : 'Boiler' },
            { label: 'Other Type', value: form?.equipmentTypeOther || '' },
            { label: 'Design Code', value: equipment?.designCode || '' },
            { label: 'Manufacturer', value: equipment?.manufacturer || '' },
            { label: 'Year Built', value: String(equipment?.yearOfManufacture || '') },
            { label: 'Certificate Duration (Months)', value: form?.certificateDuration || '' },
          ]},
          { title: '9. Usage & Dimensions', fields: [
            { label: 'Use', value: form?.equipmentUse || '' },
            { label: 'Orientation', value: form?.orientation || '' },
            { label: 'Length', value: form?.length || '' },
            { label: 'Diameter', value: form?.diameter || '' },
          ]},
          { title: '10. Pressure Relief', fields: [
            { label: 'Stamped MAWP', value: form?.stampedMAWP || '' },
            { label: 'Min PRD Required Capacity', value: form?.minPRDRequiredCapacity || '' },
            { label: 'Number of PRDs', value: form?.numberOfPRDs || '' },
            { label: 'Total Capacity', value: form?.totalPRDCapacity || '' },
            { label: 'Set Pressure 1', value: (form as any)?.setPressure1 || '' },
            { label: 'Capacity 1', value: (form as any)?.capacity1 || '' },
            { label: 'Overpressure Protection', value: form?.overpressureProtectionByDesign || '' },
            { label: 'Size (ft3 or Gallons)', value: form?.sizeFt3Gallons || '' },
          ]},
          { title: '11. Violations & Pressure Test', fields: [
            { label: 'Outstanding Violations', value: form?.outstandingViolations || '' },
            { label: 'Pressure Test', value: (form?.pressureTest === 'YES' ? `${form.pressureTestPSI || ''} psi on ${form.pressureTestDate || ''}` : form?.pressureTest) || '' },
          ]},
          { title: '12. Inspector\'s Comments', fields: [
            { label: 'Comments', value: form?.inspectorComments || '' },
          ]},
          { title: '13. Adverse Conditions Found', fields: [
            { label: 'Adverse Conditions', value: form?.adverseConditionsFound || '' },
          ]},
          { title: '14. Requirements', fields: [
            { label: 'Requirements', value: form?.requirements || '' },
          ]},
          { title: '15. Person to Whom Requirements Explained', fields: [
            { label: 'Name', value: form?.personExplainedName || form?.personExplainedName || '' },
            { label: 'Title', value: form?.personExplainedTitle || '' },
            { label: 'Email', value: form?.personExplainedEmail || '' },
            { label: 'Phone', value: form?.personExplainedPhone || '' },
          ]},
          { title: '16. Certification', fields: [
            { label: 'NB Commission Number', value: form?.nbCommissionNumber || '' },
            { label: 'Employed By', value: form?.employedBy || '' },
            { label: 'Identification Number', value: form?.identificationNumber || '' },
            { label: 'Inspector Signature', value: form?.inspectorSignature || form?.personExplainedName || '' },
            { label: 'Date', value: form?.inspectorDate || form?.assessmentDate || '' },
            { label: 'Compliance Status', value: (form as any)?.complianceStatus?.replace('_', ' ') || '' },
          ]},
        ]);
      }}>
        <Ionicons name="print" size={20} color={Colors.white} />
        <Text style={styles.printButtonText}>Print Report to PDF</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: 40 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  header: { backgroundColor: Colors.primaryDark, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, alignItems: 'center' },
  headerTitle: { ...Typography.h3, color: Colors.white, textAlign: 'center', fontWeight: 'bold' },
  headerSub: { ...Typography.caption, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.xs },
  section: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm, elevation: 1 },
  sectionNumber: { ...Typography.h3, color: Colors.primary, width: 28, fontWeight: 'bold' },
  sectionContent: { flex: 1 },
  fieldRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 2 },
  fieldLabel: { ...Typography.caption, fontWeight: 'bold', color: Colors.textSecondary, marginRight: Spacing.xs },
  fieldValue: { ...Typography.body, color: Colors.text, flex: 1 },
  inlineRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: Spacing.xs, marginBottom: 4 },
  checkBox: { ...Typography.caption, color: Colors.textLight, borderWidth: 1, borderColor: Colors.border, borderRadius: 2, paddingHorizontal: 6, paddingVertical: 1, fontSize: 9, fontWeight: 'bold' },
  checkBoxActive: { color: Colors.primary, borderColor: Colors.primary, backgroundColor: Colors.primary + '15' },
  textBox: { backgroundColor: Colors.inputBg, borderRadius: BorderRadius.sm, padding: Spacing.sm, marginTop: Spacing.xs, minHeight: 40 },
  photoRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
  photoPlaceholder: { flex: 1, height: 140, borderWidth: 2, borderColor: Colors.textLight, borderStyle: 'dashed', borderRadius: BorderRadius.md, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.surfaceElevated },
  photoLabel: { ...Typography.caption, color: Colors.textLight, marginTop: Spacing.xs },
  certText: { ...Typography.bodySmall, fontWeight: 'bold', marginBottom: Spacing.sm },
  signatureArea: { borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: Spacing.sm, marginTop: Spacing.sm },
  complianceBadge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, padding: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, marginBottom: Spacing.md },
  complianceText: { ...Typography.button, fontWeight: 'bold' },
  notesTitle: { ...Typography.h4, color: Colors.primary, marginBottom: Spacing.sm },
  printButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.secondary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm, marginTop: Spacing.md },
  printButtonText: { ...Typography.button, color: Colors.white },
});
