import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Animated, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { equipmentOperations } from '../database/operations';
import { printForm } from '../utils/printUtils';

type Nav = NativeStackNavigationProp<RootStackParamList, 'EquipmentForm'>;
type Route = RouteProp<RootStackParamList, 'EquipmentForm'>;

export default function EquipmentFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { clientId, equipmentId } = route.params;

  const [type, setType] = useState<'pressure_vessel' | 'boiler'>('pressure_vessel');
  const [name, setName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [yearOfManufacture, setYearOfManufacture] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('');
  const [workingPressure, setWorkingPressure] = useState('');
  const [testPressure, setTestPressure] = useState('');
  const [designCode, setDesignCode] = useState('');
  const [size, setSize] = useState('');
  const [designPressure, setDesignPressure] = useState('');
  const [designTemperature, setDesignTemperature] = useState('');
  const [shellHeadMaterial, setShellHeadMaterial] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [numberOfTubes, setNumberOfTubes] = useState('');
  const [heatingSurface, setHeatingSurface] = useState('');

  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const toastOpacity = useRef(new Animated.Value(0)).current;

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
    toastOpacity.setValue(0);
    Animated.sequence([
      Animated.timing(toastOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(2000),
      Animated.timing(toastOpacity, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => setToastVisible(false));
  };

  useEffect(() => {
    if (equipmentId) {
      navigation.setOptions({ title: 'Edit Equipment' });
      equipmentOperations.getById(equipmentId).then(eq => {
        if (eq) {
          setType(eq.type);
          setName(eq.name);
          setRegistrationNumber(eq.registrationNumber);
          setManufacturer(eq.manufacturer);
          setYearOfManufacture(String(eq.yearOfManufacture || ''));
          setSerialNumber(eq.serialNumber);
          setLocation(eq.location);
          setCapacity(eq.capacity);
          setWorkingPressure(eq.workingPressure);
          setTestPressure(eq.testPressure);
          setDesignCode(eq.designCode || '');
          setSize(eq.size || '');
          setDesignPressure(eq.designPressure || '');
          setDesignTemperature(eq.designTemperature || '');
          setShellHeadMaterial(eq.shellHeadMaterial || '');
          setFuelType(eq.fuelType || '');
          setNumberOfTubes(String(eq.numberOfTubes || ''));
          setHeatingSurface(eq.heatingSurface || '');
        }
      });
    }
  }, [equipmentId]);

  const handleSave = async () => {
    if (!name.trim() || !registrationNumber.trim()) {
      showToast('Equipment name and registration number are required.', 'error');
      return;
    }

    const data = {
      clientId, type, name: name.trim(), registrationNumber: registrationNumber.trim(),
      manufacturer: manufacturer.trim(), yearOfManufacture: parseInt(yearOfManufacture) || 0,
      serialNumber: serialNumber.trim(), location: location.trim(), status: 'active' as const,
      capacity: capacity.trim(), workingPressure: workingPressure.trim(), testPressure: testPressure.trim(),
      designCode: designCode.trim(), size: size.trim(), designPressure: designPressure.trim(),
      designTemperature: designTemperature.trim(), shellHeadMaterial: shellHeadMaterial.trim(),
      fuelType: fuelType.trim(), numberOfTubes: parseInt(numberOfTubes) || 0, heatingSurface: heatingSurface.trim(),
    };

    if (equipmentId) {
      await equipmentOperations.update(equipmentId, data);
    } else {
      await equipmentOperations.create(data);
    }
    showToast('Equipment saved successfully!');
    setTimeout(() => navigation.goBack(), 1500);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {toastVisible && (
        <Animated.View style={[styles.toast, { opacity: toastOpacity, backgroundColor: toastType === 'success' ? Colors.success : Colors.error }]}>
          <Ionicons name={toastType === 'success' ? 'checkmark-circle' : 'alert-circle'} size={20} color={Colors.white} />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.typeSelector}>
          <TouchableOpacity style={[styles.typeButton, type === 'pressure_vessel' && styles.typeButtonActive]} onPress={() => setType('pressure_vessel')}>
            <Ionicons name="ellipse" size={24} color={type === 'pressure_vessel' ? Colors.white : Colors.secondary} />
            <Text style={[styles.typeButtonText, type === 'pressure_vessel' && styles.typeButtonTextActive]}>Pressure Vessel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.typeButton, type === 'boiler' && styles.typeButtonActiveBoiler]} onPress={() => setType('boiler')}>
            <Ionicons name="flame" size={24} color={type === 'boiler' ? Colors.white : Colors.error} />
            <Text style={[styles.typeButtonText, type === 'boiler' && styles.typeButtonTextActive]}>Boiler</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>General Information</Text>
          <Text style={styles.label}>Equipment Name *</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Enter equipment name" placeholderTextColor={Colors.textLight} />
          <Text style={styles.label}>Registration Number *</Text>
          <TextInput style={styles.input} value={registrationNumber} onChangeText={setRegistrationNumber} placeholder="Enter registration number" placeholderTextColor={Colors.textLight} />
          <Text style={styles.label}>Manufacturer</Text>
          <TextInput style={styles.input} value={manufacturer} onChangeText={setManufacturer} placeholder="Enter manufacturer" placeholderTextColor={Colors.textLight} />
          <Text style={styles.label}>Year of Manufacture</Text>
          <TextInput style={styles.input} value={yearOfManufacture} onChangeText={setYearOfManufacture} placeholder="Enter year" keyboardType="numeric" placeholderTextColor={Colors.textLight} />
          <Text style={styles.label}>Serial Number</Text>
          <TextInput style={styles.input} value={serialNumber} onChangeText={setSerialNumber} placeholder="Enter serial number" placeholderTextColor={Colors.textLight} />
          <Text style={styles.label}>Location</Text>
          <TextInput style={styles.input} value={location} onChangeText={setLocation} placeholder="Enter location" placeholderTextColor={Colors.textLight} />
        </View>

        {type === 'pressure_vessel' ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Pressure Vessel Specifications</Text>
            <Text style={styles.label}>Design Code</Text>
            <TextInput style={styles.input} value={designCode} onChangeText={setDesignCode} placeholder="e.g., ASME VIII Div.1" placeholderTextColor={Colors.textLight} />
            <Text style={styles.label}>Size</Text>
            <TextInput style={styles.input} value={size} onChangeText={setSize} placeholder='e.g., 36" OD x 12' placeholderTextColor={Colors.textLight} />
            <Text style={styles.label}>Design Pressure (psi)</Text>
            <TextInput style={styles.input} value={designPressure} onChangeText={setDesignPressure} placeholder="e.g., 150 psi" keyboardType="numeric" placeholderTextColor={Colors.textLight} />
            <Text style={styles.label}>Design Temperature (°F)</Text>
            <TextInput style={styles.input} value={designTemperature} onChangeText={setDesignTemperature} placeholder="e.g., 650 °F" keyboardType="numeric" placeholderTextColor={Colors.textLight} />
            <Text style={styles.label}>Shell &amp; Head Material</Text>
            <TextInput style={styles.input} value={shellHeadMaterial} onChangeText={setShellHeadMaterial} placeholder="e.g., SA-516 Gr.70" placeholderTextColor={Colors.textLight} />
            <Text style={styles.label}>Working Pressure (psi)</Text>
            <TextInput style={styles.input} value={workingPressure} onChangeText={setWorkingPressure} placeholder="e.g., 100 psi" keyboardType="numeric" placeholderTextColor={Colors.textLight} />
            <Text style={styles.label}>Test Pressure (psi)</Text>
            <TextInput style={styles.input} value={testPressure} onChangeText={setTestPressure} placeholder="e.g., 150 psi" keyboardType="numeric" placeholderTextColor={Colors.textLight} />
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Boiler Specifications</Text>
            <Text style={styles.label}>Fuel Type</Text>
            <TextInput style={styles.input} value={fuelType} onChangeText={setFuelType} placeholder="e.g., Natural Gas, Diesel" placeholderTextColor={Colors.textLight} />
            <Text style={styles.label}>Number of Tubes</Text>
            <TextInput style={styles.input} value={numberOfTubes} onChangeText={setNumberOfTubes} placeholder="Enter number of tubes" keyboardType="numeric" placeholderTextColor={Colors.textLight} />
            <Text style={styles.label}>Heating Surface</Text>
            <TextInput style={styles.input} value={heatingSurface} onChangeText={setHeatingSurface} placeholder="e.g., 120 m²" placeholderTextColor={Colors.textLight} />
          </View>
        )}

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.printButton} onPress={() => {
            const isPV = type === 'pressure_vessel';
            printForm('Equipment Details', [
              { title: 'General Information', fields: [
                { label: 'Type', value: type === 'pressure_vessel' ? 'Pressure Vessel' : 'Boiler' },
                { label: 'Equipment Name', value: name },
                { label: 'Registration Number', value: registrationNumber },
                { label: 'Manufacturer', value: manufacturer },
                { label: 'Year of Manufacture', value: String(yearOfManufacture) },
                { label: 'Serial Number', value: serialNumber },
                { label: 'Location', value: location },
              ]},
              ...(isPV ? [{
                title: 'Pressure Vessel Specifications', fields: [
                  { label: 'Design Code', value: designCode },
                  { label: 'Size', value: size },
                  { label: 'Design Pressure', value: designPressure ? `${designPressure} psi` : '' },
                  { label: 'Design Temperature', value: designTemperature ? `${designTemperature} °F` : '' },
                  { label: 'Shell & Head Material', value: shellHeadMaterial },
                  { label: 'Working Pressure', value: workingPressure ? `${workingPressure} psi` : '' },
                  { label: 'Test Pressure', value: testPressure ? `${testPressure} psi` : '' },
                ],
              }] : [{
                title: 'Boiler Specifications', fields: [
                  { label: 'Fuel Type', value: fuelType },
                  { label: 'Number of Tubes', value: String(numberOfTubes) },
                  { label: 'Heating Surface', value: heatingSurface },
                ],
              }]),
            ]);
          }}>
            <Ionicons name="print" size={20} color={Colors.white} />
            <Text style={styles.saveButtonText}>Print to PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Ionicons name="save" size={20} color={Colors.white} />
            <Text style={styles.saveButtonText}>{equipmentId ? 'Update Equipment' : 'Register Equipment'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: 40 },
  toast: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.md, margin: Spacing.md, borderRadius: BorderRadius.md },
  toastText: { ...Typography.body, color: Colors.white, fontWeight: '600', flex: 1 },
  typeSelector: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  typeButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 2, borderColor: Colors.border, gap: Spacing.sm, backgroundColor: Colors.surface },
  typeButtonActive: { backgroundColor: Colors.secondary, borderColor: Colors.secondary },
  typeButtonActiveBoiler: { backgroundColor: Colors.error, borderColor: Colors.error },
  typeButtonText: { ...Typography.button, color: Colors.text },
  typeButtonTextActive: { color: Colors.white },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, elevation: 2, marginBottom: Spacing.md },
  cardTitle: { ...Typography.h3, marginBottom: Spacing.md, color: Colors.primary },
  label: { ...Typography.bodySmall, fontWeight: '600', marginBottom: Spacing.xs, marginTop: Spacing.sm, color: Colors.textSecondary },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, ...Typography.body, backgroundColor: Colors.inputBg, color: Colors.text },
  buttonRow: { flexDirection: 'row', gap: Spacing.sm },
  printButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.secondary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButtonText: { ...Typography.button, color: Colors.white },
});
