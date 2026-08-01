import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { enWqtOperations } from '../database/operations';
import { printEnWqt } from '../utils/printUtils';

type Nav = any;
type Route = RouteProp<RootStackParamList, 'ENWQT'>;

export default function ENWQTFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { enWqtId } = route.params || {};
  const [existingId, setExistingId] = useState<string | null>(null);

  const [certificateNo, setCertificateNo] = useState('');
  const [dateOfWelding, setDateOfWelding] = useState(new Date().toISOString().split('T')[0]);
  const [testStandard, setTestStandard] = useState('EN ISO 9606-1');
  const [testLevel, setTestLevel] = useState('');

  const [welderName, setWelderName] = useState('');
  const [welderIdNo, setWelderIdNo] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [employer, setEmployer] = useState('');

  const [productForm, setProductForm] = useState('');
  const [materialType, setMaterialType] = useState('');
  const [materialGroup, setMaterialGroup] = useState('');
  const [materialSpec, setMaterialSpec] = useState('');
  const [testPieceDimensions, setTestPieceDimensions] = useState('');
  const [jointType, setJointType] = useState('');
  const [weldType, setWeldType] = useState('');
  const [weldingProcess, setWeldingProcess] = useState('');

  const [backing, setBacking] = useState('');
  const [grooveAngle, setGrooveAngle] = useState('');
  const [rootOpening, setRootOpening] = useState('');
  const [rootFace, setRootFace] = useState('');

  const [fillerMetalRoot, setFillerMetalRoot] = useState('');
  const [fillerMetalFill, setFillerMetalFill] = useState('');
  const [fillerMetalCap, setFillerMetalCap] = useState('');
  const [shieldingGasRoot, setShieldingGasRoot] = useState('');
  const [shieldingGasFillCap, setShieldingGasFillCap] = useState('');

  const [weldingPosition, setWeldingPosition] = useState('');

  const [rootProcess, setRootProcess] = useState('');
  const [rootFillerClass, setRootFillerClass] = useState('');
  const [rootFillerDia, setRootFillerDia] = useState('');
  const [rootCurrentPolarity, setRootCurrentPolarity] = useState('');
  const [rootAmps, setRootAmps] = useState('');
  const [rootVolts, setRootVolts] = useState('');
  const [rootSpeed, setRootSpeed] = useState('');
  const [rootHeatInput, setRootHeatInput] = useState('');
  const [rootKFactor, setRootKFactor] = useState('');

  const [hotProcess, setHotProcess] = useState('');
  const [hotFillerClass, setHotFillerClass] = useState('');
  const [hotFillerDia, setHotFillerDia] = useState('');
  const [hotCurrentPolarity, setHotCurrentPolarity] = useState('');
  const [hotAmps, setHotAmps] = useState('');
  const [hotVolts, setHotVolts] = useState('');
  const [hotSpeed, setHotSpeed] = useState('');
  const [hotHeatInput, setHotHeatInput] = useState('');
  const [hotKFactor, setHotKFactor] = useState('');

  const [fillProcess, setFillProcess] = useState('');
  const [fillFillerClass, setFillFillerClass] = useState('');
  const [fillFillerDia, setFillFillerDia] = useState('');
  const [fillCurrentPolarity, setFillCurrentPolarity] = useState('');
  const [fillAmps, setFillAmps] = useState('');
  const [fillVolts, setFillVolts] = useState('');
  const [fillSpeed, setFillSpeed] = useState('');
  const [fillHeatInput, setFillHeatInput] = useState('');
  const [fillKFactor, setFillKFactor] = useState('');

  const [capProcess, setCapProcess] = useState('');
  const [capFillerClass, setCapFillerClass] = useState('');
  const [capFillerDia, setCapFillerDia] = useState('');
  const [capCurrentPolarity, setCapCurrentPolarity] = useState('');
  const [capAmps, setCapAmps] = useState('');
  const [capVolts, setCapVolts] = useState('');
  const [capSpeed, setCapSpeed] = useState('');
  const [capHeatInput, setCapHeatInput] = useState('');
  const [capKFactor, setCapKFactor] = useState('');

  const [preheatTemp, setPreheatTemp] = useState('');
  const [interpassTemp, setInterpassTemp] = useState('');

  const [tungstenType, setTungstenType] = useState('');
  const [tungstenSize, setTungstenSize] = useState('');

  const [weldingTechnique, setWeldingTechnique] = useState('');
  const [weaveOrStringer, setWeaveOrStringer] = useState('');
  const [maxWeaveWidth, setMaxWeaveWidth] = useState('');
  const [cleaningMethod, setCleaningMethod] = useState('');
  const [backGouging, setBackGouging] = useState('');
  const [surfacePrep, setSurfacePrep] = useState('');
  const [multiSinglePass, setMultiSinglePass] = useState('');
  const [closedChamber, setClosedChamber] = useState('');

  const [visualInspection, setVisualInspection] = useState('');
  const [visualRemarks, setVisualRemarks] = useState('');
  const [ptMpiTest, setPtMpiTest] = useState('');
  const [ptMpiRemarks, setPtMpiRemarks] = useState('');
  const [rtUtTest, setRtUtTest] = useState('');
  const [rtUtRemarks, setRtUtRemarks] = useState('');
  const [rtUtReferenceNo, setRtUtReferenceNo] = useState('');

  const [bendTestType, setBendTestType] = useState('');
  const [bendTestResult, setBendTestResult] = useState('');
  const [bendTestFormerDiameter, setBendTestFormerDiameter] = useState('');
  const [bendTestAngle, setBendTestAngle] = useState('');
  const [bendTestRemarks, setBendTestRemarks] = useState('');
  const [bendSpecimen1, setBendSpecimen1] = useState('');
  const [bendSpecimen2, setBendSpecimen2] = useState('');
  const [bendSpecimen3, setBendSpecimen3] = useState('');
  const [bendSpecimen4, setBendSpecimen4] = useState('');

  const [fractureTest, setFractureTest] = useState('');
  const [fractureRemarks, setFractureRemarks] = useState('');
  const [macroscopicExam, setMacroscopicExam] = useState('');
  const [macroscopicRemarks, setMacroscopicRemarks] = useState('');
  const [hardnessTest, setHardnessTest] = useState('');
  const [hardnessRemarks, setHardnessRemarks] = useState('');
  const [tensileTest, setTensileTest] = useState('');
  const [tensileRemarks, setTensileRemarks] = useState('');
  const [otherTests, setOtherTests] = useState('');
  const [otherRemarks, setOtherRemarks] = useState('');

  const [overallResult, setOverallResult] = useState('');
  const [remarks, setRemarks] = useState('');

  const [testedByName, setTestedByName] = useState('');
  const [testedByTitle, setTestedByTitle] = useState('');
  const [testedByDate, setTestedByDate] = useState(new Date().toISOString().split('T')[0]);
  const [witnessedByName, setWitnessedByName] = useState('');
  const [witnessedByTitle, setWitnessedByTitle] = useState('');
  const [witnessedByDate, setWitnessedByDate] = useState('');
  const [approvedByName, setApprovedByName] = useState('');
  const [approvedByTitle, setApprovedByTitle] = useState('');
  const [approvedByDate, setApprovedByDate] = useState('');

  useEffect(() => {
    if (enWqtId) loadRecord(enWqtId);
  }, [enWqtId]);

  const loadRecord = async (id: string) => {
    const form = await enWqtOperations.getById(id);
    if (!form) return;
    setExistingId(form.id);
    setCertificateNo(form.certificateNo || '');
    setDateOfWelding(form.dateOfWelding || '');
    setTestStandard(form.testStandard || 'EN ISO 9606-1');
    setTestLevel(form.testLevel || '');
    setWelderName(form.welderName || '');
    setWelderIdNo(form.welderIdNo || '');
    setDateOfBirth(form.dateOfBirth || '');
    setEmployer(form.employer || '');
    setProductForm(form.productForm || '');
    setMaterialType(form.materialType || '');
    setMaterialGroup(form.materialGroup || '');
    setMaterialSpec(form.materialSpec || '');
    setTestPieceDimensions(form.testPieceDimensions || '');
    setJointType(form.jointType || '');
    setWeldType(form.weldType || '');
    setWeldingProcess(form.weldingProcess || '');
    setBacking(form.backing || '');
    setGrooveAngle(form.grooveAngle || '');
    setRootOpening(form.rootOpening || '');
    setRootFace(form.rootFace || '');
    setFillerMetalRoot(form.fillerMetalRoot || '');
    setFillerMetalFill(form.fillerMetalFill || '');
    setFillerMetalCap(form.fillerMetalCap || '');
    setShieldingGasRoot(form.shieldingGasRoot || '');
    setShieldingGasFillCap(form.shieldingGasFillCap || '');
    setWeldingPosition(form.weldingPosition || '');
    setRootProcess(form.rootProcess || '');
    setRootFillerClass(form.rootFillerClass || '');
    setRootFillerDia(form.rootFillerDia || '');
    setRootCurrentPolarity(form.rootCurrentPolarity || '');
    setRootAmps(form.rootAmps || '');
    setRootVolts(form.rootVolts || '');
    setRootSpeed(form.rootSpeed || '');
    setRootHeatInput(form.rootHeatInput || '');
    setRootKFactor(form.rootKFactor || '');
    setHotProcess(form.hotProcess || '');
    setHotFillerClass(form.hotFillerClass || '');
    setHotFillerDia(form.hotFillerDia || '');
    setHotCurrentPolarity(form.hotCurrentPolarity || '');
    setHotAmps(form.hotAmps || '');
    setHotVolts(form.hotVolts || '');
    setHotSpeed(form.hotSpeed || '');
    setHotHeatInput(form.hotHeatInput || '');
    setHotKFactor(form.hotKFactor || '');
    setFillProcess(form.fillProcess || '');
    setFillFillerClass(form.fillFillerClass || '');
    setFillFillerDia(form.fillFillerDia || '');
    setFillCurrentPolarity(form.fillCurrentPolarity || '');
    setFillAmps(form.fillAmps || '');
    setFillVolts(form.fillVolts || '');
    setFillSpeed(form.fillSpeed || '');
    setFillHeatInput(form.fillHeatInput || '');
    setFillKFactor(form.fillKFactor || '');
    setCapProcess(form.capProcess || '');
    setCapFillerClass(form.capFillerClass || '');
    setCapFillerDia(form.capFillerDia || '');
    setCapCurrentPolarity(form.capCurrentPolarity || '');
    setCapAmps(form.capAmps || '');
    setCapVolts(form.capVolts || '');
    setCapSpeed(form.capSpeed || '');
    setCapHeatInput(form.capHeatInput || '');
    setCapKFactor(form.capKFactor || '');
    setPreheatTemp(form.preheatTemp || '');
    setInterpassTemp(form.interpassTemp || '');
    setTungstenType(form.tungstenType || '');
    setTungstenSize(form.tungstenSize || '');
    setWeldingTechnique(form.weldingTechnique || '');
    setWeaveOrStringer(form.weaveOrStringer || '');
    setMaxWeaveWidth(form.maxWeaveWidth || '');
    setCleaningMethod(form.cleaningMethod || '');
    setBackGouging(form.backGouging || '');
    setSurfacePrep(form.surfacePrep || '');
    setMultiSinglePass(form.multiSinglePass || '');
    setClosedChamber(form.closedChamber || '');
    setVisualInspection(form.visualInspection || '');
    setVisualRemarks(form.visualRemarks || '');
    setPtMpiTest(form.ptMpiTest || '');
    setPtMpiRemarks(form.ptMpiRemarks || '');
    setRtUtTest(form.rtUtTest || '');
    setRtUtRemarks(form.rtUtRemarks || '');
    setRtUtReferenceNo(form.rtUtReferenceNo || '');
    setBendTestType(form.bendTestType || '');
    setBendTestResult(form.bendTestResult || '');
    setBendTestFormerDiameter(form.bendTestFormerDiameter || '');
    setBendTestAngle(form.bendTestAngle || '');
    setBendTestRemarks(form.bendTestRemarks || '');
    setBendSpecimen1(form.bendSpecimen1 || '');
    setBendSpecimen2(form.bendSpecimen2 || '');
    setBendSpecimen3(form.bendSpecimen3 || '');
    setBendSpecimen4(form.bendSpecimen4 || '');
    setFractureTest(form.fractureTest || '');
    setFractureRemarks(form.fractureRemarks || '');
    setMacroscopicExam(form.macroscopicExam || '');
    setMacroscopicRemarks(form.macroscopicRemarks || '');
    setHardnessTest(form.hardnessTest || '');
    setHardnessRemarks(form.hardnessRemarks || '');
    setTensileTest(form.tensileTest || '');
    setTensileRemarks(form.tensileRemarks || '');
    setOtherTests(form.otherTests || '');
    setOtherRemarks(form.otherRemarks || '');
    setOverallResult(form.overallResult || '');
    setRemarks(form.remarks || '');
    setTestedByName(form.testedByName || '');
    setTestedByTitle(form.testedByTitle || '');
    setTestedByDate(form.testedByDate || '');
    setWitnessedByName(form.witnessedByName || '');
    setWitnessedByTitle(form.witnessedByTitle || '');
    setWitnessedByDate(form.witnessedByDate || '');
    setApprovedByName(form.approvedByName || '');
    setApprovedByTitle(form.approvedByTitle || '');
    setApprovedByDate(form.approvedByDate || '');
  };

  const handleSave = async () => {
    const data: Record<string, any> = {
      certificateNo, dateOfWelding, testStandard, testLevel,
      welderName, welderIdNo, dateOfBirth, employer,
      productForm, materialType, materialGroup, materialSpec,
      testPieceDimensions, jointType, weldType, weldingProcess,
      backing, grooveAngle, rootOpening, rootFace,
      fillerMetalRoot, fillerMetalFill, fillerMetalCap,
      shieldingGasRoot, shieldingGasFillCap,
      weldingPosition,
      rootProcess, rootFillerClass, rootFillerDia, rootCurrentPolarity,
      rootAmps, rootVolts, rootSpeed, rootHeatInput, rootKFactor,
      hotProcess, hotFillerClass, hotFillerDia, hotCurrentPolarity,
      hotAmps, hotVolts, hotSpeed, hotHeatInput, hotKFactor,
      fillProcess, fillFillerClass, fillFillerDia, fillCurrentPolarity,
      fillAmps, fillVolts, fillSpeed, fillHeatInput, fillKFactor,
      capProcess, capFillerClass, capFillerDia, capCurrentPolarity,
      capAmps, capVolts, capSpeed, capHeatInput, capKFactor,
      preheatTemp, interpassTemp,
      tungstenType, tungstenSize,
      weldingTechnique, weaveOrStringer, maxWeaveWidth,
      cleaningMethod, backGouging, surfacePrep, multiSinglePass, closedChamber,
      visualInspection, visualRemarks,
      ptMpiTest, ptMpiRemarks,
      rtUtTest, rtUtRemarks, rtUtReferenceNo,
      bendTestType, bendTestResult, bendTestFormerDiameter,
      bendTestAngle, bendTestRemarks,
      bendSpecimen1, bendSpecimen2, bendSpecimen3, bendSpecimen4,
      fractureTest, fractureRemarks,
      macroscopicExam, macroscopicRemarks,
      hardnessTest, hardnessRemarks,
      tensileTest, tensileRemarks,
      otherTests, otherRemarks,
      overallResult, remarks,
      testedByName, testedByTitle, testedByDate,
      witnessedByName, witnessedByTitle, witnessedByDate,
      approvedByName, approvedByTitle, approvedByDate,
    };

    if (existingId) {
      await enWqtOperations.update(existingId, data);
    } else {
      await enWqtOperations.create(data);
    }
    Alert.alert('Success', 'EN WQT saved successfully');
    navigation.goBack();
  };

  const handlePrint = () => {
    const data: Record<string, any> = {
      certificateNo, dateOfWelding, testStandard, testLevel,
      welderName, welderIdNo, dateOfBirth, employer,
      productForm, materialType, materialGroup, materialSpec,
      testPieceDimensions, jointType, weldType, weldingProcess,
      backing, grooveAngle, rootOpening, rootFace,
      fillerMetalRoot, fillerMetalFill, fillerMetalCap,
      shieldingGasRoot, shieldingGasFillCap,
      weldingPosition,
      rootProcess, rootFillerClass, rootFillerDia, rootCurrentPolarity,
      rootAmps, rootVolts, rootSpeed, rootHeatInput, rootKFactor,
      hotProcess, hotFillerClass, hotFillerDia, hotCurrentPolarity,
      hotAmps, hotVolts, hotSpeed, hotHeatInput, hotKFactor,
      fillProcess, fillFillerClass, fillFillerDia, fillCurrentPolarity,
      fillAmps, fillVolts, fillSpeed, fillHeatInput, fillKFactor,
      capProcess, capFillerClass, capFillerDia, capCurrentPolarity,
      capAmps, capVolts, capSpeed, capHeatInput, capKFactor,
      preheatTemp, interpassTemp,
      tungstenType, tungstenSize,
      weldingTechnique, weaveOrStringer, maxWeaveWidth,
      cleaningMethod, backGouging, surfacePrep, multiSinglePass, closedChamber,
      visualInspection, visualRemarks,
      ptMpiTest, ptMpiRemarks,
      rtUtTest, rtUtRemarks, rtUtReferenceNo,
      bendTestType, bendTestResult, bendTestFormerDiameter,
      bendTestAngle, bendTestRemarks,
      bendSpecimen1, bendSpecimen2, bendSpecimen3, bendSpecimen4,
      fractureTest, fractureRemarks,
      macroscopicExam, macroscopicRemarks,
      hardnessTest, hardnessRemarks,
      tensileTest, tensileRemarks,
      otherTests, otherRemarks,
      overallResult, remarks,
      testedByName, testedByTitle, testedByDate,
      witnessedByName, witnessedByTitle, witnessedByDate,
      approvedByName, approvedByTitle, approvedByDate,
    };
    printEnWqt(data);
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
          <Text style={styles.title}>WELDER QUALIFICATION TEST</Text>
          <Text style={styles.subtitle}>(EN ISO 9606-1)</Text>
        </View>

        <Text style={styles.sectionTitle}>CERTIFICATE INFO</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Certificate No.</Text>
          <TextInput style={styles.input} value={certificateNo} onChangeText={setCertificateNo} />
          <Text style={styles.label}>Date of Welding</Text>
          <TextInput style={styles.input} value={dateOfWelding} onChangeText={setDateOfWelding} />
          <Text style={styles.label}>Test Standard</Text>
          <TextInput style={styles.input} value={testStandard} onChangeText={setTestStandard} />
          <Text style={styles.label}>Test Level</Text>
          <TextInput style={styles.input} value={testLevel} onChangeText={setTestLevel} />
        </View>

        <Text style={styles.sectionTitle}>WELDER INFORMATION</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Welder Name</Text>
          <TextInput style={styles.input} value={welderName} onChangeText={setWelderName} />
          <Text style={styles.label}>Welder ID No.</Text>
          <TextInput style={styles.input} value={welderIdNo} onChangeText={setWelderIdNo} />
          <Text style={styles.label}>Date of Birth</Text>
          <TextInput style={styles.input} value={dateOfBirth} onChangeText={setDateOfBirth} />
          <Text style={styles.label}>Employer</Text>
          <TextInput style={styles.input} value={employer} onChangeText={setEmployer} />
        </View>

        <Text style={styles.sectionTitle}>TEST PIECE DETAILS</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Product Form</Text>
          <TextInput style={styles.input} value={productForm} onChangeText={setProductForm} />
          <Text style={styles.label}>Material Type</Text>
          <TextInput style={styles.input} value={materialType} onChangeText={setMaterialType} />
          <Text style={styles.label}>Material Group</Text>
          <TextInput style={styles.input} value={materialGroup} onChangeText={setMaterialGroup} />
          <Text style={styles.label}>Material Specification</Text>
          <TextInput style={styles.input} value={materialSpec} onChangeText={setMaterialSpec} />
          <Text style={styles.label}>Test Piece Dimensions</Text>
          <TextInput style={styles.input} value={testPieceDimensions} onChangeText={setTestPieceDimensions} />
          <Text style={styles.label}>Joint Type</Text>
          <TextInput style={styles.input} value={jointType} onChangeText={setJointType} />
          <Text style={styles.label}>Weld Type</Text>
          <TextInput style={styles.input} value={weldType} onChangeText={setWeldType} />
          <Text style={styles.label}>Welding Process</Text>
          <TextInput style={styles.input} value={weldingProcess} onChangeText={setWeldingProcess} />
        </View>

        <Text style={styles.sectionTitle}>JOINT DESIGN</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Backing</Text>
          <TextInput style={styles.input} value={backing} onChangeText={setBacking} />
          <Text style={styles.label}>Groove Angle</Text>
          <TextInput style={styles.input} value={grooveAngle} onChangeText={setGrooveAngle} />
          <Text style={styles.label}>Root Opening</Text>
          <TextInput style={styles.input} value={rootOpening} onChangeText={setRootOpening} />
          <Text style={styles.label}>Root Face</Text>
          <TextInput style={styles.input} value={rootFace} onChangeText={setRootFace} />
        </View>

        <Text style={styles.sectionTitle}>FILLER METALS</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Filler Metal (Root)</Text>
          <TextInput style={styles.input} value={fillerMetalRoot} onChangeText={setFillerMetalRoot} />
          <Text style={styles.label}>Filler Metal (Fill)</Text>
          <TextInput style={styles.input} value={fillerMetalFill} onChangeText={setFillerMetalFill} />
          <Text style={styles.label}>Filler Metal (Cap)</Text>
          <TextInput style={styles.input} value={fillerMetalCap} onChangeText={setFillerMetalCap} />
          <Text style={styles.label}>Shielding Gas (Root)</Text>
          <TextInput style={styles.input} value={shieldingGasRoot} onChangeText={setShieldingGasRoot} />
          <Text style={styles.label}>Shielding Gas (Fill/Cap)</Text>
          <TextInput style={styles.input} value={shieldingGasFillCap} onChangeText={setShieldingGasFillCap} />
        </View>

        <Text style={styles.sectionTitle}>WELDING POSITION</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Welding Position</Text>
          <TextInput style={styles.input} value={weldingPosition} onChangeText={setWeldingPosition} />
        </View>

        <Text style={styles.sectionTitle}>WELDING PARAMETERS</Text>
        <View style={styles.runSection}>
          <Text style={styles.runTitle}>ROOT RUN</Text>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Process</Text>
            <TextInput style={styles.input} value={rootProcess} onChangeText={setRootProcess} />
            <Text style={styles.label}>Filler Class</Text>
            <TextInput style={styles.input} value={rootFillerClass} onChangeText={setRootFillerClass} />
            <Text style={styles.label}>Filler Diameter</Text>
            <TextInput style={styles.input} value={rootFillerDia} onChangeText={setRootFillerDia} />
            <Text style={styles.label}>Current / Polarity</Text>
            <TextInput style={styles.input} value={rootCurrentPolarity} onChangeText={setRootCurrentPolarity} />
            <Text style={styles.label}>Amps</Text>
            <TextInput style={styles.input} value={rootAmps} onChangeText={setRootAmps} />
            <Text style={styles.label}>Volts</Text>
            <TextInput style={styles.input} value={rootVolts} onChangeText={setRootVolts} />
            <Text style={styles.label}>Travel Speed</Text>
            <TextInput style={styles.input} value={rootSpeed} onChangeText={setRootSpeed} />
            <Text style={styles.label}>Heat Input</Text>
            <TextInput style={styles.input} value={rootHeatInput} onChangeText={setRootHeatInput} />
            <Text style={styles.label}>K-Factor</Text>
            <TextInput style={styles.input} value={rootKFactor} onChangeText={setRootKFactor} />
          </View>
        </View>

        <View style={styles.runSection}>
          <Text style={styles.runTitle}>HOT RUN</Text>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Process</Text>
            <TextInput style={styles.input} value={hotProcess} onChangeText={setHotProcess} />
            <Text style={styles.label}>Filler Class</Text>
            <TextInput style={styles.input} value={hotFillerClass} onChangeText={setHotFillerClass} />
            <Text style={styles.label}>Filler Diameter</Text>
            <TextInput style={styles.input} value={hotFillerDia} onChangeText={setHotFillerDia} />
            <Text style={styles.label}>Current / Polarity</Text>
            <TextInput style={styles.input} value={hotCurrentPolarity} onChangeText={setHotCurrentPolarity} />
            <Text style={styles.label}>Amps</Text>
            <TextInput style={styles.input} value={hotAmps} onChangeText={setHotAmps} />
            <Text style={styles.label}>Volts</Text>
            <TextInput style={styles.input} value={hotVolts} onChangeText={setHotVolts} />
            <Text style={styles.label}>Travel Speed</Text>
            <TextInput style={styles.input} value={hotSpeed} onChangeText={setHotSpeed} />
            <Text style={styles.label}>Heat Input</Text>
            <TextInput style={styles.input} value={hotHeatInput} onChangeText={setHotHeatInput} />
            <Text style={styles.label}>K-Factor</Text>
            <TextInput style={styles.input} value={hotKFactor} onChangeText={setHotKFactor} />
          </View>
        </View>

        <View style={styles.runSection}>
          <Text style={styles.runTitle}>FILL RUN</Text>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Process</Text>
            <TextInput style={styles.input} value={fillProcess} onChangeText={setFillProcess} />
            <Text style={styles.label}>Filler Class</Text>
            <TextInput style={styles.input} value={fillFillerClass} onChangeText={setFillFillerClass} />
            <Text style={styles.label}>Filler Diameter</Text>
            <TextInput style={styles.input} value={fillFillerDia} onChangeText={setFillFillerDia} />
            <Text style={styles.label}>Current / Polarity</Text>
            <TextInput style={styles.input} value={fillCurrentPolarity} onChangeText={setFillCurrentPolarity} />
            <Text style={styles.label}>Amps</Text>
            <TextInput style={styles.input} value={fillAmps} onChangeText={setFillAmps} />
            <Text style={styles.label}>Volts</Text>
            <TextInput style={styles.input} value={fillVolts} onChangeText={setFillVolts} />
            <Text style={styles.label}>Travel Speed</Text>
            <TextInput style={styles.input} value={fillSpeed} onChangeText={setFillSpeed} />
            <Text style={styles.label}>Heat Input</Text>
            <TextInput style={styles.input} value={fillHeatInput} onChangeText={setFillHeatInput} />
            <Text style={styles.label}>K-Factor</Text>
            <TextInput style={styles.input} value={fillKFactor} onChangeText={setFillKFactor} />
          </View>
        </View>

        <View style={styles.runSection}>
          <Text style={styles.runTitle}>CAP RUN</Text>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Process</Text>
            <TextInput style={styles.input} value={capProcess} onChangeText={setCapProcess} />
            <Text style={styles.label}>Filler Class</Text>
            <TextInput style={styles.input} value={capFillerClass} onChangeText={setCapFillerClass} />
            <Text style={styles.label}>Filler Diameter</Text>
            <TextInput style={styles.input} value={capFillerDia} onChangeText={setCapFillerDia} />
            <Text style={styles.label}>Current / Polarity</Text>
            <TextInput style={styles.input} value={capCurrentPolarity} onChangeText={setCapCurrentPolarity} />
            <Text style={styles.label}>Amps</Text>
            <TextInput style={styles.input} value={capAmps} onChangeText={setCapAmps} />
            <Text style={styles.label}>Volts</Text>
            <TextInput style={styles.input} value={capVolts} onChangeText={setCapVolts} />
            <Text style={styles.label}>Travel Speed</Text>
            <TextInput style={styles.input} value={capSpeed} onChangeText={setCapSpeed} />
            <Text style={styles.label}>Heat Input</Text>
            <TextInput style={styles.input} value={capHeatInput} onChangeText={setCapHeatInput} />
            <Text style={styles.label}>K-Factor</Text>
            <TextInput style={styles.input} value={capKFactor} onChangeText={setCapKFactor} />
          </View>
        </View>

        <Text style={styles.sectionTitle}>PREHEAT & INTERPASS</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Preheat Temperature</Text>
          <TextInput style={styles.input} value={preheatTemp} onChangeText={setPreheatTemp} />
          <Text style={styles.label}>Interpass Temperature</Text>
          <TextInput style={styles.input} value={interpassTemp} onChangeText={setInterpassTemp} />
        </View>

        <Text style={styles.sectionTitle}>TUNGSTEN ELECTRODE (GTAW)</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Tungsten Type</Text>
          <TextInput style={styles.input} value={tungstenType} onChangeText={setTungstenType} />
          <Text style={styles.label}>Tungsten Size</Text>
          <TextInput style={styles.input} value={tungstenSize} onChangeText={setTungstenSize} />
        </View>

        <Text style={styles.sectionTitle}>TECHNIQUE</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Welding Technique</Text>
          <TextInput style={styles.input} value={weldingTechnique} onChangeText={setWeldingTechnique} />
          <Text style={styles.label}>Weave or Stringer</Text>
          <TextInput style={styles.input} value={weaveOrStringer} onChangeText={setWeaveOrStringer} />
          <Text style={styles.label}>Max Weave Width</Text>
          <TextInput style={styles.input} value={maxWeaveWidth} onChangeText={setMaxWeaveWidth} />
          <Text style={styles.label}>Cleaning Method</Text>
          <TextInput style={styles.input} value={cleaningMethod} onChangeText={setCleaningMethod} />
          <Text style={styles.label}>Back Gouging</Text>
          <TextInput style={styles.input} value={backGouging} onChangeText={setBackGouging} />
          <Text style={styles.label}>Surface Prep</Text>
          <TextInput style={styles.input} value={surfacePrep} onChangeText={setSurfacePrep} />
          <Text style={styles.label}>Multi/Single Pass</Text>
          <TextInput style={styles.input} value={multiSinglePass} onChangeText={setMultiSinglePass} />
          <Text style={styles.label}>Closed Chamber</Text>
          <TextInput style={styles.input} value={closedChamber} onChangeText={setClosedChamber} />
        </View>

        <Text style={styles.sectionTitle}>TEST RESULTS</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Visual Inspection</Text>
          <TextInput style={styles.input} value={visualInspection} onChangeText={setVisualInspection} />
          <Text style={styles.label}>Visual Remarks</Text>
          <TextInput style={styles.input} value={visualRemarks} onChangeText={setVisualRemarks} multiline />
          <Text style={styles.label}>PT / MPI Test</Text>
          <TextInput style={styles.input} value={ptMpiTest} onChangeText={setPtMpiTest} />
          <Text style={styles.label}>PT / MPI Remarks</Text>
          <TextInput style={styles.input} value={ptMpiRemarks} onChangeText={setPtMpiRemarks} multiline />
          <Text style={styles.label}>RT / UT Test</Text>
          <TextInput style={styles.input} value={rtUtTest} onChangeText={setRtUtTest} />
          <Text style={styles.label}>RT / UT Remarks</Text>
          <TextInput style={styles.input} value={rtUtRemarks} onChangeText={setRtUtRemarks} multiline />
          <Text style={styles.label}>RT / UT Reference No.</Text>
          <TextInput style={styles.input} value={rtUtReferenceNo} onChangeText={setRtUtReferenceNo} />
        </View>

        <Text style={styles.sectionTitle}>BEND TEST</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Bend Test Type</Text>
          <TextInput style={styles.input} value={bendTestType} onChangeText={setBendTestType} />
          <Text style={styles.label}>Bend Test Result</Text>
          <TextInput style={styles.input} value={bendTestResult} onChangeText={setBendTestResult} />
          <Text style={styles.label}>Former Diameter</Text>
          <TextInput style={styles.input} value={bendTestFormerDiameter} onChangeText={setBendTestFormerDiameter} />
          <Text style={styles.label}>Bend Angle</Text>
          <TextInput style={styles.input} value={bendTestAngle} onChangeText={setBendTestAngle} />
          <Text style={styles.label}>Bend Remarks</Text>
          <TextInput style={styles.input} value={bendTestRemarks} onChangeText={setBendTestRemarks} multiline />
          <Text style={styles.label}>Specimen 1</Text>
          <TextInput style={styles.input} value={bendSpecimen1} onChangeText={setBendSpecimen1} />
          <Text style={styles.label}>Specimen 2</Text>
          <TextInput style={styles.input} value={bendSpecimen2} onChangeText={setBendSpecimen2} />
          <Text style={styles.label}>Specimen 3</Text>
          <TextInput style={styles.input} value={bendSpecimen3} onChangeText={setBendSpecimen3} />
          <Text style={styles.label}>Specimen 4</Text>
          <TextInput style={styles.input} value={bendSpecimen4} onChangeText={setBendSpecimen4} />
        </View>

        <Text style={styles.sectionTitle}>ADDITIONAL TESTS</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Fracture Test</Text>
          <TextInput style={styles.input} value={fractureTest} onChangeText={setFractureTest} />
          <Text style={styles.label}>Fracture Remarks</Text>
          <TextInput style={styles.input} value={fractureRemarks} onChangeText={setFractureRemarks} multiline />
          <Text style={styles.label}>Macroscopic Exam</Text>
          <TextInput style={styles.input} value={macroscopicExam} onChangeText={setMacroscopicExam} />
          <Text style={styles.label}>Macroscopic Remarks</Text>
          <TextInput style={styles.input} value={macroscopicRemarks} onChangeText={setMacroscopicRemarks} multiline />
          <Text style={styles.label}>Hardness Test</Text>
          <TextInput style={styles.input} value={hardnessTest} onChangeText={setHardnessTest} />
          <Text style={styles.label}>Hardness Remarks</Text>
          <TextInput style={styles.input} value={hardnessRemarks} onChangeText={setHardnessRemarks} multiline />
          <Text style={styles.label}>Tensile Test</Text>
          <TextInput style={styles.input} value={tensileTest} onChangeText={setTensileTest} />
          <Text style={styles.label}>Tensile Remarks</Text>
          <TextInput style={styles.input} value={tensileRemarks} onChangeText={setTensileRemarks} multiline />
          <Text style={styles.label}>Other Tests</Text>
          <TextInput style={styles.input} value={otherTests} onChangeText={setOtherTests} multiline />
          <Text style={styles.label}>Other Remarks</Text>
          <TextInput style={styles.input} value={otherRemarks} onChangeText={setOtherRemarks} multiline />
        </View>

        <Text style={styles.sectionTitle}>OVERALL RESULT</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Overall Result</Text>
          <TextInput style={styles.input} value={overallResult} onChangeText={setOverallResult} />
          <Text style={styles.label}>Remarks</Text>
          <TextInput style={[styles.input, styles.textArea]} value={remarks} onChangeText={setRemarks} multiline numberOfLines={3} />
        </View>

        <Text style={styles.sectionTitle}>APPROVAL</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Tested By</Text>
          <TextInput style={styles.input} value={testedByName} onChangeText={setTestedByName} placeholder="Name" />
          <TextInput style={styles.input} value={testedByTitle} onChangeText={setTestedByTitle} placeholder="Title" />
          <TextInput style={styles.input} value={testedByDate} onChangeText={setTestedByDate} placeholder="Date" />
          <Text style={styles.label}>Witnessed By</Text>
          <TextInput style={styles.input} value={witnessedByName} onChangeText={setWitnessedByName} placeholder="Name" />
          <TextInput style={styles.input} value={witnessedByTitle} onChangeText={setWitnessedByTitle} placeholder="Title" />
          <TextInput style={styles.input} value={witnessedByDate} onChangeText={setWitnessedByDate} placeholder="Date" />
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
  runSection: { marginBottom: Spacing.sm },
  runTitle: { fontSize: 14, fontWeight: '700', color: Colors.primary, marginBottom: 4, paddingHorizontal: 4 },
});
