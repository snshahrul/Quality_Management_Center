import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { weldingProcedureSpecOperations, workOrderOperations, equipmentOperations, clientOperations, weldingJointDesignOperations } from '../database/operations';
import { Equipment, Client } from '../types';
import { printWps } from '../utils/printUtils';

type Nav = any;
type Route = RouteProp<RootStackParamList, 'WeldingProcedureSpec'>;

export default function WeldingProcedureSpecScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { workOrderId, wpsId } = route.params || {};

  const [existingId, setExistingId] = useState<string | null>(null);
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientEquipment, setClientEquipment] = useState<Equipment[]>([]);
  const [selectedEquipId, setSelectedEquipId] = useState('');
  const [jointDesigns, setJointDesigns] = useState<any[]>([]);
  const [selectedJointDesignId, setSelectedJointDesignId] = useState<string | null>(null);

  // Document Information
  const [wpsNo, setWpsNo] = useState('');
  const [revision, setRevision] = useState('0');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [supportingPqr, setSupportingPqr] = useState('');

  // Company Information
  const [companyName, setCompanyName] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');

  // Base Material
  const [materialSpec, setMaterialSpec] = useState('');
  const [pNumber, setPNumber] = useState('');
  const [groupNumber, setGroupNumber] = useState('');
  const [thicknessRange, setThicknessRange] = useState('');
  const [diameterRange, setDiameterRange] = useState('');
  const [materialCondition, setMaterialCondition] = useState('');

  // Joint Details
  const [jointType, setJointType] = useState('');
  const [grooveType, setGrooveType] = useState('');
  const [grooveAngle, setGrooveAngle] = useState('');
  const [rootOpening, setRootOpening] = useState('');
  const [rootFace, setRootFace] = useState('');
  const [backing, setBacking] = useState('');
  const [backingMaterial, setBackingMaterial] = useState('');

  // Filler Metal
  const [fillerMetalAWS, setFillerMetalAWS] = useState('');
  const [fillerMetalFNo, setFillerMetalFNo] = useState('');
  const [fillerMetalSize, setFillerMetalSize] = useState('');
  const [depositArea, setDepositArea] = useState('');
  const [consumableInsert, setConsumableInsert] = useState('');
  const [fluxType, setFluxType] = useState('');

  // Welding Position & Progression
  const [weldingPosition, setWeldingPosition] = useState('');
  const [positionOfProgression, setPositionOfProgression] = useState('');

  // Preheat
  const [preheatTemp, setPreheatTemp] = useState('');
  const [preheatMethod, setPreheatMethod] = useState('');
  const [interpassTemp, setInterpassTemp] = useState('');

  // Post-Weld Heat Treatment
  const [pwhtRequired, setPwhtRequired] = useState('NO');
  const [pwhtTemp, setPwhtTemp] = useState('');
  const [pwhtTime, setPwhtTime] = useState('');
  const [pwhtMethod, setPwhtMethod] = useState('');

  // Shielding Gas
  const [shieldingGasType, setShieldingGasType] = useState('');
  const [shieldingGasFlowRate, setShieldingGasFlowRate] = useState('');
  const [trailingGasType, setTrailingGasType] = useState('');
  const [trailingGasFlowRate, setTrailingGasFlowRate] = useState('');
  const [backingGasType, setBackingGasType] = useState('');
  const [backingGasFlowRate, setBackingGasFlowRate] = useState('');

  // Welding Parameters
  const [process, setProcess] = useState('');
  const [currentType, setCurrentType] = useState('');
  const [currentAmps, setCurrentAmps] = useState('');
  const [voltageRange, setVoltageRange] = useState('');
  const [travelSpeed, setTravelSpeed] = useState('');
  const [wireFeedSpeed, setWireFeedSpeed] = useState('');
  const [technique, setTechnique] = useState('');

  // Mechanical Tests
  const [tensileTest, setTensileTest] = useState('');
  const [bendTest, setBendTest] = useState('');
  const [impactTest, setImpactTest] = useState('');
  const [hardnessTest, setHardnessTest] = useState('');
  const [ndeRequired, setNdeRequired] = useState('');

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
    clientOperations.getAll().then(setClients);
    weldingJointDesignOperations.getAll().then(setJointDesigns);

    if (workOrderId) {
      workOrderOperations.getById(workOrderId).then(wo => {
        if (wo) {
          setSelectedClientId(wo.clientId);
          equipmentOperations.getByClientId(wo.clientId).then(list => {
            setClientEquipment(list);
            setSelectedEquipId(wo.equipmentId);
            const eq = list.find(e => e.id === wo.equipmentId);
            if (eq) setEquipment(eq);
          });
        }
      });
    }

    const loadWps = async (id: string) => {
      const db = await (await import('../database')).getDatabase();
      const form = await db.getFirstAsync<any>('SELECT * FROM welding_procedure_specs WHERE id = ?', [id]);
      if (!form) return;
      setExistingId(form.id);
      setWpsNo(form.wpsNo || '');
      setRevision(form.revision || '0');
      setDate(form.date || '');
      setSupportingPqr(form.supportingPqr || '');
      setCompanyName(form.companyName || '');
      setCompanyAddress(form.companyAddress || '');
      setMaterialSpec(form.materialSpec || '');
      setPNumber(form.pNumber || '');
      setGroupNumber(form.groupNumber || '');
      setThicknessRange(form.thicknessRange || '');
      setDiameterRange(form.diameterRange || '');
      setMaterialCondition(form.materialCondition || '');
      setJointType(form.jointType || '');
      setGrooveType(form.grooveType || '');
      setGrooveAngle(form.grooveAngle || '');
      setRootOpening(form.rootOpening || '');
      setRootFace(form.rootFace || '');
      setBacking(form.backing || '');
      setBackingMaterial(form.backingMaterial || '');
      setFillerMetalAWS(form.fillerMetalAWS || '');
      setFillerMetalFNo(form.fillerMetalFNo || '');
      setFillerMetalSize(form.fillerMetalSize || '');
      setDepositArea(form.depositArea || '');
      setConsumableInsert(form.consumableInsert || '');
      setFluxType(form.fluxType || '');
      setWeldingPosition(form.weldingPosition || '');
      setPositionOfProgression(form.positionOfProgression || '');
      setPreheatTemp(form.preheatTemp || '');
      setPreheatMethod(form.preheatMethod || '');
      setInterpassTemp(form.interpassTemp || '');
      setPwhtRequired(form.pwhtRequired || 'NO');
      setPwhtTemp(form.pwhtTemp || '');
      setPwhtTime(form.pwhtTime || '');
      setPwhtMethod(form.pwhtMethod || '');
      setShieldingGasType(form.shieldingGasType || '');
      setShieldingGasFlowRate(form.shieldingGasFlowRate || '');
      setTrailingGasType(form.trailingGasType || '');
      setTrailingGasFlowRate(form.trailingGasFlowRate || '');
      setBackingGasType(form.backingGasType || '');
      setBackingGasFlowRate(form.backingGasFlowRate || '');
      setProcess(form.process || '');
      setCurrentType(form.currentType || '');
      setCurrentAmps(form.currentAmps || '');
      setVoltageRange(form.voltageRange || '');
      setTravelSpeed(form.travelSpeed || '');
      setWireFeedSpeed(form.wireFeedSpeed || '');
      setTechnique(form.technique || '');
      setTensileTest(form.tensileTest || '');
      setBendTest(form.bendTest || '');
      setImpactTest(form.impactTest || '');
      setHardnessTest(form.hardnessTest || '');
      setNdeRequired(form.ndeRequired || '');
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

    if (wpsId) {
      loadWps(wpsId);
    } else if (workOrderId) {
      weldingProcedureSpecOperations.getByWorkOrderId(workOrderId).then(form => {
        if (form) loadWps(form.id);
      });
    }
  }, [workOrderId, wpsId]);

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
    if (eq) setEquipment(eq);
  };

  const collectData = () => ({
    workOrderId,
    wpsNo, revision, date, supportingPqr,
    companyName, companyAddress,
    materialSpec, pNumber, groupNumber, thicknessRange, diameterRange, materialCondition,
    jointType, grooveType, grooveAngle, rootOpening, rootFace, backing, backingMaterial,
    fillerMetalAWS, fillerMetalFNo, fillerMetalSize, depositArea, consumableInsert, fluxType,
    weldingPosition, positionOfProgression,
    preheatTemp, preheatMethod, interpassTemp,
    pwhtRequired, pwhtTemp, pwhtTime, pwhtMethod,
    shieldingGasType, shieldingGasFlowRate,
    trailingGasType, trailingGasFlowRate,
    backingGasType, backingGasFlowRate,
    process, currentType, currentAmps, voltageRange, travelSpeed, wireFeedSpeed, technique,
    tensileTest, bendTest, impactTest, hardnessTest, ndeRequired,
    preparedByName, preparedByTitle, preparedByDate,
    checkedByName, checkedByTitle, checkedByDate,
    approvedByName, approvedByTitle, approvedByDate,
  });

  const handleSave = async () => {
    const data = collectData();
    if (existingId) {
      await weldingProcedureSpecOperations.update(existingId, data);
    } else {
      await weldingProcedureSpecOperations.create(data);
    }
    navigation.goBack();
  };

  const handlePrint = () => {
    printWps({
      wpsNo, revision, date, supportingPqr,
      companyName, companyAddress,
      materialSpec, pNumber, groupNumber, thicknessRange, diameterRange, materialCondition,
      jointType, grooveType, grooveAngle, rootOpening, rootFace, backing, backingMaterial,
      fillerMetalAWS, fillerMetalFNo, fillerMetalSize, depositArea, consumableInsert, fluxType,
      weldingPosition, positionOfProgression,
      preheatTemp, preheatMethod, interpassTemp,
      pwhtRequired, pwhtTemp, pwhtTime, pwhtMethod,
      shieldingGasType, shieldingGasFlowRate,
      trailingGasType, trailingGasFlowRate,
      backingGasType, backingGasFlowRate,
      process, currentType, currentAmps, voltageRange, travelSpeed, wireFeedSpeed, technique,
      tensileTest, bendTest, impactTest, hardnessTest, ndeRequired,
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

  // Table row with 3 label-value pairs
  const renderTableRow3 = (
    l1: string, v1: string, onChange1: (v: string) => void, p1: string,
    l2: string, v2: string, onChange2: (v: string) => void, p2: string,
    l3: string, v3: string, onChange3: (v: string) => void, p3: string
  ) => (
    <View style={styles.tableRow}>
      {renderTableCell(l1, v1, onChange1, { placeholder: p1 })}
      {renderTableCell(l2, v2, onChange2, { placeholder: p2 })}
      {renderTableCell(l3, v3, onChange3, { placeholder: p3 })}
    </View>
  );

  const renderYesNoRow = (label: string, value: string, onChange: (v: string) => void) => (
    <View style={styles.tableRow}>
      <View style={styles.tableCellWide}>
        <Text style={styles.tableLabel}>{label}</Text>
        <View style={styles.checkRow}>
          {['YES', 'NO'].map(o => (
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
          <Text style={styles.headerTitle}>WELDING PROCEDURE SPECIFICATION</Text>
          <Text style={styles.headerSub}>WPS Form — AWS D1.1 / ASME IX</Text>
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

        {/* 1. Document Information - 2 column table */}
        {renderSection('DOCUMENT INFORMATION', <>
          {renderTableRow2('WPS No.', wpsNo, setWpsNo, 'e.g., WPS-001', 'PQR No.', supportingPqr, setSupportingPqr, 'e.g., PQR-001')}
          {renderTableRow2('Company', companyName, setCompanyName, 'Company name', 'Date', date, setDate, 'MM/DD/YYYY')}
          {renderTableCell('Company Address', companyAddress, setCompanyAddress, { placeholder: 'Full address' })}
        </>)}

        {/* 2. Base Metal / Material - 2 column table */}
        {renderSection('BASE METAL / MATERIAL', <>
          {renderTableRow2('Material Specification', materialSpec, setMaterialSpec, 'e.g., SA-516 Gr 70', 'Thickness Range', thicknessRange, setThicknessRange, 'e.g., 6-25mm')}
          {renderTableRow3('P-Number', pNumber, setPNumber, 'e.g., P1', 'Group Number', groupNumber, setGroupNumber, 'e.g., Group 1', 'Condition', materialCondition, setMaterialCondition, 'e.g., As-welded')}
          {renderTableCell('Diameter Range', diameterRange, setDiameterRange, { placeholder: 'e.g., 25-300mm' })}
        </>)}

        {/* 3. Preheating - 2 column table */}
        {renderSection('PREHEATING', <>
          {renderTableRow2('Preheat Temperature', preheatTemp, setPreheatTemp, 'e.g., 100°C', 'Interpass Temperature', interpassTemp, setInterpassTemp, 'e.g., 250°C max')}
          {renderTableCell('Preheat Method', preheatMethod, setPreheatMethod, { placeholder: 'e.g., Electric blanket' })}
        </>)}

        {/* 4. Post-Weld Heat Treatment */}
        {renderSection('POST-WELD HEAT TREATMENT', <>
          {renderYesNoRow('PWHT Required', pwhtRequired, setPwhtRequired)}
          {pwhtRequired === 'YES' && <>
            {renderTableRow2('Temperature', pwhtTemp, setPwhtTemp, 'e.g., 620°C', 'Time', pwhtTime, setPwhtTime, 'e.g., 1 hr/25mm')}
            {renderTableCell('Method', pwhtMethod, setPwhtMethod, { placeholder: 'e.g., Furnace' })}
          </>}
        </>)}

        {/* 5. Joint Details - 2 column table */}
        {renderSection('JOINT DETAILS', <>
          <View style={styles.jointDesignSection}>
            <Text style={styles.jointDesignLabel}>Select Joint Design from Library</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.jointDesignSelector}>
              {jointDesigns.map(design => (
                <TouchableOpacity
                  key={design.id}
                  style={[styles.jointDesignChip, selectedJointDesignId === design.id && styles.jointDesignChipActive]}
                  onPress={() => {
                    setSelectedJointDesignId(design.id);
                    setJointType(design.jointType || '');
                    setGrooveType(design.weldPreparation || '');
                    setRootOpening(design.rootGap || '');
                    setRootFace(design.rootFace || '');
                    setGrooveAngle(design.bevelAngle || '');
                  }}
                >
                  <Text style={[styles.jointDesignChipText, selectedJointDesignId === design.id && styles.jointDesignChipTextActive]}>
                    {design.jointName}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          {renderTableRow2('Joint Type', jointType, setJointType, 'e.g., Butt, Fillet', 'Groove Type', grooveType, setGrooveType, 'e.g., V-Groove')}
          {renderTableRow2('Groove Angle', grooveAngle, setGrooveAngle, 'e.g., 60°', 'Root Opening', rootOpening, setRootOpening, 'e.g., 3mm')}
          {renderTableRow2('Root Face', rootFace, setRootFace, 'e.g., 2mm', 'Backing', backing, setBacking, 'e.g., Copper')}
          {renderTableCell('Backing Material', backingMaterial, setBackingMaterial, { placeholder: 'Material type' })}
        </>)}

        {/* 6. Filler Metal - 2 column table */}
        {renderSection('FILLER METAL', <>
          {renderTableRow2('AWS Classification', fillerMetalAWS, setFillerMetalAWS, 'e.g., E7018', 'F-Number', fillerMetalFNo, setFillerMetalFNo, 'e.g., F4')}
          {renderTableRow2('Size', fillerMetalSize, setFillerMetalSize, 'e.g., 3.2mm', 'Deposit Area', depositArea, setDepositArea, '')}
          {renderTableRow2('Consumable Insert', consumableInsert, setConsumableInsert, 'e.g., None', 'Flux Type', fluxType, setFluxType, 'e.g., Basic')}
        </>)}

        {/* 7. Welding Position */}
        {renderSection('WELDING POSITION', <>
          {renderTableRow2('Position', weldingPosition, setWeldingPosition, 'e.g., 1G, 2G, 3G, 4G', 'Position of Progression', positionOfProgression, setPositionOfProgression, 'e.g., Horizontal')}
        </>)}

        {/* 8. Shielding Gas - 2 column table */}
        {renderSection('SHIELDING GAS', <>
          {renderTableRow2('Shielding Gas Type', shieldingGasType, setShieldingGasType, 'e.g., 75% Ar / 25% CO2', 'Flow Rate', shieldingGasFlowRate, setShieldingGasFlowRate, 'e.g., 15-20 L/min')}
          {renderTableRow2('Trailing Gas Type', trailingGasType, setTrailingGasType, 'e.g., Argon', 'Trailing Flow Rate', trailingGasFlowRate, setTrailingGasFlowRate, 'e.g., 10 L/min')}
          {renderTableRow2('Backing Gas Type', backingGasType, setBackingGasType, 'e.g., Argon', 'Backing Flow Rate', backingGasFlowRate, setBackingGasFlowRate, 'e.g., 5 L/min')}
        </>)}

        {/* 9. Welding Parameters - 2 column table */}
        {renderSection('WELDING PARAMETERS', <>
          {renderTableRow2('Process', process, setProcess, 'e.g., SMAW, GMAW, FCAW', 'Current Type', currentType, setCurrentType, 'e.g., DCEP, DCEN, AC')}
          {renderTableRow2('Current (Amps)', currentAmps, setCurrentAmps, 'e.g., 100-150', 'Voltage Range', voltageRange, setVoltageRange, 'e.g., 20-25V')}
          {renderTableRow2('Travel Speed', travelSpeed, setTravelSpeed, 'e.g., 150-200 mm/min', 'Wire Feed Speed', wireFeedSpeed, setWireFeedSpeed, 'e.g., 5-8 m/min')}
          {renderTableCell('Technique', technique, setTechnique, { placeholder: 'e.g., Stringer, Weave' })}
        </>)}

        {/* 10. Mechanical Tests & NDE */}
        {renderSection('MECHANICAL TESTS & NDE', <>
          {renderTableRow2('Tensile Test', tensileTest, setTensileTest, 'e.g., 2 specimens', 'Bend Test', bendTest, setBendTest, 'e.g., Root & Face')}
          {renderTableRow2('Impact Test', impactTest, setImpactTest, 'e.g., at -29°C', 'Hardness Test', hardnessTest, setHardnessTest, 'e.g., HV10')}
          {renderTableCell('NDE Required', ndeRequired, setNdeRequired, { placeholder: 'e.g., RT, UT, MT, PT' })}
        </>)}

        {/* 11. Approval */}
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
            <Text style={styles.saveButtonText}>{existingId ? 'Update WPS' : 'Save WPS'}</Text>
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
  fieldLabel: { ...Typography.caption, fontWeight: 'bold', color: Colors.textSecondary, marginBottom: 2 },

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
