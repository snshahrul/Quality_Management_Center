import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { enWpsOperations, weldingJointDesignOperations } from '../database/operations';
import { printEnWps } from '../utils/printUtils';

type Nav = any;
type Route = RouteProp<RootStackParamList, 'ENWPS'>;

interface WeldRun {
  id: number;
  name: string;
  process: string;
  fillerClass: string;
  fillerDia: string;
  currentPolarity: string;
  amps: string;
  volts: string;
  travelSpeed: string;
  heatInput: string;
  kFactor: string;
}

export default function ENWPSFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { enWpsId } = route.params || {};
  const [existingId, setExistingId] = useState<string | null>(null);
  const [jointDesigns, setJointDesigns] = useState<any[]>([]);
  const [selectedJointDesignId, setSelectedJointDesignId] = useState<string | null>(null);

  const [wpsNumber, setWpsNumber] = useState('');
  const [revision, setRevision] = useState('');
  const [wpqrNumber, setWpqrNumber] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [jointType, setJointType] = useState('');
  const [weldType, setWeldType] = useState('');
  const [weldPreparation, setWeldPreparation] = useState('');
  const [preparationCleaning, setPreparationCleaning] = useState('');
  const [parentMaterialGroup, setParentMaterialGroup] = useState('');
  const [materialThickness, setMaterialThickness] = useState('');
  const [outsideDiameter, setOutsideDiameter] = useState('');
  const [weldingPosition, setWeldingPosition] = useState('');
  const [otherInfo, setOtherInfo] = useState('');

  const [rootGap, setRootGap] = useState('');
  const [rootFace, setRootFace] = useState('');
  const [groovePreparation, setGroovePreparation] = useState('');
  const [bevelAngle, setBevelAngle] = useState('');

  const [runs, setRuns] = useState<WeldRun[]>([
    { id: 1, name: 'Root', process: '', fillerClass: '', fillerDia: '', currentPolarity: '', amps: '', volts: '', travelSpeed: '', heatInput: '', kFactor: '' },
    { id: 2, name: 'Hot', process: '', fillerClass: '', fillerDia: '', currentPolarity: '', amps: '', volts: '', travelSpeed: '', heatInput: '', kFactor: '' },
    { id: 3, name: 'Fill', process: '', fillerClass: '', fillerDia: '', currentPolarity: '', amps: '', volts: '', travelSpeed: '', heatInput: '', kFactor: '' },
    { id: 4, name: 'Cap', process: '', fillerClass: '', fillerDia: '', currentPolarity: '', amps: '', volts: '', travelSpeed: '', heatInput: '', kFactor: '' },
  ]);

  const [fillerDesignation, setFillerDesignation] = useState('');
  const [specialBaking, setSpecialBaking] = useState('');
  const [designationGasFlux, setDesignationGasFlux] = useState('');
  const [shieldingGas, setShieldingGas] = useState('');
  const [backingGas, setBackingGas] = useState('');
  const [shieldingFlowRate, setShieldingFlowRate] = useState('');
  const [backingFlowRate, setBackingFlowRate] = useState('');
  const [tungstenElectrode, setTungstenElectrode] = useState('');
  const [backGouging, setBackGouging] = useState('');

  const [preheatTemp, setPreheatTemp] = useState('');
  const [interpassTemp, setInterpassTemp] = useState('');
  const [preheatMaintenance, setPreheatMaintenance] = useState('');
  const [pwht, setPwht] = useState('');
  const [pwhtTime, setPwhtTime] = useState('');
  const [pwhtTemperature, setPwhtTemperature] = useState('');
  const [pwhtMethod, setPwhtMethod] = useState('');
  const [heatingCoolingRate, setHeatingCoolingRate] = useState('');

  const [weaving, setWeaving] = useState('');
  const [oscillationAmplitude, setOscillationAmplitude] = useState('');
  const [oscillationFrequency, setOscillationFrequency] = useState('');
  const [oscillationMethod, setOscillationMethod] = useState('');
  const [pulseWelding, setPulseWelding] = useState('');
  const [contactTubeDistance, setContactTubeDistance] = useState('');
  const [plasmaWelding, setPlasmaWelding] = useState('');
  const [torchAngle, setTorchAngle] = useState('');
  const [otherInfo2, setOtherInfo2] = useState('');

  const [notes, setNotes] = useState('');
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
    if (enWpsId) loadRecord(enWpsId);
    loadJointDesigns();
  }, [enWpsId]);

  const loadJointDesigns = async () => {
    const designs = await weldingJointDesignOperations.getAll();
    setJointDesigns(designs);
  };

  const handleSelectJointDesign = (designId: string) => {
    setSelectedJointDesignId(designId);
    const design = jointDesigns.find(d => d.id === designId);
    if (design) {
      setJointType(design.jointType || '');
      setWeldPreparation(design.weldPreparation || '');
      setRootGap(design.rootGap || '');
      setRootFace(design.rootFace || '');
      setBevelAngle(design.bevelAngle || '');
    }
  };

  const loadRecord = async (id: string) => {
    const form = await enWpsOperations.getById(id);
    if (!form) return;
    setExistingId(form.id);
    setWpsNumber(form.wpsNumber || '');
    setRevision(form.revision || '');
    setWpqrNumber(form.wpqrNumber || '');
    setManufacturer(form.manufacturer || '');
    setJointType(form.jointType || '');
    setWeldType(form.weldType || '');
    setWeldPreparation(form.weldPreparation || '');
    setPreparationCleaning(form.preparationCleaning || '');
    setParentMaterialGroup(form.parentMaterialGroup || '');
    setMaterialThickness(form.materialThickness || '');
    setOutsideDiameter(form.outsideDiameter || '');
    setWeldingPosition(form.weldingPosition || '');
    setOtherInfo(form.otherInfo || '');
    setRootGap(form.rootGap || '');
    setRootFace(form.rootFace || '');
    setGroovePreparation(form.groovePreparation || '');
    setBevelAngle(form.bevelAngle || '');
    if (form.runs) {
      try { setRuns(JSON.parse(form.runs)); } catch {}
    }
    setFillerDesignation(form.fillerDesignation || '');
    setSpecialBaking(form.specialBaking || '');
    setDesignationGasFlux(form.designationGasFlux || '');
    setShieldingGas(form.shieldingGas || '');
    setBackingGas(form.backingGas || '');
    setShieldingFlowRate(form.shieldingFlowRate || '');
    setBackingFlowRate(form.backingFlowRate || '');
    setTungstenElectrode(form.tungstenElectrode || '');
    setBackGouging(form.backGouging || '');
    setPreheatTemp(form.preheatTemp || '');
    setInterpassTemp(form.interpassTemp || '');
    setPreheatMaintenance(form.preheatMaintenance || '');
    setPwht(form.pwht || '');
    setPwhtTime(form.pwhtTime || '');
    setPwhtTemperature(form.pwhtTemperature || '');
    setPwhtMethod(form.pwhtMethod || '');
    setHeatingCoolingRate(form.heatingCoolingRate || '');
    setWeaving(form.weaving || '');
    setOscillationAmplitude(form.oscillationAmplitude || '');
    setOscillationFrequency(form.oscillationFrequency || '');
    setOscillationMethod(form.oscillationMethod || '');
    setPulseWelding(form.pulseWelding || '');
    setContactTubeDistance(form.contactTubeDistance || '');
    setPlasmaWelding(form.plasmaWelding || '');
    setTorchAngle(form.torchAngle || '');
    setOtherInfo2(form.otherInfo2 || '');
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

  const updateRun = (id: number, field: keyof WeldRun, value: string) => {
    setRuns(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const addRun = () => {
    setRuns(prev => [...prev, {
      id: prev.length + 1, name: `Run ${prev.length + 1}`,
      process: '', fillerClass: '', fillerDia: '', currentPolarity: '',
      amps: '', volts: '', travelSpeed: '', heatInput: '', kFactor: '',
    }]);
  };

  const removeRun = (id: number) => {
    setRuns(prev => prev.filter(r => r.id !== id));
  };

  const handleSave = async () => {
    const data: Record<string, any> = {
      wpsNumber, revision, wpqrNumber,
      manufacturer, jointType, weldType, weldPreparation,
      preparationCleaning, parentMaterialGroup, materialThickness,
      outsideDiameter, weldingPosition, otherInfo,
      rootGap, rootFace, groovePreparation, bevelAngle,
      runs: JSON.stringify(runs),
      fillerDesignation, specialBaking, designationGasFlux,
      shieldingGas, backingGas, shieldingFlowRate, backingFlowRate,
      tungstenElectrode, backGouging,
      preheatTemp, interpassTemp, preheatMaintenance,
      pwht, pwhtTime, pwhtTemperature, pwhtMethod, heatingCoolingRate,
      weaving, oscillationAmplitude, oscillationFrequency,
      oscillationMethod, pulseWelding, contactTubeDistance,
      plasmaWelding, torchAngle, otherInfo2,
      notes,
      preparedByName, preparedByTitle, preparedByDate,
      checkedByName, checkedByTitle, checkedByDate,
      approvedByName, approvedByTitle, approvedByDate,
    };

    if (existingId) {
      await enWpsOperations.update(existingId, data);
    } else {
      await enWpsOperations.create(data);
    }
    Alert.alert('Success', 'EN WPS saved successfully');
    navigation.goBack();
  };

  const handlePrint = () => {
    const data: Record<string, any> = {
      wpsNumber, revision, wpqrNumber,
      manufacturer, jointType, weldType, weldPreparation,
      preparationCleaning, parentMaterialGroup, materialThickness,
      outsideDiameter, weldingPosition, otherInfo,
      rootGap, rootFace, groovePreparation, bevelAngle,
      runs,
      fillerDesignation, specialBaking, designationGasFlux,
      shieldingGas, backingGas, shieldingFlowRate, backingFlowRate,
      tungstenElectrode, backGouging,
      preheatTemp, interpassTemp, preheatMaintenance,
      pwht, pwhtTime, pwhtTemperature, pwhtMethod, heatingCoolingRate,
      weaving, oscillationAmplitude, oscillationFrequency,
      oscillationMethod, pulseWelding, contactTubeDistance,
      plasmaWelding, torchAngle, otherInfo2,
      notes,
      preparedByName, preparedByTitle, preparedByDate,
      checkedByName, checkedByTitle, checkedByDate,
      approvedByName, approvedByTitle, approvedByDate,
    };
    printEnWps(data);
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
          <Text style={styles.title}>WELDING PROCEDURE SPECIFICATION</Text>
          <Text style={styles.subtitle}>(ISO 15609-1; BS EN ISO 15614-1)</Text>
        </View>

        <Text style={styles.sectionTitle}>DESCRIPTION</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>WPS No.</Text>
          <TextInput style={styles.input} value={wpsNumber} onChangeText={setWpsNumber} />
          <Text style={styles.label}>Revision</Text>
          <TextInput style={styles.input} value={revision} onChangeText={setRevision} />
          <Text style={styles.label}>WPQR No.</Text>
          <TextInput style={styles.input} value={wpqrNumber} onChangeText={setWpqrNumber} />
          <Text style={styles.label}>Manufacturer</Text>
          <TextInput style={styles.input} value={manufacturer} onChangeText={setManufacturer} />
          <Text style={styles.label}>Joint Type</Text>
          <TextInput style={styles.input} value={jointType} onChangeText={setJointType} />
          <Text style={styles.label}>Weld Type</Text>
          <TextInput style={styles.input} value={weldType} onChangeText={setWeldType} />
          <Text style={styles.label}>Weld Preparation</Text>
          <TextInput style={styles.input} value={weldPreparation} onChangeText={setWeldPreparation} />
          <Text style={styles.label}>Preparation & Cleaning</Text>
          <TextInput style={styles.input} value={preparationCleaning} onChangeText={setPreparationCleaning} />
          <Text style={styles.label}>Parent Material Group</Text>
          <TextInput style={styles.input} value={parentMaterialGroup} onChangeText={setParentMaterialGroup} />
          <Text style={styles.label}>Material Thickness (mm)</Text>
          <TextInput style={styles.input} value={materialThickness} onChangeText={setMaterialThickness} keyboardType="numeric" />
          <Text style={styles.label}>Outside Diameter (mm)</Text>
          <TextInput style={styles.input} value={outsideDiameter} onChangeText={setOutsideDiameter} keyboardType="numeric" />
          <Text style={styles.label}>Welding Position</Text>
          <TextInput style={styles.input} value={weldingPosition} onChangeText={setWeldingPosition} />
          <Text style={styles.label}>Other Information</Text>
          <TextInput style={styles.input} value={otherInfo} onChangeText={setOtherInfo} multiline />
        </View>

        <Text style={styles.sectionTitle}>JOINT DESIGN</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Select Joint Design from Library</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.jointDesignSelector}>
            {jointDesigns.map(design => (
              <TouchableOpacity
                key={design.id}
                style={[styles.jointDesignChip, selectedJointDesignId === design.id && styles.jointDesignChipActive]}
                onPress={() => handleSelectJointDesign(design.id)}
              >
                <Text style={[styles.jointDesignChipText, selectedJointDesignId === design.id && styles.jointDesignChipTextActive]}>
                  {design.jointName}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Text style={styles.label}>Root Gap</Text>
          <TextInput style={styles.input} value={rootGap} onChangeText={setRootGap} />
          <Text style={styles.label}>Root Face</Text>
          <TextInput style={styles.input} value={rootFace} onChangeText={setRootFace} />
          <Text style={styles.label}>Groove Preparation</Text>
          <TextInput style={styles.input} value={groovePreparation} onChangeText={setGroovePreparation} />
          <Text style={styles.label}>Bevel Angle</Text>
          <TextInput style={styles.input} value={bevelAngle} onChangeText={setBevelAngle} />
        </View>

        <Text style={styles.sectionTitle}>WELDING DETAILS</Text>
        {runs.map((run) => (
          <View key={run.id} style={styles.runCard}>
            <View style={styles.runHeader}>
              <Text style={styles.runTitle}>Run {run.id}: {run.name}</Text>
              {runs.length > 1 && (
                <TouchableOpacity onPress={() => removeRun(run.id)}>
                  <Ionicons name="trash" size={18} color={Colors.error} />
                </TouchableOpacity>
              )}
            </View>
            <Text style={styles.label}>Process</Text>
            <TextInput style={styles.input} value={run.process} onChangeText={(v) => updateRun(run.id, 'process', v)} />
            <Text style={styles.label}>Filler Class</Text>
            <TextInput style={styles.input} value={run.fillerClass} onChangeText={(v) => updateRun(run.id, 'fillerClass', v)} />
            <Text style={styles.label}>Filler Diameter</Text>
            <TextInput style={styles.input} value={run.fillerDia} onChangeText={(v) => updateRun(run.id, 'fillerDia', v)} />
            <Text style={styles.label}>Current / Polarity</Text>
            <TextInput style={styles.input} value={run.currentPolarity} onChangeText={(v) => updateRun(run.id, 'currentPolarity', v)} />
            <Text style={styles.label}>Amps</Text>
            <TextInput style={styles.input} value={run.amps} onChangeText={(v) => updateRun(run.id, 'amps', v)} />
            <Text style={styles.label}>Volts</Text>
            <TextInput style={styles.input} value={run.volts} onChangeText={(v) => updateRun(run.id, 'volts', v)} />
            <Text style={styles.label}>Travel Speed</Text>
            <TextInput style={styles.input} value={run.travelSpeed} onChangeText={(v) => updateRun(run.id, 'travelSpeed', v)} />
            <Text style={styles.label}>Heat Input</Text>
            <TextInput style={styles.input} value={run.heatInput} onChangeText={(v) => updateRun(run.id, 'heatInput', v)} />
            <Text style={styles.label}>K-Factor</Text>
            <TextInput style={styles.input} value={run.kFactor} onChangeText={(v) => updateRun(run.id, 'kFactor', v)} />
          </View>
        ))}
        <TouchableOpacity style={styles.addRunBtn} onPress={addRun}>
          <Ionicons name="add-circle" size={20} color={Colors.primary} />
          <Text style={styles.addRunText}>Add Run</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>FILLER METAL & GAS DETAILS</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Filler Designation</Text>
          <TextInput style={styles.input} value={fillerDesignation} onChangeText={setFillerDesignation} multiline />
          <Text style={styles.label}>Special Baking / Drying</Text>
          <TextInput style={styles.input} value={specialBaking} onChangeText={setSpecialBaking} />
          <Text style={styles.label}>Designation Gas Flux</Text>
          <TextInput style={styles.input} value={designationGasFlux} onChangeText={setDesignationGasFlux} />
          <Text style={styles.label}>Shielding Gas</Text>
          <TextInput style={styles.input} value={shieldingGas} onChangeText={setShieldingGas} />
          <Text style={styles.label}>Backing Gas</Text>
          <TextInput style={styles.input} value={backingGas} onChangeText={setBackingGas} />
          <Text style={styles.label}>Shielding Flow Rate</Text>
          <TextInput style={styles.input} value={shieldingFlowRate} onChangeText={setShieldingFlowRate} />
          <Text style={styles.label}>Backing Flow Rate</Text>
          <TextInput style={styles.input} value={backingFlowRate} onChangeText={setBackingFlowRate} />
          <Text style={styles.label}>Tungsten Electrode</Text>
          <TextInput style={styles.input} value={tungstenElectrode} onChangeText={setTungstenElectrode} />
          <Text style={styles.label}>Back Gouging</Text>
          <TextInput style={styles.input} value={backGouging} onChangeText={setBackGouging} />
        </View>

        <Text style={styles.sectionTitle}>THERMAL TREATMENT</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Preheat Temperature</Text>
          <TextInput style={styles.input} value={preheatTemp} onChangeText={setPreheatTemp} />
          <Text style={styles.label}>Interpass Temperature</Text>
          <TextInput style={styles.input} value={interpassTemp} onChangeText={setInterpassTemp} />
          <Text style={styles.label}>Preheat Maintenance</Text>
          <TextInput style={styles.input} value={preheatMaintenance} onChangeText={setPreheatMaintenance} />
          <Text style={styles.label}>PWHT</Text>
          <TextInput style={styles.input} value={pwht} onChangeText={setPwht} />
          <Text style={styles.label}>PWHT Time</Text>
          <TextInput style={styles.input} value={pwhtTime} onChangeText={setPwhtTime} />
          <Text style={styles.label}>PWHT Temperature</Text>
          <TextInput style={styles.input} value={pwhtTemperature} onChangeText={setPwhtTemperature} />
          <Text style={styles.label}>PWHT Method</Text>
          <TextInput style={styles.input} value={pwhtMethod} onChangeText={setPwhtMethod} />
          <Text style={styles.label}>Heating / Cooling Rate</Text>
          <TextInput style={styles.input} value={heatingCoolingRate} onChangeText={setHeatingCoolingRate} />
        </View>

        <Text style={styles.sectionTitle}>TECHNIQUE</Text>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Weaving</Text>
          <TextInput style={styles.input} value={weaving} onChangeText={setWeaving} />
          <Text style={styles.label}>Oscillation Amplitude</Text>
          <TextInput style={styles.input} value={oscillationAmplitude} onChangeText={setOscillationAmplitude} />
          <Text style={styles.label}>Oscillation Frequency</Text>
          <TextInput style={styles.input} value={oscillationFrequency} onChangeText={setOscillationFrequency} />
          <Text style={styles.label}>Oscillation Method</Text>
          <TextInput style={styles.input} value={oscillationMethod} onChangeText={setOscillationMethod} />
          <Text style={styles.label}>Pulse Welding</Text>
          <TextInput style={styles.input} value={pulseWelding} onChangeText={setPulseWelding} />
          <Text style={styles.label}>Contact Tube Distance</Text>
          <TextInput style={styles.input} value={contactTubeDistance} onChangeText={setContactTubeDistance} />
          <Text style={styles.label}>Plasma Welding</Text>
          <TextInput style={styles.input} value={plasmaWelding} onChangeText={setPlasmaWelding} />
          <Text style={styles.label}>Torch Angle</Text>
          <TextInput style={styles.input} value={torchAngle} onChangeText={setTorchAngle} />
          <Text style={styles.label}>Other Information</Text>
          <TextInput style={styles.input} value={otherInfo2} onChangeText={setOtherInfo2} multiline />
        </View>

        <Text style={styles.sectionTitle}>NOTES</Text>
        <TextInput style={[styles.input, styles.textArea]} value={notes} onChangeText={setNotes} multiline numberOfLines={3} />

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
  runCard: {
    backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm, borderLeftWidth: 3, borderLeftColor: Colors.primary,
  },
  runHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  runTitle: { fontSize: 14, fontWeight: '700', color: Colors.primary },
  addRunBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    padding: Spacing.md, backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.border, borderStyle: 'dashed',
  },
  addRunText: { fontSize: 14, color: Colors.primary },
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
