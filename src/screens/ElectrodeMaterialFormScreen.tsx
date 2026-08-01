import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { electrodeMaterialOperations } from '../database/operations';
import { ElectrodeMaterial } from '../types';
import Hoverable from '../components/Hoverable';

type Route = RouteProp<RootStackParamList, 'ElectrodeMaterialForm'>;

const LABELS: { key: keyof ElectrodeMaterial; placeholder: string; label: string }[] = [
  { key: 'awsSpec', label: 'AWS / SFA Specification', placeholder: 'e.g. SFA/AWS A5.1:E7018' },
  { key: 'enIsoSpec', label: 'EN ISO Specification', placeholder: 'e.g. EN ISO 2560-A:E 42 4 B 32 H5' },
  { key: 'gostSpec', label: 'GOST Specification', placeholder: 'e.g. GOST 9467-75:E50A' },
  { key: 'jisSpec', label: 'JIS Specification', placeholder: 'e.g. JIS:D4301' },
  { key: 'ksSpec', label: 'KS Specification', placeholder: 'e.g. KS:E4301' },
  { key: 'csaSpec', label: 'CSA Specification', placeholder: 'e.g. CSA W48:E316L-17' },
  { key: 'werkstoffSpec', label: 'Werkstoff Number', placeholder: 'e.g. 1.4430' },
];

export default function ElectrodeMaterialFormScreen() {
  const route = useRoute<Route>();
  const navigation = useNavigation();
  const { materialId } = route.params || {};

  const [form, setForm] = useState({
    awsSpec: '',
    enIsoSpec: '',
    gostSpec: '',
    jisSpec: '',
    ksSpec: '',
    csaSpec: '',
    werkstoffSpec: '',
    notes: '',
  });
  const [loading, setLoading] = useState(!!materialId);
  const [saving, setSaving] = useState(false);
  const [original, setOriginal] = useState<ElectrodeMaterial | null>(null);

  useEffect(() => {
    if (materialId) loadMaterial();
  }, [materialId]);

  const loadMaterial = async () => {
    try {
      const data = await electrodeMaterialOperations.getById(materialId!);
      if (data) {
        setOriginal(data);
        setForm({
          awsSpec: data.awsSpec || '',
          enIsoSpec: data.enIsoSpec || '',
          gostSpec: data.gostSpec || '',
          jisSpec: data.jisSpec || '',
          ksSpec: data.ksSpec || '',
          csaSpec: data.csaSpec || '',
          werkstoffSpec: data.werkstoffSpec || '',
          notes: data.notes || '',
        });
      }
    } catch { }
    finally { setLoading(false); }
  };

  const updateField = (key: string, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (!form.awsSpec.trim()) {
      Alert.alert('Validation', 'AWS Specification is required.');
      return;
    }
    setSaving(true);
    try {
      if (materialId && original) {
        await electrodeMaterialOperations.update(materialId, form);
      } else {
        await electrodeMaterialOperations.create(form);
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', 'Failed to save electrode material.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!materialId) return;
    Alert.alert('Delete', 'Delete this electrode material?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await electrodeMaterialOperations.delete(materialId);
            navigation.goBack();
          } catch {
            Alert.alert('Error', 'Failed to delete.');
          }
        },
      },
    ]);
  };

  const saveBtnDisabled = saving || !form.awsSpec.trim();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Electrode Material Specification</Text>

        {LABELS.map(field => (
          <View key={field.key} style={styles.fieldWrap}>
            <Text style={styles.label}>{field.label}</Text>
            <TextInput
              style={styles.input}
              placeholder={field.placeholder}
              placeholderTextColor={Colors.textLight}
              value={(form as any)[field.key]}
              onChangeText={(v) => updateField(field.key, v)}
              autoCapitalize="none"
            />
          </View>
        ))}

        <View style={styles.fieldWrap}>
          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Additional notes..."
            placeholderTextColor={Colors.textLight}
            value={form.notes}
            onChangeText={(v) => updateField('notes', v)}
            multiline
            numberOfLines={3}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {materialId ? (
          <Hoverable style={styles.deleteBtn} onPress={handleDelete} hoverColor="#7F1D1D">
            <Ionicons name="trash" size={18} color="#FCA5A5" />
            <Text style={styles.deleteBtnText}>Delete</Text>
          </Hoverable>
        ) : null}
        <View style={styles.footerSpacer} />
        <Hoverable style={styles.cancelBtn} onPress={() => navigation.goBack()} hoverColor="rgba(255,255,255,0.08)">
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </Hoverable>
        <Hoverable
          style={saving ? [styles.saveBtn, { opacity: 0.6 }] : styles.saveBtn}
          onPress={handleSave}
          hoverColor="#2563EB"
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <>
              <Ionicons name="checkmark" size={18} color={Colors.white} />
              <Text style={styles.saveBtnText}>Save</Text>
            </>
          )}
        </Hoverable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { padding: 20 },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: Colors.text, marginBottom: 16 },
  fieldWrap: { marginBottom: 14 },
  label: { fontSize: 12, color: Colors.textSecondary, marginBottom: 6, fontWeight: '500' },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.text,
    fontSize: 14,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  footerSpacer: { flex: 1 },
  cancelBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: 10,
  },
  cancelBtnText: { color: Colors.textSecondary, fontSize: 14 },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
  },
  saveBtnText: { color: Colors.white, fontSize: 14, fontWeight: '600' },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: '#7F1D1D',
    backgroundColor: 'rgba(127,29,29,0.2)',
  },
  deleteBtnText: { color: '#FCA5A5', fontSize: 14 },
});
