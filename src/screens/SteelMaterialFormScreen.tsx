import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { steelMaterialOperations } from '../database/operations';

type Nav = any;
type Route = RouteProp<RootStackParamList, 'SteelMaterialForm'>;

export default function SteelMaterialFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const materialId = route.params?.materialId;

  const [materialGrade, setMaterialGrade] = useState('');
  const [materialType, setMaterialType] = useState('');
  const [standard, setStandard] = useState('');
  const [tensileStrength, setTensileStrength] = useState('');
  const [yieldStrength, setYieldStrength] = useState('');
  const [elongation, setElongation] = useState('');
  const [impactStrength, setImpactStrength] = useState('');
  const [chemicalComposition, setChemicalComposition] = useState('');
  const [maxThickness, setMaxThickness] = useState('');
  const [temperatureRange, setTemperatureRange] = useState('');
  const [applications, setApplications] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (materialId) {
      navigation.setOptions({ title: 'Edit Material' });
      steelMaterialOperations.getById(materialId).then(m => {
        if (m) {
          setMaterialGrade(m.materialGrade);
          setMaterialType(m.materialType);
          setStandard(m.standard);
          setTensileStrength(m.tensileStrength);
          setYieldStrength(m.yieldStrength);
          setElongation(m.elongation);
          setImpactStrength(m.impactStrength);
          setChemicalComposition(m.chemicalComposition);
          setMaxThickness(m.maxThickness);
          setTemperatureRange(m.temperatureRange);
          setApplications(m.applications);
          setNotes(m.notes);
        }
      });
    }
  }, [materialId]);

  const handleSave = async () => {
    if (!materialGrade.trim()) {
      Alert.alert('Validation', 'Material grade is required.');
      return;
    }
    const data = {
      materialGrade: materialGrade.trim(), materialType: materialType.trim(), standard: standard.trim(),
      tensileStrength: tensileStrength.trim(), yieldStrength: yieldStrength.trim(), elongation: elongation.trim(),
      impactStrength: impactStrength.trim(), chemicalComposition: chemicalComposition.trim(),
      maxThickness: maxThickness.trim(), temperatureRange: temperatureRange.trim(),
      applications: applications.trim(), notes: notes.trim(),
    };
    if (materialId) {
      await steelMaterialOperations.update(materialId, data);
    } else {
      await steelMaterialOperations.create(data);
    }
    Alert.alert('Success', 'Steel material saved!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
  };

  const Field = ({ label, value, onChange, placeholder, multiline }: { label: string; value: string; onChange: (t: string) => void; placeholder: string; multiline?: boolean }) => (
    <>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={[styles.input, multiline && styles.textArea]} value={value} onChangeText={onChange} placeholder={placeholder} multiline={multiline} numberOfLines={multiline ? 3 : 1} placeholderTextColor={Colors.textLight} />
    </>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Material Identification</Text>
          <Field label="Material Grade *" value={materialGrade} onChange={setMaterialGrade} placeholder="e.g., SA-516 Grade 70" />
          <Field label="Material Type" value={materialType} onChange={setMaterialType} placeholder="e.g., Carbon Steel" />
          <Field label="Standard" value={standard} onChange={setStandard} placeholder="e.g., ASME SA-516/SA-516M" />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Mechanical Properties</Text>
          <Field label="Tensile Strength" value={tensileStrength} onChange={setTensileStrength} placeholder="e.g., 485-620 MPa" />
          <Field label="Yield Strength" value={yieldStrength} onChange={setYieldStrength} placeholder="e.g., 260 MPa (min)" />
          <Field label="Elongation" value={elongation} onChange={setElongation} placeholder="e.g., 21% (min)" />
          <Field label="Impact Strength" value={impactStrength} onChange={setImpactStrength} placeholder="e.g., 27 J at -46°C" />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Chemical & Physical</Text>
          <Field label="Chemical Composition" value={chemicalComposition} onChange={setChemicalComposition} placeholder="e.g., C:0.28, Mn:0.85..." multiline />
          <Field label="Max Thickness" value={maxThickness} onChange={setMaxThickness} placeholder="e.g., 200mm" />
          <Field label="Temperature Range" value={temperatureRange} onChange={setTemperatureRange} placeholder="e.g., -46°C to 540°C" />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Applications & Notes</Text>
          <Field label="Applications" value={applications} onChange={setApplications} placeholder="Typical applications..." multiline />
          <Field label="Notes" value={notes} onChange={setNotes} placeholder="Additional notes..." multiline />
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Ionicons name="save" size={20} color={Colors.white} />
          <Text style={styles.saveButtonText}>{materialId ? 'Update Material' : 'Add Material'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: 40 },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, elevation: 2, marginBottom: Spacing.md },
  cardTitle: { ...Typography.h3, marginBottom: Spacing.md, color: Colors.secondary },
  label: { ...Typography.bodySmall, fontWeight: '600', marginBottom: Spacing.xs, marginTop: Spacing.sm, color: Colors.textSecondary },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, ...Typography.body, backgroundColor: Colors.inputBg, color: Colors.text },
  textArea: { height: 80, textAlignVertical: 'top' },
  saveButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.secondary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButtonText: { ...Typography.button, color: Colors.white },
});
