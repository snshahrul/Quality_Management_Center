import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Image, Alert } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { assessmentFormOperations, workOrderOperations, equipmentOperations, clientOperations } from '../database/operations';
import { Equipment, Client } from '../types';
import { printForm } from '../utils/printUtils';

type Nav = any;
type Route = RouteProp<RootStackParamList, 'AssessmentForm'>;

const OPTIONS = {
  yesNo: ['YES', 'NO'],
  inspectionKind: ['INTERNAL', 'EXTERNAL'],
  equipType: ['AIR TANK', 'WATER TANK', 'PRESSURE VESSEL', 'OTHER'],
  equipUse: ['STORAGE', 'PROCESS', 'HEAT EXCHANGE', 'OTHER'],
  orientation: ['HORIZONTAL', 'VERTICAL'],
  compliance: ['compliant', 'non_compliant', 'partial'] as const,
};

export default function AssessmentFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { workOrderId } = route.params;

  const [existingId, setExistingId] = useState<string | null>(null);
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientEquipment, setClientEquipment] = useState<Equipment[]>([]);
  const [selectedEquipId, setSelectedEquipId] = useState('');

  const [assessmentDate, setAssessmentDate] = useState(new Date().toISOString().split('T')[0]);
  const [certificateExpirationDate, setCertificateExpirationDate] = useState('');
  const [firstInspection, setFirstInspection] = useState('NO');
  const [equipmentLocationName, setEquipmentLocationName] = useState('');
  const [natureOfBusiness, setNatureOfBusiness] = useState('');
  const [kindOfInspection, setKindOfInspection] = useState('EXTERNAL');
  const [certificateRenewal, setCertificateRenewal] = useState('NO');
  const [equipmentLocationAddress, setEquipmentLocationAddress] = useState('');
  const [certificateBusinessName, setCertificateBusinessName] = useState('');
  const [certificateContactName, setCertificateContactName] = useState('');
  const [certificateContactEmail, setCertificateContactEmail] = useState('');
  const [certificateMailingAddress, setCertificateMailingAddress] = useState('');
  const [invoiceBusinessName, setInvoiceBusinessName] = useState('');
  const [invoiceContactName, setInvoiceContactName] = useState('');
  const [invoiceContactEmail, setInvoiceContactEmail] = useState('');
  const [invoiceAddress, setInvoiceAddress] = useState('');
  const [equipmentType, setEquipmentType] = useState('PRESSURE VESSEL');
  const [equipmentTypeOther, setEquipmentTypeOther] = useState('');
  const [certificateDuration, setCertificateDuration] = useState('');
  const [equipmentUse, setEquipmentUse] = useState('PROCESS');
  const [equipmentUseOther, setEquipmentUseOther] = useState('');
  const [orientation, setOrientation] = useState('VERTICAL');
  const [length, setLength] = useState('');
  const [diameter, setDiameter] = useState('');
  const [stampedMAWP, setStampedMAWP] = useState('');
  const [minPRDRequiredCapacity, setMinPRDRequiredCapacity] = useState('');
  const [numberOfPRDs, setNumberOfPRDs] = useState('');
  const [totalPRDCapacity, setTotalPRDCapacity] = useState('');
  const [setPressure1, setSetPressure1] = useState('');
  const [capacity1, setCapacity1] = useState('');
  const [setPressure2, setSetPressure2] = useState('');
  const [capacity2, setCapacity2] = useState('');
  const [setPressure3, setSetPressure3] = useState('');
  const [capacity3, setCapacity3] = useState('');
  const [overpressureProtectionByDesign, setOverpressureProtectionByDesign] = useState('');
  const [sizeFt3Gallons, setSizeFt3Gallons] = useState('');
  const [outstandingViolations, setOutstandingViolations] = useState('NO');
  const [pressureTest, setPressureTest] = useState('NO');
  const [pressureTestPSI, setPressureTestPSI] = useState('');
  const [pressureTestDate, setPressureTestDate] = useState('');
  const [inspectorComments, setInspectorComments] = useState('');
  const [adverseConditionsFound, setAdverseConditionsFound] = useState('');
  const [requirements, setRequirements] = useState('');
  const [personExplainedName, setPersonExplainedName] = useState('');
  const [personExplainedTitle, setPersonExplainedTitle] = useState('');
  const [personExplainedEmail, setPersonExplainedEmail] = useState('');
  const [personExplainedPhone, setPersonExplainedPhone] = useState('');
  const [nbCommissionNumber, setNbCommissionNumber] = useState('');
  const [employedBy, setEmployedBy] = useState('');
  const [identificationNumber, setIdentificationNumber] = useState('');
  const [inspectorSignature, setInspectorSignature] = useState('');
  const [inspectorDate, setInspectorDate] = useState(new Date().toISOString().split('T')[0]);
  const [complianceStatus, setComplianceStatus] = useState<'compliant' | 'non_compliant' | 'partial'>('partial');
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  const pickImage = async (index: number) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions to upload photos.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotos(prev => {
        const updated = [...prev];
        updated[index] = result.assets[0].uri;
        return updated;
      });
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => {
      const updated = [...prev];
      updated[index] = '';
      return updated;
    });
  };

  useEffect(() => {
    clientOperations.getAll().then(setClients);

    workOrderOperations.getById(workOrderId).then(wo => {
      if (wo) {
        setSelectedClientId(wo.clientId);
        equipmentOperations.getByClientId(wo.clientId).then(list => {
          setClientEquipment(list);
          setSelectedEquipId(wo.equipmentId);
          const eq = list.find(e => e.id === wo.equipmentId);
          if (eq) {
            setEquipment(eq);
            setEquipmentLocationName(eq.location);
            setEquipmentLocationAddress(eq.location);
          }
        });
      }
    });
    assessmentFormOperations.getByWorkOrderId(workOrderId).then(form => {
      if (form) {
        setExistingId(form.id);
        const f = form as any;
        setAssessmentDate(f.assessmentDate || '');
        setCertificateExpirationDate(f.certificateExpirationDate || '');
        setFirstInspection(f.firstInspection || 'NO');
        setEquipmentLocationName(f.equipmentLocationName || '');
        setNatureOfBusiness(f.natureOfBusiness || '');
        setKindOfInspection(f.kindOfInspection || 'EXTERNAL');
        setCertificateRenewal(f.certificateRenewal || 'NO');
        setEquipmentLocationAddress(f.equipmentLocationAddress || '');
        setCertificateBusinessName(f.certificateBusinessName || '');
        setCertificateContactName(f.certificateContactName || '');
        setCertificateContactEmail(f.certificateContactEmail || '');
        setCertificateMailingAddress(f.certificateMailingAddress || '');
        setInvoiceBusinessName(f.invoiceBusinessName || '');
        setInvoiceContactName(f.invoiceContactName || '');
        setInvoiceContactEmail(f.invoiceContactEmail || '');
        setInvoiceAddress(f.invoiceAddress || '');
        setEquipmentType(f.equipmentType || 'PRESSURE VESSEL');
        setEquipmentTypeOther(f.equipmentTypeOther || '');
        setCertificateDuration(f.certificateDuration || '');
        setEquipmentUse(f.equipmentUse || 'PROCESS');
        setEquipmentUseOther(f.equipmentUseOther || '');
        setOrientation(f.orientation || 'VERTICAL');
        setLength(f.length || '');
        setDiameter(f.diameter || '');
        setStampedMAWP(f.stampedMAWP || '');
        setMinPRDRequiredCapacity(f.minPRDRequiredCapacity || '');
        setNumberOfPRDs(f.numberOfPRDs || '');
        setTotalPRDCapacity(f.totalPRDCapacity || '');
        setSetPressure1(f.setPressure1 || '');
        setCapacity1(f.capacity1 || '');
        setSetPressure2(f.setPressure2 || '');
        setCapacity2(f.capacity2 || '');
        setSetPressure3(f.setPressure3 || '');
        setCapacity3(f.capacity3 || '');
        setOverpressureProtectionByDesign(f.overpressureProtectionByDesign || '');
        setSizeFt3Gallons(f.sizeFt3Gallons || '');
        setOutstandingViolations(f.outstandingViolations || 'NO');
        setPressureTest(f.pressureTest || 'NO');
        setPressureTestPSI(f.pressureTestPSI || '');
        setPressureTestDate(f.pressureTestDate || '');
        setInspectorComments(f.inspectorComments || '');
        setAdverseConditionsFound(f.adverseConditionsFound || '');
        setRequirements(f.requirements || '');
        setPersonExplainedName(f.personExplainedName || '');
        setPersonExplainedTitle(f.personExplainedTitle || '');
        setPersonExplainedEmail(f.personExplainedEmail || '');
        setPersonExplainedPhone(f.personExplainedPhone || '');
        setNbCommissionNumber(f.nbCommissionNumber || '');
        setEmployedBy(f.employedBy || '');
        setIdentificationNumber(f.identificationNumber || '');
        setInspectorSignature(f.inspectorSignature || '');
        setInspectorDate(f.inspectorDate || '');
        setComplianceStatus(f.complianceStatus || 'partial');
        setNotes(f.notes || '');
        if (f.inspectorComments) setInspectorComments(f.inspectorComments);
        if (f.adverseConditionsFound) setAdverseConditionsFound(f.adverseConditionsFound);
        if (f.requirements) setRequirements(f.requirements);
        if (f.personExplainedName) setPersonExplainedName(f.personExplainedName);
      }
    });
  }, [workOrderId]);

  const handleClientChange = (clientId: string) => {
    setSelectedClientId(clientId);
    setSelectedEquipId('');
    setEquipment(null);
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
      setEquipment(eq);
      setEquipmentLocationName(eq.location);
      setEquipmentLocationAddress(eq.location);
    }
  };

  const collectData = () => ({
    workOrderId, complianceStatus,
    assessmentDate, certificateExpirationDate, firstInspection,
    equipmentLocationName, natureOfBusiness, kindOfInspection, certificateRenewal,
    equipmentLocationAddress, certificateBusinessName, certificateContactName,
    certificateContactEmail, certificateMailingAddress, invoiceBusinessName,
    invoiceContactName, invoiceContactEmail, invoiceAddress,
    equipmentType, equipmentTypeOther, certificateDuration,
    equipmentUse, equipmentUseOther, orientation, length, diameter,
    stampedMAWP, minPRDRequiredCapacity, numberOfPRDs, totalPRDCapacity,
    setPressure1, capacity1, setPressure2, capacity2, setPressure3, capacity3,
    overpressureProtectionByDesign, sizeFt3Gallons,
    outstandingViolations, pressureTest, pressureTestPSI, pressureTestDate,
    inspectorComments, adverseConditionsFound, requirements,
    personExplainedName, personExplainedTitle, personExplainedEmail, personExplainedPhone,
    nbCommissionNumber, employedBy, identificationNumber, inspectorSignature, inspectorDate,
    notes,
  });

  const handleSave = async () => {
    const data = collectData();
    if (existingId) {
      await assessmentFormOperations.update(existingId, data);
    } else {
      await assessmentFormOperations.create(data);
    }
    navigation.goBack();
  };

  const handlePrint = () => {
    const data = collectData();
    const s = (v: any) => v || '';
    printForm('Pressure Vessel — Report of Inspection', [
      { title: '1. Inspection Info', fields: [
        { label: 'Date Inspected', value: s(assessmentDate) },
        { label: 'Certificate Expiration Date', value: s(certificateExpirationDate) },
        { label: 'Reg. Number', value: s(equipment?.registrationNumber) },
        { label: 'Serial Number', value: s(equipment?.serialNumber) },
        { label: 'First Inspection', value: s(firstInspection) },
      ]},
      { title: '2. Location & Business', fields: [
        { label: 'Equipment Location Name', value: s(equipmentLocationName) },
        { label: 'Nature of Business', value: s(natureOfBusiness) },
        { label: 'Kind of Inspection', value: s(kindOfInspection) },
        { label: 'Certificate Renewal', value: s(certificateRenewal) },
      ]},
      { title: '3-7. Addresses', fields: [
        { label: 'Equipment Location Address', value: s(equipmentLocationAddress) },
        { label: 'Certificate Business Name', value: s(certificateBusinessName) },
        { label: 'Certificate Contact', value: s(certificateContactName) + (certificateContactEmail ? ` / ${certificateContactEmail}` : '') },
        { label: 'Certificate Mailing Address', value: s(certificateMailingAddress) },
        { label: 'Invoice Business', value: s(invoiceBusinessName) },
        { label: 'Invoice Contact', value: s(invoiceContactName) + (invoiceContactEmail ? ` / ${invoiceContactEmail}` : '') },
        { label: 'Invoice Address', value: s(invoiceAddress) },
      ]},
      { title: '8. Equipment Details', fields: [
        { label: 'Type', value: s(equipmentType) + (equipmentType === 'OTHER' ? `: ${equipmentTypeOther}` : '') },
        { label: 'ASME/Other Code', value: s(equipment?.designCode) },
        { label: 'Manufacturer', value: s(equipment?.manufacturer) },
        { label: 'Year Built', value: s(equipment?.yearOfManufacture) },
        { label: 'Certificate Duration (Months)', value: s(certificateDuration) },
      ]},
      { title: '9. Usage & Dimensions', fields: [
        { label: 'Use', value: s(equipmentUse) + (equipmentUse === 'OTHER' ? `: ${equipmentUseOther}` : '') },
        { label: 'Orientation', value: s(orientation) },
        { label: 'Length', value: s(length) },
        { label: 'Diameter', value: s(diameter) },
      ]},
      { title: '10. Pressure Relief', fields: [
        { label: 'Stamped MAWP', value: s(stampedMAWP) },
        { label: 'Min PRD Required Capacity', value: s(minPRDRequiredCapacity) },
        { label: 'Number of PRDs', value: s(numberOfPRDs) },
        { label: 'Total Capacity', value: s(totalPRDCapacity) },
        { label: 'Set Pressure 1', value: s(setPressure1) + (capacity1 ? ` / Cap: ${capacity1}` : '') },
        { label: 'Set Pressure 2', value: s(setPressure2) + (capacity2 ? ` / Cap: ${capacity2}` : '') },
        { label: 'Set Pressure 3', value: s(setPressure3) + (capacity3 ? ` / Cap: ${capacity3}` : '') },
        { label: 'Overpressure Protection by Design', value: s(overpressureProtectionByDesign) },
        { label: 'Size (ft3 or Gallons)', value: s(sizeFt3Gallons) },
      ]},
      { title: '11. Violations & Pressure Test', fields: [
        { label: 'Outstanding Violations', value: s(outstandingViolations) },
        { label: 'Pressure Test', value: s(pressureTest) + (pressureTestPSI ? ` ${pressureTestPSI} psi` : '') + (pressureTestDate ? ` on ${pressureTestDate}` : '') },
      ]},
      { title: '12. Inspector\'s Comments', fields: [{ label: 'Comments', value: s(inspectorComments) }] },
      { title: '13. Adverse Conditions Found', fields: [{ label: 'Adverse Conditions', value: s(adverseConditionsFound) }] },
      { title: '14. Requirements', fields: [{ label: 'Requirements', value: s(requirements) }] },
      { title: '15. Person to Whom Explained', fields: [
        { label: 'Name', value: s(personExplainedName) },
        { label: 'Title', value: s(personExplainedTitle) },
        { label: 'Email', value: s(personExplainedEmail) },
        { label: 'Phone', value: s(personExplainedPhone) },
      ]},
      { title: '16. Certification', fields: [
        { label: 'NB Commission Number', value: s(nbCommissionNumber) },
        { label: 'Employed By', value: s(employedBy) },
        { label: 'Identification Number', value: s(identificationNumber) },
        { label: 'Inspector Signature', value: s(inspectorSignature) },
        { label: 'Date', value: s(inspectorDate) },
        { label: 'Compliance Status', value: s(complianceStatus) },
      ]},
      { title: 'Defect Photos', htmlContent: (() => {
        const validPhotos = photos.filter(p => p);
        if (validPhotos.length === 0) {
          return '<p style="color: #999; font-style: italic;">No photos uploaded</p>';
        }
        return `<div style="display: flex; gap: 16px; flex-wrap: wrap;">${validPhotos.map((uri, i) => `
          <div style="flex: 1; min-width: 200px; max-width: 400px;">
            <img src="${uri}" style="width: 100%; height: auto; border: 1px solid #ddd; border-radius: 8px;" />
            <p style="text-align: center; font-size: 10pt; color: #666; margin-top: 4px;">Photo ${i + 1}</p>
          </div>`).join('')}</div>`;
      })() },
    ]);
  };

  const renderInput = (label: string, value: string, onChange: (v: string) => void, opts?: { multiline?: boolean; numeric?: boolean; placeholder?: string }) => (
    <View style={styles.fieldBlock}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.input, opts?.multiline && styles.textArea]}
        value={value}
        onChangeText={onChange}
        placeholder={opts?.placeholder || ''}
        placeholderTextColor={Colors.textLight}
        multiline={opts?.multiline}
        numberOfLines={opts?.multiline ? 3 : 1}
        keyboardType={opts?.numeric ? 'numeric' : 'default'}
      />
    </View>
  );

  const renderCheckGroup = (label: string, options: readonly string[], value: string, onChange: (v: string) => void) => (
    <View style={styles.fieldBlock}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.checkRow}>
        {options.map(o => (
          <TouchableOpacity key={o} style={[styles.checkBtn, value === o && styles.checkBtnActive]} onPress={() => onChange(o)}>
            <Text style={[styles.checkBtnText, value === o && styles.checkBtnTextActive]}>{o}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderYesNo = (label: string, value: string, onChange: (v: string) => void) => renderCheckGroup(label, OPTIONS.yesNo, value, onChange);

  const renderSection = (num: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <View style={styles.sectionNumberBox}>
        <Text style={styles.sectionNumber}>{num}</Text>
      </View>
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>PRESSURE VESSELS REPORT OF INSPECTION</Text>
          <Text style={styles.headerSub}>Standard Form for Jurisdictions Operating Under the ASME Code & Equivalent</Text>
        </View>

        {/* Client & Equipment */}
        <View style={styles.clientCard}>
          <Text style={styles.clientCardTitle}>CLIENT & EQUIPMENT</Text>
          <Text style={styles.fieldLabel}>Client</Text>
          <View style={styles.optionsRow}>
            {clients.map(c => (
              <TouchableOpacity key={c.id} style={[styles.optionChip, selectedClientId === c.id && styles.optionChipActive]} onPress={() => handleClientChange(c.id)}>
                <Text style={[styles.optionChipText, selectedClientId === c.id && styles.optionChipTextActive]}>{c.companyName}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {clientEquipment.length > 0 && (
            <>
              <Text style={styles.fieldLabel}>Equipment</Text>
              <View style={styles.optionsRow}>
                {clientEquipment.map(e => (
                  <TouchableOpacity key={e.id} style={[styles.optionChip, selectedEquipId === e.id && styles.optionChipActive]} onPress={() => handleEquipmentChange(e.id)}>
                    <Text style={[styles.optionChipText, selectedEquipId === e.id && styles.optionChipTextActive]}>{e.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
          {equipment && (
            <View style={styles.eqGrid}>
              <View style={styles.eqCol}><Text style={styles.fieldLabel}>Reg. No</Text><Text style={styles.eqValue}>{equipment.registrationNumber || '—'}</Text></View>
              <View style={styles.eqCol}><Text style={styles.fieldLabel}>Serial No</Text><Text style={styles.eqValue}>{equipment.serialNumber || '—'}</Text></View>
              <View style={styles.eqCol}><Text style={styles.fieldLabel}>Type</Text><Text style={styles.eqValue}>{equipment.type || '—'}</Text></View>
              <View style={styles.eqCol}><Text style={styles.fieldLabel}>Mfr</Text><Text style={styles.eqValue}>{equipment.manufacturer || '—'}</Text></View>
              <View style={styles.eqCol}><Text style={styles.fieldLabel}>Year</Text><Text style={styles.eqValue}>{equipment.yearOfManufacture || '—'}</Text></View>
              <View style={styles.eqCol}><Text style={styles.fieldLabel}>Code</Text><Text style={styles.eqValue}>{equipment.designCode || '—'}</Text></View>
            </View>
          )}
        </View>

        {renderSection('1',
          <View>{renderInput('DATE INSPECTED (m/d/yyyy)', assessmentDate, setAssessmentDate, { placeholder: 'MM/DD/YYYY' })}{renderInput('CERTIFICATE EXPIRATION DATE (m/d/yyyy)', certificateExpirationDate, setCertificateExpirationDate, { placeholder: 'MM/DD/YYYY' })}{renderInput('REG. NUMBER', equipment?.registrationNumber || '', () => {})}{renderInput('SERIAL NUMBER', equipment?.serialNumber || '', () => {})}{renderYesNo('FIRST INSPECTION', firstInspection, setFirstInspection)}</View>
        )}
        {renderSection('2',
          <View>{renderInput('EQUIPMENT LOCATION NAME', equipmentLocationName, setEquipmentLocationName)}{renderInput('NATURE OF BUSINESS', natureOfBusiness, setNatureOfBusiness, { placeholder: 'e.g., Chemical Processing' })}{renderCheckGroup('KIND OF INSPECTION', OPTIONS.inspectionKind, kindOfInspection, setKindOfInspection)}{renderYesNo('CERTIFICATE RENEWAL', certificateRenewal, setCertificateRenewal)}</View>
        )}
        {renderSection('3',
          <View>{renderInput('EQUIPMENT LOCATION ADDRESS', equipmentLocationAddress, setEquipmentLocationAddress, { multiline: true, placeholder: 'Street, City, State, Zip' })}</View>
        )}
        {renderSection('4',
          <View>{renderInput('CERTIFICATE BUSINESS NAME', certificateBusinessName, setCertificateBusinessName)}{renderInput('CERTIFICATE CONTACT (NAME)', certificateContactName, setCertificateContactName)}{renderInput('(Email)', certificateContactEmail, setCertificateContactEmail, { placeholder: 'email@example.com' })}</View>
        )}
        {renderSection('5',
          <View>{renderInput('CERTIFICATE MAILING ADDRESS', certificateMailingAddress, setCertificateMailingAddress, { multiline: true, placeholder: 'Street, City, State, Zip' })}</View>
        )}
        {renderSection('6',
          <View>{renderInput('INVOICE BUSINESS (Name)', invoiceBusinessName, setInvoiceBusinessName)}{renderInput('CERTIFICATE INVOICE CONTACT (Name)', invoiceContactName, setInvoiceContactName)}{renderInput('(Email)', invoiceContactEmail, setInvoiceContactEmail, { placeholder: 'email@example.com' })}</View>
        )}
        {renderSection('7',
          <View>{renderInput('INVOICE ADDRESS', invoiceAddress, setInvoiceAddress, { multiline: true, placeholder: 'Street, City, State, Zip' })}</View>
        )}
        {renderSection('8',
          <View>{renderCheckGroup('TYPE', OPTIONS.equipType, equipmentType, setEquipmentType)}{equipmentType === 'OTHER' && renderInput('Specify Other Type', equipmentTypeOther, setEquipmentTypeOther)}{renderInput('ASME/OTHER CODE', equipment?.designCode || '', () => {})}{renderInput('MANUFACTURER', equipment?.manufacturer || '', () => {})}{renderInput('YEAR BUILT', equipment?.yearOfManufacture ? String(equipment.yearOfManufacture) : '', () => {})}{renderInput('CERTIFICATE DURATION (MONTHS)', certificateDuration, setCertificateDuration, { numeric: true, placeholder: 'e.g., 36' })}</View>
        )}
        {renderSection('9',
          <View><View style={styles.usageRow}>{renderCheckGroup('USE', OPTIONS.equipUse, equipmentUse, setEquipmentUse)}</View>{equipmentUse === 'OTHER' && renderInput('Specify Other Use', equipmentUseOther, setEquipmentUseOther)}{renderCheckGroup('ORIENTATION', OPTIONS.orientation, orientation, setOrientation)}{renderInput('LENGTH', length, setLength, { placeholder: 'e.g., 10 ft' })}{renderInput('DIAMETER', diameter, setDiameter, { placeholder: 'e.g., 36 in' })}</View>
        )}
        {renderSection('10',
          <View>{renderInput('STAMPED MAWP', stampedMAWP, setStampedMAWP, { placeholder: 'e.g., 150 psi' })}{renderInput('MINIMUM PRD REQUIRED CAPACITY', minPRDRequiredCapacity, setMinPRDRequiredCapacity, { placeholder: 'e.g., 500 scfm' })}{renderInput('NUMBER OF PRDs', numberOfPRDs, setNumberOfPRDs, { numeric: true })}{renderInput('TOTAL CAPACITY', totalPRDCapacity, setTotalPRDCapacity, { placeholder: 'e.g., 1200 scfm' })}
            <View style={styles.prdRow}><View style={styles.prdHalf}>{renderInput('SET PRESSURE', setPressure1, setSetPressure1, { placeholder: 'psi' })}</View><View style={styles.prdHalf}>{renderInput('CAPACITY', capacity1, setCapacity1, { placeholder: 'scfm' })}</View></View>
            <View style={styles.prdRow}><View style={styles.prdHalf}>{renderInput('SET PRESSURE', setPressure2, setSetPressure2, { placeholder: 'psi' })}</View><View style={styles.prdHalf}>{renderInput('CAPACITY', capacity2, setCapacity2, { placeholder: 'scfm' })}</View></View>
            <View style={styles.prdRow}><View style={styles.prdHalf}>{renderInput('SET PRESSURE', setPressure3, setSetPressure3, { placeholder: 'psi' })}</View><View style={styles.prdHalf}>{renderInput('CAPACITY', capacity3, setCapacity3, { placeholder: 'scfm' })}</View></View>
          {renderInput('OVERPRESSURE PROTECTION BY SYSTEM DESIGN', overpressureProtectionByDesign, setOverpressureProtectionByDesign)}{renderInput('SIZE (ft3 or Gallons)', sizeFt3Gallons, setSizeFt3Gallons, { placeholder: 'e.g., 500 gallons' })}</View>
        )}
        {renderSection('11',
          <View>{renderYesNo('ARE THERE ANY KNOWN OUTSTANDING (OPEN) VIOLATIONS?', outstandingViolations, setOutstandingViolations)}{renderYesNo('PRESSURE TEST', pressureTest, setPressureTest)}{pressureTest === 'YES' && <View style={styles.prdRow}><View style={styles.prdHalf}>{renderInput('PSI', pressureTestPSI, setPressureTestPSI, { numeric: true, placeholder: 'e.g., 200' })}</View><View style={styles.prdHalf}>{renderInput('DATE', pressureTestDate, setPressureTestDate, { placeholder: 'MM/DD/YYYY' })}</View></View>}</View>
        )}
        {/* Defect Photos */}
        <View style={styles.section}>
          <View style={styles.sectionNumberBox}><Text style={styles.sectionNumber} /></View>
          <View style={styles.sectionContent}>
            <Text style={styles.fieldLabel}>DEFECT PHOTOS</Text>
            <View style={styles.photoRow}>
              {[0, 1].map(index => (
                <TouchableOpacity key={index} style={styles.photoPlaceholder} onPress={() => pickImage(index)}>
                  {photos[index] ? (
                    <>
                      <Image source={{ uri: photos[index] }} style={styles.photoImage} />
                      <TouchableOpacity style={styles.photoRemoveBtn} onPress={() => removePhoto(index)}>
                        <Ionicons name="close-circle" size={24} color={Colors.error} />
                      </TouchableOpacity>
                    </>
                  ) : (
                    <>
                      <Ionicons name="camera" size={32} color={Colors.textLight} />
                      <Text style={styles.photoLabel}>Photo {index + 1}</Text>
                      <Text style={styles.photoHint}>Tap to upload</Text>
                    </>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
        {renderSection('12',
          <View><Text style={styles.fieldHint}>Verify any repairs were completed by a qualified repair company, and when applicable, the proper repair/alterations forms are completed.</Text>{renderInput('INSPECTOR COMMENTS', inspectorComments, setInspectorComments, { multiline: true, placeholder: 'Enter inspector comments...' })}</View>
        )}
        {renderSection('13',
          <View>{renderInput('ADVERSE CONDITIONS FOUND', adverseConditionsFound, setAdverseConditionsFound, { multiline: true, placeholder: 'Describe any adverse conditions found...' })}{outstandingViolations === 'YES' && <Text style={styles.fieldHint}>Explain violations under Adverse Conditions Found above.</Text>}</View>
        )}
        {renderSection('14',
          <View>{renderInput('REQUIREMENTS', requirements, setRequirements, { multiline: true, placeholder: 'List requirements...' })}</View>
        )}
        {renderSection('15',
          <View>{renderInput('PERSON TO WHOM REQUIREMENTS WERE EXPLAINED (Name)', personExplainedName, setPersonExplainedName)}{renderInput('(Title)', personExplainedTitle, setPersonExplainedTitle)}{renderInput('(Email)', personExplainedEmail, setPersonExplainedEmail, { placeholder: 'email@example.com' })}{renderInput('(Phone Number)', personExplainedPhone, setPersonExplainedPhone, { placeholder: '(123) 456-7890' })}</View>
        )}
        {renderSection('16',
          <View><Text style={styles.certText}>I HEREBY CERTIFY THIS IS A TRUE REPORT OF MY INSPECTION:</Text>{renderInput('NB COMMISSION NUMBER', nbCommissionNumber, setNbCommissionNumber, { placeholder: 'e.g., NB-12345' })}{renderInput('EMPLOYED BY', employedBy, setEmployedBy)}{renderInput('IDENTIFICATION NUMBER', identificationNumber, setIdentificationNumber)}{renderInput('SIGNATURE OF INSPECTOR', inspectorSignature, setInspectorSignature)}{renderInput('DATE', inspectorDate, setInspectorDate, { placeholder: 'MM/DD/YYYY' })}</View>
        )}

        {/* Compliance Status */}
        <View style={styles.section}>
          <View style={styles.sectionNumberBox}><Text style={styles.sectionNumber} /></View>
          <View style={styles.sectionContent}>
            <Text style={styles.fieldLabel}>COMPLIANCE STATUS</Text>
            <View style={styles.checkRow}>
              {OPTIONS.compliance.map(c => (
                <TouchableOpacity key={c} style={[styles.checkBtn, styles.complianceBtn, complianceStatus === c && { backgroundColor: c === 'compliant' ? Colors.success : c === 'non_compliant' ? Colors.error : Colors.warning, borderColor: c === 'compliant' ? Colors.success : c === 'non_compliant' ? Colors.error : Colors.warning }]} onPress={() => setComplianceStatus(c)}>
                  <Text style={[styles.checkBtnText, complianceStatus === c && { color: Colors.white }]}>{c.replace('_', ' ').toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Additional Notes */}
        {renderInput('ADDITIONAL NOTES', notes, setNotes, { multiline: true, placeholder: 'Any additional notes...' })}

        {/* Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.printButton} onPress={handlePrint}>
            <Ionicons name="print" size={20} color={Colors.white} />
            <Text style={styles.saveButtonText}>Print to PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Ionicons name="save" size={20} color={Colors.white} />
            <Text style={styles.saveButtonText}>{existingId ? 'Update Report' : 'Save Report'}</Text>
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
  clientCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, elevation: 2 },
  clientCardTitle: { ...Typography.h4, color: Colors.primary, fontWeight: '700', marginBottom: Spacing.sm },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: Spacing.sm },
  optionChip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.border },
  optionChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  optionChipText: { fontSize: 11, color: Colors.text },
  optionChipTextActive: { color: Colors.white },
  eqGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  eqCol: { width: '32%' },
  eqValue: { fontSize: 12, color: Colors.text, marginBottom: 2 },
  section: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm, elevation: 1 },
  sectionNumberBox: { width: 28, marginRight: Spacing.sm },
  sectionNumber: { ...Typography.h3, color: Colors.primary, fontWeight: 'bold' },
  sectionContent: { flex: 1 },
  fieldBlock: { marginBottom: Spacing.sm },
  fieldLabel: { ...Typography.caption, fontWeight: 'bold', color: Colors.textSecondary, marginBottom: 2 },
  fieldHint: { ...Typography.caption, color: Colors.textLight, fontStyle: 'italic', marginBottom: Spacing.xs },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.sm, padding: Spacing.sm, ...Typography.body, backgroundColor: Colors.inputBg, color: Colors.text },
  textArea: { height: 70, textAlignVertical: 'top' },
  checkRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  checkBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.inputBg },
  checkBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '20' },
  checkBtnText: { ...Typography.caption, color: Colors.text, fontWeight: '600', fontSize: 10 },
  checkBtnTextActive: { color: Colors.primary },
  usageRow: { flexDirection: 'row', flexWrap: 'wrap' },
  prdRow: { flexDirection: 'row', gap: Spacing.sm },
  prdHalf: { flex: 1 },
  photoRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
  photoPlaceholder: { flex: 1, height: 140, borderWidth: 2, borderColor: Colors.textLight, borderStyle: 'dashed', borderRadius: BorderRadius.md, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.surfaceElevated, overflow: 'hidden' },
  photoImage: { width: '100%', height: '100%', borderRadius: BorderRadius.md },
  photoRemoveBtn: { position: 'absolute', top: 4, right: 4, backgroundColor: Colors.surface, borderRadius: 12 },
  photoLabel: { ...Typography.caption, color: Colors.textLight, marginTop: Spacing.xs },
  photoHint: { ...Typography.caption, color: Colors.textLight, fontSize: 9 },
  certText: { ...Typography.bodySmall, fontWeight: 'bold', marginBottom: Spacing.sm, color: Colors.text },
  complianceBtn: { flex: 1, alignItems: 'center', paddingVertical: Spacing.sm },
  buttonRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  printButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.secondary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButtonText: { ...Typography.button, color: Colors.white },
});
