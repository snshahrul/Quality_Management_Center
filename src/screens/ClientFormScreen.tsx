import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Animated, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { clientOperations } from '../database/operations';
import { printForm } from '../utils/printUtils';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ClientForm'>;
type Route = RouteProp<RootStackParamList, 'ClientForm'>;

export default function ClientFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const clientId = route.params?.clientId;

  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);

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
    if (clientId) {
      navigation.setOptions({ title: 'Edit Client' });
      clientOperations.getById(clientId).then(client => {
        if (client) {
          setCompanyName(client.companyName);
          setContactPerson(client.contactPerson);
          setEmail(client.email);
          setPhone(client.phone);
          setAddress(client.address);
        }
      });
    }
  }, [clientId]);

  const handleSave = async () => {
    if (!companyName.trim() || !contactPerson.trim()) {
      showToast('Company name and contact person are required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const data = { companyName: companyName.trim(), contactPerson: contactPerson.trim(), email: email.trim(), phone: phone.trim(), address: address.trim() };

      if (clientId) {
        await clientOperations.update(clientId, data);
        showToast('Client updated successfully!');
        setTimeout(() => navigation.goBack(), 1500);
      } else {
        const newClient = await clientOperations.create(data);
        showToast('Client registered successfully!');
        setTimeout(() => navigation.navigate('EquipmentList', { clientId: newClient.id }), 1500);
      }
    } catch (err) {
      showToast('Failed to save client. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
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
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Company Information</Text>
          <Text style={styles.label}>Company Name *</Text>
          <TextInput style={styles.input} value={companyName} onChangeText={setCompanyName} placeholder="Enter company name" placeholderTextColor={Colors.textLight} />
          <Text style={styles.label}>Contact Person *</Text>
          <TextInput style={styles.input} value={contactPerson} onChangeText={setContactPerson} placeholder="Enter contact person" placeholderTextColor={Colors.textLight} />
          <Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Enter email" keyboardType="email-address" placeholderTextColor={Colors.textLight} />
          <Text style={styles.label}>Phone</Text>
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="Enter phone number" keyboardType="phone-pad" placeholderTextColor={Colors.textLight} />
          <Text style={styles.label}>Address</Text>
          <TextInput style={[styles.input, styles.textArea]} value={address} onChangeText={setAddress} placeholder="Enter address" multiline numberOfLines={3} placeholderTextColor={Colors.textLight} />
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.printButton} onPress={() => printForm('Client Information', [
            { title: 'Company Information', fields: [
              { label: 'Company Name', value: companyName },
              { label: 'Contact Person', value: contactPerson },
              { label: 'Email', value: email },
              { label: 'Phone', value: phone },
              { label: 'Address', value: address },
            ]},
          ])}>
            <Ionicons name="print" size={20} color={Colors.white} />
            <Text style={styles.saveButtonText}>Print to PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.saveButton, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
            <Ionicons name={saving ? 'hourglass' : 'save'} size={20} color={Colors.white} />
            <Text style={styles.saveButtonText}>{saving ? 'Saving...' : clientId ? 'Update Client' : 'Register Client'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md },
  toast: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.md, margin: Spacing.md, borderRadius: BorderRadius.md },
  toastText: { ...Typography.body, color: Colors.white, fontWeight: '600', flex: 1 },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, elevation: 2, marginBottom: Spacing.md },
  cardTitle: { ...Typography.h3, marginBottom: Spacing.md, color: Colors.primary },
  label: { ...Typography.bodySmall, fontWeight: '600', marginBottom: Spacing.xs, marginTop: Spacing.sm, color: Colors.textSecondary },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, ...Typography.body, backgroundColor: Colors.inputBg, color: Colors.text },
  textArea: { height: 80, textAlignVertical: 'top' },
  buttonRow: { flexDirection: 'row', gap: Spacing.sm },
  printButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.secondary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButtonText: { ...Typography.button, color: Colors.white },
});
