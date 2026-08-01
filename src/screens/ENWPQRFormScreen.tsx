import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { enPqrOperations, weldingJointDesignOperations } from '../database/operations';
import { printEnPqr } from '../utils/printUtils';

type Nav = any;
type Route = RouteProp<RootStackParamList, 'ENPQR'>;

export default function ENPQRFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { enPqrId } = route.params || {};
  const [existingId, setExistingId] = useState<string | null>(null);
  const [jointDesigns, setJointDesigns] = useState<any[]>([]);
  const [selectedJointDesignId, setSelectedJointDesignId] = useState<string | null>(null);

  const [pqrNumber, setPqrNumber] = useState('');
  const [pqrRevision, setPqrRevision] = useState('');
  const [pqrDate, setPqrDate] = useState(new Date().toISOString().split('T')[0]);
  const [pwpsNumber, setPwpsNumber] = useState('');
  const [pwpsRevision, setPwpsRevision] = useState('');

  const [weldedTo, setWeldedTo] = useState('');
  const [productForm, setProductForm] = useState('');
  const [specification, setSpecification] = useState('');
  const [groupNo, setGroupNo] = useState('');
  const [diameter, setDiameter] = useState('');
  const [thickness, setThickness] = useState('');
  const [notes, setNotes] = useState('');

  const [jointDesign, setJointDesign] = useState('');
  const [backing, setBacking] = useState('');
  const [retainers, setRetainers] = useState('');
  const [grooveAngle, setGrooveAngle] = useState('');
  const [rootOpening, setRootOpening] = useState('');
  const [rootFace, setRootFace] = useState('');

  const [process1, setProcess1] = useState('');
  const [type1, setType1] = useState('');
  const [process2, setProcess2] = useState('');
  const [type2, setType2] = useState('');

  const [fillerManufacturer, setFillerManufacturer] = useState('');
  const [fillerDesignationType, setFillerDesignationType] = useState('');
  const [fillerDesignation, setFillerDesignation] = useState('');
  const [fillerSize, setFillerSize] = useState('');
  const [depositedThickness, setDepositedThickness] = useState('');
  const [mmaCoating, setMmaCoating] = useState('');

  const [position, setPosition] = useState('');
  const [preheatTemp, setPreheatTemp] = useState('');
  const [interpassTemp, setInterpassTemp] = useState('');

  const [shieldingGas, setShieldingGas] = useState('');
  const [shieldingFlow, setShieldingFlow] = useState('');
  const [shieldingComposition, setShieldingComposition] = useState('');
  const [backingGas, setBackingGas] = useState('');
  const [backingFlow, setBackingFlow] = useState('');
  const [backingComposition, setBackingComposition] = useState('');

  const [fillerSizeRoot, setFillerSizeRoot] = useState('');
  const [fillerSizeHot, setFillerSizeHot] = useState('');
  const [fillerSizeFill, setFillerSizeFill] = useState('');
  const [fillerSizeCap, setFillerSizeCap] = useState('');
  const [tungstenSize, setTungstenSize] = useState('');
  const [dcPulsing, setDcPulsing] = useState('');

  const [weaveType, setWeaveType] = useState('');
  const [maxRunWidth, setMaxRunWidth] = useState('');
  const [multiSinglePass, setMultiSinglePass] = useState('');
  const [closedChamber, setClosedChamber] = useState('');
  const [surfacePrep, setSurfacePrep] = useState('');
  const [interpassCleaning, setInterpassCleaning] = useState('');
  const [backGougingMethod, setBackGougingMethod] = useState('');

  const [approvedJointType, setApprovedJointType] = useState('');
  const [approvedParentMetal, setApprovedParentMetal] = useState('');
  const [approvedThickness, setApprovedThickness] = useState('');
  const [approvedDiameter, setApprovedDiameter] = useState('');
  const [approvedFilletThroat, setApprovedFilletThroat] = useState('');
  const [approvedBranchAngle, setApprovedBranchAngle] = useState('');
  const [approvedPreheat, setApprovedPreheat] = useState('');
  const [approvedInterpass, setApprovedInterpass] = useState('');
  const [approvedPWHT, setApprovedPWHT] = useState('');

  const [approvedProcess, setApprovedProcess] = useState('');
  const [approvedProcessType, setApprovedProcessType] = useState('');
  const [approvedWeldedThickness, setApprovedWeldedThickness] = useState('');
  const [approvedWeldedDiameter, setApprovedWeldedDiameter] = useState('');
  const [approvedFillerType, setApprovedFillerType] = useState('');
  const [approvedShieldingGas, setApprovedShieldingGas] = useState('');
  const [approvedPosition, setApprovedPosition] = useState('');
  const [approvedPreheatTemp, setApprovedPreheatTemp] = useState('');
  const [approvedInterpassTemp, setApprovedInterpassTemp] = useState('');
  const [approvedCurrentPolarity, setApprovedCurrentPolarity] = useState('');
  const [approvedMultiSingle, setApprovedMultiSingle] = useState('');
  const [approvedHeatInput, setApprovedHeatInput] = useState('');
  const [approvedMetalTransfer, setApprovedMetalTransfer] = useState('');
  const [approvedBackingGas, setApprovedBackingGas] = useState('');

  const [visualTest, setVisualTest] = useState('');
  const [ptMpiTest, setPtMpiTest] = useState('');
  const [rtUtTest, setRtUtTest] = useState('');
  const [temperature, setTemperature] = useState('');
  const [examiner, setExaminer] = useState('');
  const [referenceNo, setReferenceNo] = useState('');

  const [tensileData, setTensileData] = useState('');
  const [bendData, setBendData] = useState('');

  const [impactType, setImpactType] = useState('');
  const [impactSize, setImpactSize] = useState('');
  const [impactRequirement, setImpactRequirement] = useState('');
  const [impactWeldMetal, setImpactWeldMetal] = useState('');
  const [impactFL, setImpactFL] = useState('');
  const [impactFL2mm, setImpactFL2mm] = useState('');
  const [impactFL5mm, setImpactFL5mm] = useState('');

  const [macroExamination, setMacroExamination] = useState('');
  const [hardnessTest, setHardnessTest] = useState('');
  const [additionalTests, setAdditionalTests] = useState('');
  const [otherNotes, setOtherNotes] = useState('');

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
    if (enPqrId) loadRecord(enPqrId);
  }, [enPqrId]);

  const loadRecord = async (id: string) => {
    const form = await enPqrOperations.getById(id);
    if (!form) return;
    setExistingId(form.id);
    setPqrNumber(form.pqrNumber || '');
    setPqrRevision(form.pqrRevision || '');
    setPqrDate(form.pqrDate || '');
    setPwpsNumber(form.pwpsNumber || '');
    setPwpsRevision(form.pwpsRevision || '');
    setWeldedTo(form.weldedTo || '');
    setProductForm(form.productForm || '');
    setSpecification(form.specification || '');
    setGroupNo(form.groupNo || '');
    setDiameter(form.diameter || '');
    setThickness(form.thickness || '');
    setNotes(form.notes || '');
    setJointDesign(form.jointDesign || '');
    setBacking(form.backing || '');
    setRetainers(form.retainers || '');
    setGrooveAngle(form.grooveAngle || '');
    setRootOpening(form.rootOpening || '');
    setRootFace(form.rootFace || '');
    setProcess1(form.process1 || '');
    setType1(form.type1 || '');
    setProcess2(form.process2 || '');
    setType2(form.type2 || '');
    setFillerManufacturer(form.fillerManufacturer || '');
    setFillerDesignationType(form.fillerDesignationType || '');
    setFillerDesignation(form.fillerDesignation || '');
    setFillerSize(form.fillerSize || '');
    setDepositedThickness(form.depositedThickness || '');
    setMmaCoating(form.mmaCoating || '');
    setPosition(form.position || '');
    setPreheatTemp(form.preheatTemp || '');
    setInterpassTemp(form.interpassTemp || '');
    setShieldingGas(form.shieldingGas || '');
    setShieldingFlow(form.shieldingFlow || '');
    setShieldingComposition(form.shieldingComposition || '');
    setBackingGas(form.backingGas || '');
    setBackingFlow(form.backingFlow || '');
    setBackingComposition(form.backingComposition || '');
    setFillerSizeRoot(form.fillerSizeRoot || '');
    setFillerSizeHot(form.fillerSizeHot || '');
    setFillerSizeFill(form.fillerSizeFill || '');
    setFillerSizeCap(form.fillerSizeCap || '');
    setTungstenSize(form.tungstenSize || '');
    setDcPulsing(form.dcPulsing || '');
    setWeaveType(form.weaveType || '');
    setMaxRunWidth(form.maxRunWidth || '');
    setMultiSinglePass(form.multiSinglePass || '');
    setClosedChamber(form.closedChamber || '');
    setSurfacePrep(form.surfacePrep || '');
    setInterpassCleaning(form.interpassCleaning || '');
    setBackGougingMethod(form.backGougingMethod || '');
    setApprovedJointType(form.approvedJointType || '');
    setApprovedParentMetal(form.approvedParentMetal || '');
    setApprovedThickness(form.approvedThickness || '');
    setApprovedDiameter(form.approvedDiameter || '');
    setApprovedFilletThroat(form.approvedFilletThroat || '');
    setApprovedBranchAngle(form.approvedBranchAngle || '');
    setApprovedPreheat(form.approvedPreheat || '');
    setApprovedInterpass(form.approvedInterpass || '');
    setApprovedPWHT(form.approvedPWHT || '');
    setApprovedProcess(form.approvedProcess || '');
    setApprovedProcessType(form.approvedProcessType || '');
    setApprovedWeldedThickness(form.approvedWeldedThickness || '');
    setApprovedWeldedDiameter(form.approvedWeldedDiameter || '');
    setApprovedFillerType(form.approvedFillerType || '');
    setApprovedShieldingGas(form.approvedShieldingGas || '');
    setApprovedPosition(form.approvedPosition || '');
    setApprovedPreheatTemp(form.approvedPreheatTemp || '');
    setApprovedInterpassTemp(form.approvedInterpassTemp || '');
    setApprovedCurrentPolarity(form.approvedCurrentPolarity || '');
    setApprovedMultiSingle(form.approvedMultiSingle || '');
    setApprovedHeatInput(form.approvedHeatInput || '');
    setApprovedMetalTransfer(form.approvedMetalTransfer || '');
    setApprovedBackingGas(form.approvedBackingGas || '');
    setVisualTest(form.visualTest || '');
    setPtMpiTest(form.ptMpiTest || '');
    setRtUtTest(form.rtUtTest || '');
    setTemperature(form.temperature || '');
    setExaminer(form.examiner || '');
    setReferenceNo(form.referenceNo || '');
    setTensileData(form.tensileData || '');
    setBendData(form.bendData || '');
    setImpactType(form.impactType || '');
    setImpactSize(form.impactSize || '');
    setImpactRequirement(form.impactRequirement || '');
    setImpactWeldMetal(form.impactWeldMetal || '');
    setImpactFL(form.impactFL || '');
    setImpactFL2mm(form.impactFL2mm || '');
    setImpactFL5mm(form.impactFL5mm || '');
    setMacroExamination(form.macroExamination || '');
    setHardnessTest(form.hardnessTest || '');
    setAdditionalTests(form.additionalTests || '');
    setOtherNotes(form.otherNotes || '');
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

  const handleSave = async () => {
    const data: Record<string, any> = {
      pqrNumber, pqrRevision, pqrDate, pwpsNumber, pwpsRevision,
      weldedTo, productForm, specification, groupNo, diameter, thickness, notes,
      jointDesign, backing, retainers, grooveAngle, rootOpening, rootFace,
      process1, type1, process2, type2,
      fillerManufacturer, fillerDesignationType, fillerDesignation, fillerSize,
      depositedThickness, mmaCoating,
      position, preheatTemp, interpassTemp,
      shieldingGas, shieldingFlow, shieldingComposition,
      backingGas, backingFlow, backingComposition,
      fillerSizeRoot, fillerSizeHot, fillerSizeFill, fillerSizeCap,
      tungstenSize, dcPulsing,
      weaveType, maxRunWidth, multiSinglePass, closedChamber, surfacePrep,
      interpassCleaning, backGougingMethod,
      approvedJointType, approvedParentMetal, approvedThickness, approvedDiameter,
      approvedFilletThroat, approvedBranchAngle, approvedPreheat, approvedInterpass, approvedPWHT,
      approvedProcess, approvedProcessType, approvedWeldedThickness, approvedWeldedDiameter,
      approvedFillerType, approvedShieldingGas, approvedPosition,
      approvedPreheatTemp, approvedInterpassTemp, approvedCurrentPolarity,
      approvedMultiSingle, approvedHeatInput, approvedMetalTransfer, approvedBackingGas,
      visualTest, ptMpiTest, rtUtTest, temperature, examiner, referenceNo,
      tensileData, bendData,
      impactType, impactSize, impactRequirement, impactWeldMetal, impactFL, impactFL2mm, impactFL5mm,
      macroExamination, hardnessTest, additionalTests, otherNotes,
      preparedByName, preparedByTitle, preparedByDate,
      checkedByName, checkedByTitle, checkedByDate,
      approvedByName, approvedByTitle, approvedByDate,
    };

    if (existingId) {
      await enPqrOperations.update(existingId, data);
    } else {
      await enPqrOperations.create(data);
    }
    Alert.alert('Success', 'EN PQR saved successfully');
    navigation.goBack();
  };

  const handlePrint = () => {
    const data: Record<string, any> = {
      pqrNumber, pqrRevision, pqrDate, pwpsNumber, pwpsRevision,
      weldedTo, productForm, specification, groupNo, diameter, thickness, notes,
      jointDesign, backing, retainers, grooveAngle, rootOpening, rootFace,
      process1, type1, process2, type2,
      fillerManufacturer, fillerDesignationType, fillerDesignation, fillerSize,
      depositedThickness, mmaCoating,
      position, preheatTemp, interpassTemp,
      shieldingGas, shieldingFlow, shieldingComposition,
      backingGas, backingFlow, backingComposition,
      fillerSizeRoot, fillerSizeHot, fillerSizeFill, fillerSizeCap,
      tungstenSize, dcPulsing,
      weaveType, maxRunWidth, multiSinglePass, closedChamber, surfacePrep,
      interpassCleaning, backGougingMethod,
      approvedJointType, approvedParentMetal, approvedThickness, approvedDiameter,
      approvedFilletThroat, approvedBranchAngle, approvedPreheat, approvedInterpass, approvedPWHT,
      approvedProcess, approvedProcessType, approvedWeldedThickness, approvedWeldedDiameter,
      approvedFillerType, approvedShieldingGas, approvedPosition,
      approvedPreheatTemp, approvedInterpassTemp, approvedCurrentPolarity,
      approvedMultiSingle, approvedHeatInput, approvedMetalTransfer, approvedBackingGas,
      visualTest, ptMpiTest, rtUtTest, temperature, examiner, referenceNo,
      tensileData, bendData,
      impactType, impactSize, impactRequirement, impactWeldMetal, impactFL, impactFL2mm, impactFL5mm,
      macroExamination, hardnessTest, additionalTests, otherNotes,
      preparedByName, preparedByTitle, preparedByDate,
      checkedByName, checkedByTitle, checkedByDate,
      approvedByName, approvedByTitle, approvedByDate,
    };
    printEnPqr(data);
  };

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <TouchableOpacity style={styles.toolBtn} onPress={handlePrint}>
          <Ionicons name="print" size={20} color={Colors.primary} />
          <Text style={styles.toolBtnText}>Print</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.toolBtn, styles.saveBtn]} onPress={handleSave}>
          <Ionicons name="checkmark-circle" size={20} color={Colors.white} />
          <Text style={[styles.toolBtnText, { color: Colors.white }]}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>WELDING PROCEDURE QUALIFICATION RECORD</Text>
          <Text style={styles.subtitle}>(ISO 15614-1; BS EN ISO 15614-1)</Text>
        </View>

        <Text style={styles.sectionTitle}>HEADER</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>PQR Number</Text>
          <TextInput style={styles.input} value={pqrNumber} onChangeText={setPqrNumber} />
          <Text style={styles.label}>PQR Revision</Text>
          <TextInput style={styles.input} value={pqrRevision} onChangeText={setPqrRevision} />
          <Text style={styles.label}>Date</Text>
          <TextInput style={styles.input} value={pqrDate} onChangeText={setPqrDate} />
          <Text style={styles.label}>PWPS Number</Text>
          <TextInput style={styles.input} value={pwpsNumber} onChangeText={setPwpsNumber} />
          <Text style={styles.label}>PWPS Revision</Text>
          <TextInput style={styles.input} value={pwpsRevision} onChangeText={setPwpsRevision} />
        </View>

        <Text style={styles.sectionTitle}>TEST PIECE MATERIAL</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Welded To</Text>
          <TextInput style={styles.input} value={weldedTo} onChangeText={setWeldedTo} />
          <Text style={styles.label}>Product Form</Text>
          <TextInput style={styles.input} value={productForm} onChangeText={setProductForm} />
          <Text style={styles.label}>Specification</Text>
          <TextInput style={styles.input} value={specification} onChangeText={setSpecification} />
          <Text style={styles.label}>Group No.</Text>
          <TextInput style={styles.input} value={groupNo} onChangeText={setGroupNo} />
          <Text style={styles.label}>Diameter</Text>
          <TextInput style={styles.input} value={diameter} onChangeText={setDiameter} />
          <Text style={styles.label}>Thickness</Text>
          <TextInput style={styles.input} value={thickness} onChangeText={setThickness} />
          <Text style={styles.label}>Notes</Text>
          <TextInput style={styles.input} value={notes} onChangeText={setNotes} multiline />
        </View>

        <Text style={styles.sectionTitle}>JOINT DESIGN</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Select Joint Design from Library</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.jointDesignSelector}>
            {jointDesigns.map(design => (
              <TouchableOpacity
                key={design.id}
                style={[styles.jointDesignChip, selectedJointDesignId === design.id && styles.jointDesignChipActive]}
                onPress={() => {
                  setSelectedJointDesignId(design.id);
                  setJointDesign(design.jointType || '');
                  setBacking(design.backingStrip || '');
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
          <Text style={styles.label}>Joint Design</Text>
          <TextInput style={styles.input} value={jointDesign} onChangeText={setJointDesign} />
          <Text style={styles.label}>Backing</Text>
          <TextInput style={styles.input} value={backing} onChangeText={setBacking} />
          <Text style={styles.label}>Retainers</Text>
          <TextInput style={styles.input} value={retainers} onChangeText={setRetainers} />
          <Text style={styles.label}>Groove Angle</Text>
          <TextInput style={styles.input} value={grooveAngle} onChangeText={setGrooveAngle} />
          <Text style={styles.label}>Root Opening</Text>
          <TextInput style={styles.input} value={rootOpening} onChangeText={setRootOpening} />
          <Text style={styles.label}>Root Face</Text>
          <TextInput style={styles.input} value={rootFace} onChangeText={setRootFace} />
        </View>

        <Text style={styles.sectionTitle}>WELDING PROCESS</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Process 1</Text>
          <TextInput style={styles.input} value={process1} onChangeText={setProcess1} />
          <Text style={styles.label}>Type 1</Text>
          <TextInput style={styles.input} value={type1} onChangeText={setType1} />
          <Text style={styles.label}>Process 2</Text>
          <TextInput style={styles.input} value={process2} onChangeText={setProcess2} />
          <Text style={styles.label}>Type 2</Text>
          <TextInput style={styles.input} value={type2} onChangeText={setType2} />
        </View>

        <Text style={styles.sectionTitle}>FILLER METALS</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Manufacturer</Text>
          <TextInput style={styles.input} value={fillerManufacturer} onChangeText={setFillerManufacturer} />
          <Text style={styles.label}>Designation Type</Text>
          <TextInput style={styles.input} value={fillerDesignationType} onChangeText={setFillerDesignationType} />
          <Text style={styles.label}>Designation</Text>
          <TextInput style={styles.input} value={fillerDesignation} onChangeText={setFillerDesignation} />
          <Text style={styles.label}>Size</Text>
          <TextInput style={styles.input} value={fillerSize} onChangeText={setFillerSize} />
          <Text style={styles.label}>Deposited Thickness</Text>
          <TextInput style={styles.input} value={depositedThickness} onChangeText={setDepositedThickness} />
          <Text style={styles.label}>MMA Coating</Text>
          <TextInput style={styles.input} value={mmaCoating} onChangeText={setMmaCoating} />
        </View>

        <Text style={styles.sectionTitle}>POSITION & PREHEAT</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Position</Text>
          <TextInput style={styles.input} value={position} onChangeText={setPosition} />
          <Text style={styles.label}>Preheat Temperature</Text>
          <TextInput style={styles.input} value={preheatTemp} onChangeText={setPreheatTemp} />
          <Text style={styles.label}>Interpass Temperature</Text>
          <TextInput style={styles.input} value={interpassTemp} onChangeText={setInterpassTemp} />
        </View>

        <Text style={styles.sectionTitle}>GAS</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Shielding Gas</Text>
          <TextInput style={styles.input} value={shieldingGas} onChangeText={setShieldingGas} />
          <Text style={styles.label}>Shielding Flow</Text>
          <TextInput style={styles.input} value={shieldingFlow} onChangeText={setShieldingFlow} />
          <Text style={styles.label}>Shielding Composition</Text>
          <TextInput style={styles.input} value={shieldingComposition} onChangeText={setShieldingComposition} />
          <Text style={styles.label}>Backing Gas</Text>
          <TextInput style={styles.input} value={backingGas} onChangeText={setBackingGas} />
          <Text style={styles.label}>Backing Flow</Text>
          <TextInput style={styles.input} value={backingFlow} onChangeText={setBackingFlow} />
          <Text style={styles.label}>Backing Composition</Text>
          <TextInput style={styles.input} value={backingComposition} onChangeText={setBackingComposition} />
        </View>

        <Text style={styles.sectionTitle}>ELECTRICAL</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Filler Size (Root)</Text>
          <TextInput style={styles.input} value={fillerSizeRoot} onChangeText={setFillerSizeRoot} />
          <Text style={styles.label}>Filler Size (Hot)</Text>
          <TextInput style={styles.input} value={fillerSizeHot} onChangeText={setFillerSizeHot} />
          <Text style={styles.label}>Filler Size (Fill)</Text>
          <TextInput style={styles.input} value={fillerSizeFill} onChangeText={setFillerSizeFill} />
          <Text style={styles.label}>Filler Size (Cap)</Text>
          <TextInput style={styles.input} value={fillerSizeCap} onChangeText={setFillerSizeCap} />
          <Text style={styles.label}>Tungsten Size</Text>
          <TextInput style={styles.input} value={tungstenSize} onChangeText={setTungstenSize} />
          <Text style={styles.label}>DC Pulsing</Text>
          <TextInput style={styles.input} value={dcPulsing} onChangeText={setDcPulsing} />
        </View>

        <Text style={styles.sectionTitle}>TECHNIQUE</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Weave Type</Text>
          <TextInput style={styles.input} value={weaveType} onChangeText={setWeaveType} />
          <Text style={styles.label}>Max Run Width</Text>
          <TextInput style={styles.input} value={maxRunWidth} onChangeText={setMaxRunWidth} />
          <Text style={styles.label}>Multi/Single Pass</Text>
          <TextInput style={styles.input} value={multiSinglePass} onChangeText={setMultiSinglePass} />
          <Text style={styles.label}>Closed Chamber</Text>
          <TextInput style={styles.input} value={closedChamber} onChangeText={setClosedChamber} />
          <Text style={styles.label}>Surface Prep</Text>
          <TextInput style={styles.input} value={surfacePrep} onChangeText={setSurfacePrep} />
          <Text style={styles.label}>Interpass Cleaning</Text>
          <TextInput style={styles.input} value={interpassCleaning} onChangeText={setInterpassCleaning} />
          <Text style={styles.label}>Back Gouging Method</Text>
          <TextInput style={styles.input} value={backGougingMethod} onChangeText={setBackGougingMethod} />
        </View>

        <Text style={styles.sectionTitle}>EXTENT OF APPROVAL</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Approved Joint Type</Text>
          <TextInput style={styles.input} value={approvedJointType} onChangeText={setApprovedJointType} multiline />
          <Text style={styles.label}>Approved Parent Metal</Text>
          <TextInput style={styles.input} value={approvedParentMetal} onChangeText={setApprovedParentMetal} />
          <Text style={styles.label}>Approved Thickness</Text>
          <TextInput style={styles.input} value={approvedThickness} onChangeText={setApprovedThickness} />
          <Text style={styles.label}>Approved Diameter</Text>
          <TextInput style={styles.input} value={approvedDiameter} onChangeText={setApprovedDiameter} />
          <Text style={styles.label}>Approved Fillet Throat</Text>
          <TextInput style={styles.input} value={approvedFilletThroat} onChangeText={setApprovedFilletThroat} />
          <Text style={styles.label}>Approved Branch Angle</Text>
          <TextInput style={styles.input} value={approvedBranchAngle} onChangeText={setApprovedBranchAngle} />
          <Text style={styles.label}>Approved Preheat</Text>
          <TextInput style={styles.input} value={approvedPreheat} onChangeText={setApprovedPreheat} />
          <Text style={styles.label}>Approved Interpass</Text>
          <TextInput style={styles.input} value={approvedInterpass} onChangeText={setApprovedInterpass} />
          <Text style={styles.label}>Approved PWHT</Text>
          <TextInput style={styles.input} value={approvedPWHT} onChangeText={setApprovedPWHT} />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Approved Process</Text>
          <TextInput style={styles.input} value={approvedProcess} onChangeText={setApprovedProcess} />
          <Text style={styles.label}>Approved Process Type</Text>
          <TextInput style={styles.input} value={approvedProcessType} onChangeText={setApprovedProcessType} />
          <Text style={styles.label}>Approved Welded Thickness</Text>
          <TextInput style={styles.input} value={approvedWeldedThickness} onChangeText={setApprovedWeldedThickness} />
          <Text style={styles.label}>Approved Welded Diameter</Text>
          <TextInput style={styles.input} value={approvedWeldedDiameter} onChangeText={setApprovedWeldedDiameter} />
          <Text style={styles.label}>Approved Filler Type</Text>
          <TextInput style={styles.input} value={approvedFillerType} onChangeText={setApprovedFillerType} />
          <Text style={styles.label}>Approved Shielding Gas</Text>
          <TextInput style={styles.input} value={approvedShieldingGas} onChangeText={setApprovedShieldingGas} />
          <Text style={styles.label}>Approved Position</Text>
          <TextInput style={styles.input} value={approvedPosition} onChangeText={setApprovedPosition} />
          <Text style={styles.label}>Approved Preheat Temp</Text>
          <TextInput style={styles.input} value={approvedPreheatTemp} onChangeText={setApprovedPreheatTemp} />
          <Text style={styles.label}>Approved Interpass Temp</Text>
          <TextInput style={styles.input} value={approvedInterpassTemp} onChangeText={setApprovedInterpassTemp} />
          <Text style={styles.label}>Approved Current Polarity</Text>
          <TextInput style={styles.input} value={approvedCurrentPolarity} onChangeText={setApprovedCurrentPolarity} />
          <Text style={styles.label}>Approved Multi/Single</Text>
          <TextInput style={styles.input} value={approvedMultiSingle} onChangeText={setApprovedMultiSingle} />
          <Text style={styles.label}>Approved Heat Input</Text>
          <TextInput style={styles.input} value={approvedHeatInput} onChangeText={setApprovedHeatInput} />
          <Text style={styles.label}>Approved Metal Transfer</Text>
          <TextInput style={styles.input} value={approvedMetalTransfer} onChangeText={setApprovedMetalTransfer} />
          <Text style={styles.label}>Approved Backing Gas</Text>
          <TextInput style={styles.input} value={approvedBackingGas} onChangeText={setApprovedBackingGas} />
        </View>

        <Text style={styles.sectionTitle}>TEST RESULTS</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Visual Test</Text>
          <TextInput style={styles.input} value={visualTest} onChangeText={setVisualTest} />
          <Text style={styles.label}>PT / MPI Test</Text>
          <TextInput style={styles.input} value={ptMpiTest} onChangeText={setPtMpiTest} />
          <Text style={styles.label}>RT / UT Test</Text>
          <TextInput style={styles.input} value={rtUtTest} onChangeText={setRtUtTest} />
          <Text style={styles.label}>Temperature</Text>
          <TextInput style={styles.input} value={temperature} onChangeText={setTemperature} />
          <Text style={styles.label}>Examiner</Text>
          <TextInput style={styles.input} value={examiner} onChangeText={setExaminer} />
          <Text style={styles.label}>Reference No.</Text>
          <TextInput style={styles.input} value={referenceNo} onChangeText={setReferenceNo} />
        </View>

        <Text style={styles.sectionTitle}>TENSILE & BEND TESTS</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Tensile Data</Text>
          <TextInput style={[styles.input, styles.textArea]} value={tensileData} onChangeText={setTensileData} multiline numberOfLines={4} />
          <Text style={styles.label}>Bend Data</Text>
          <TextInput style={[styles.input, styles.textArea]} value={bendData} onChangeText={setBendData} multiline numberOfLines={4} />
        </View>

        <Text style={styles.sectionTitle}>IMPACT TEST</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Impact Type</Text>
          <TextInput style={styles.input} value={impactType} onChangeText={setImpactType} />
          <Text style={styles.label}>Impact Size</Text>
          <TextInput style={styles.input} value={impactSize} onChangeText={setImpactSize} />
          <Text style={styles.label}>Impact Requirement</Text>
          <TextInput style={styles.input} value={impactRequirement} onChangeText={setImpactRequirement} />
          <Text style={styles.label}>Weld Metal</Text>
          <TextInput style={styles.input} value={impactWeldMetal} onChangeText={setImpactWeldMetal} multiline />
          <Text style={styles.label}>FL</Text>
          <TextInput style={styles.input} value={impactFL} onChangeText={setImpactFL} multiline />
          <Text style={styles.label}>FL 2mm</Text>
          <TextInput style={styles.input} value={impactFL2mm} onChangeText={setImpactFL2mm} multiline />
          <Text style={styles.label}>FL 5mm</Text>
          <TextInput style={styles.input} value={impactFL5mm} onChangeText={setImpactFL5mm} multiline />
        </View>

        <Text style={styles.sectionTitle}>ADDITIONAL TESTS</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Macro Examination</Text>
          <TextInput style={styles.input} value={macroExamination} onChangeText={setMacroExamination} />
          <Text style={styles.label}>Hardness Test</Text>
          <TextInput style={styles.input} value={hardnessTest} onChangeText={setHardnessTest} />
          <Text style={styles.label}>Additional Tests</Text>
          <TextInput style={styles.input} value={additionalTests} onChangeText={setAdditionalTests} multiline />
          <Text style={styles.label}>Other Notes</Text>
          <TextInput style={[styles.input, styles.textArea]} value={otherNotes} onChangeText={setOtherNotes} multiline numberOfLines={3} />
        </View>

        <Text style={styles.sectionTitle}>APPROVAL</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Prepared By</Text>
          <TextInput style={styles.input} value={preparedByName} onChangeText={setPreparedByName} placeholder="Name" />
          <TextInput style={styles.input} value={preparedByTitle} onChangeText={setPreparedByTitle} placeholder="Title" />
          <TextInput style={styles.input} value={preparedByDate} onChangeText={setPreparedByDate} placeholder="Date" />
          <Text style={styles.label}>Checked By</Text>
          <TextInput style={styles.input} value={checkedByName} onChangeText={setCheckedByName} placeholder="Name" />
          <TextInput style={styles.input} value={checkedByTitle} onChangeText={setCheckedByTitle} placeholder="Title" />
          <TextInput style={styles.input} value={checkedByDate} onChangeText={setCheckedByDate} placeholder="Date" />
          <Text style={styles.label}>Approved By</Text>
          <TextInput style={styles.input} value={approvedByName} onChangeText={setApprovedByName} placeholder="Name" />
          <TextInput style={styles.input} value={approvedByTitle} onChangeText={setApprovedByTitle} placeholder="Title" />
          <TextInput style={styles.input} value={approvedByDate} onChangeText={setApprovedByDate} placeholder="Date" />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  toolbar: {
    flexDirection: 'row', justifyContent: 'flex-end', padding: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
    gap: Spacing.sm,
  },
  toolBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingVertical: 8, paddingHorizontal: 12, borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
  },
  toolBtnText: { fontSize: 14, color: Colors.primary },
  saveBtn: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.md, flexGrow: 1, paddingBottom: 60 },
  header: { alignItems: 'center', marginBottom: Spacing.lg, paddingBottom: Spacing.md, borderBottomWidth: 2, borderBottomColor: Colors.primary },
  title: { fontSize: 20, fontWeight: 'bold', color: Colors.primary, textAlign: 'center' },
  subtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
  sectionTitle: {
    fontSize: 13, fontWeight: '700', color: Colors.white, backgroundColor: Colors.primary,
    paddingVertical: 6, paddingHorizontal: Spacing.md, marginTop: Spacing.lg, marginBottom: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  formGroup: { backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: BorderRadius.md },
  label: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, marginTop: Spacing.sm, marginBottom: 4 },
  input: {
    borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.sm,
    padding: 10, fontSize: 14, backgroundColor: Colors.background, color: Colors.text,
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  jointDesignSelector: { maxHeight: 50, marginBottom: Spacing.sm },
  jointDesignChip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    backgroundColor: Colors.background, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.border, marginRight: Spacing.sm,
  },
  jointDesignChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  jointDesignChipText: { fontSize: 12, color: Colors.text },
  jointDesignChipTextActive: { color: Colors.white },
});
