import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, Image } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius } from '../utils/theme';
import { weldingJointDesignOperations } from '../database/operations';
import * as ImagePicker from 'expo-image-picker';

type Nav = any;

export default function WeldingJointDesignFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<any>();
  const { jointDesignId } = route.params || {};
  const [existingId, setExistingId] = useState<string | null>(null);

  const [jointName, setJointName] = useState('');
  const [jointType, setJointType] = useState('');
  const [standard, setStandard] = useState('');
  const [description, setDescription] = useState('');
  const [weldPreparation, setWeldPreparation] = useState('');
  const [backingStrip, setBackingStrip] = useState('');
  const [rootGap, setRootGap] = useState('');
  const [rootFace, setRootFace] = useState('');
  const [bevelAngle, setBevelAngle] = useState('');
  const [includedAngle, setIncludedAngle] = useState('');
  const [notes, setNotes] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  useEffect(() => {
    if (jointDesignId) {
      loadRecord(jointDesignId);
    }
  }, [jointDesignId]);

  const loadRecord = async (id: string) => {
    const record = await weldingJointDesignOperations.getById(id);
    if (record) {
      setExistingId(record.id);
      setJointName(record.jointName || '');
      setJointType(record.jointType || '');
      setStandard(record.standard || '');
      setDescription(record.description || '');
      setWeldPreparation(record.weldPreparation || '');
      setBackingStrip(record.backingStrip || '');
      setRootGap(record.rootGap || '');
      setRootFace(record.rootFace || '');
      setBevelAngle(record.bevelAngle || '');
      setIncludedAngle(record.includedAngle || '');
      setNotes(record.notes || '');
      setPhotoUri(record.photoUri || null);
    }
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera permission is required to take photos');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!jointName.trim()) {
      Alert.alert('Error', 'Joint Name is required');
      return;
    }

    const formData = {
      jointName,
      jointType,
      standard,
      description,
      weldPreparation,
      backingStrip,
      rootGap,
      rootFace,
      bevelAngle,
      includedAngle,
      notes,
      photoUri,
    };

    if (existingId) {
      await weldingJointDesignOperations.update(existingId, formData);
      Alert.alert('Success', 'Joint Design updated');
    } else {
      await weldingJointDesignOperations.create(formData);
      Alert.alert('Success', 'Joint Design created');
    }

    navigation.goBack();
  };

  const renderPhotoSection = () => (
    <View style={styles.photoSection}>
      <Text style={styles.photoTitle}>Joint Design Photo</Text>
      {photoUri ? (
        <View style={styles.photoPreviewContainer}>
          <Image source={{ uri: photoUri }} style={styles.photoPreview} />
          <TouchableOpacity style={styles.removePhotoBtn} onPress={() => setPhotoUri(null)}>
            <Ionicons name="close-circle" size={24} color={Colors.error} />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.photoButtons}>
          <TouchableOpacity style={styles.photoBtn} onPress={handleTakePhoto}>
            <Ionicons name="camera" size={24} color={Colors.primary} />
            <Text style={styles.photoBtnText}>Take Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.photoBtn} onPress={handlePickImage}>
            <Ionicons name="images" size={24} color={Colors.primary} />
            <Text style={styles.photoBtnText}>Choose from Gallery</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{existingId ? 'Edit Joint Design' : 'New Joint Design'}</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Basic Information</Text>
        <View style={styles.row}>
          <View style={styles.field}>
            <Text style={styles.label}>Joint Name *</Text>
            <TextInput style={styles.input} value={jointName} onChangeText={setJointName} placeholder="e.g., Single V-Groove" />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Joint Type</Text>
            <TextInput style={styles.input} value={jointType} onChangeText={setJointType} placeholder="e.g., Buttweld, Fillet" />
          </View>
        </View>
        <View style={styles.row}>
          <View style={styles.field}>
            <Text style={styles.label}>Standard</Text>
            <TextInput style={styles.input} value={standard} onChangeText={setStandard} placeholder="e.g., ASME IX, ISO 15614" />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Weld Preparation</Text>
            <TextInput style={styles.input} value={weldPreparation} onChangeText={setWeldPreparation} placeholder="e.g., Square, V, J" />
          </View>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Description</Text>
          <TextInput style={[styles.input, styles.textArea]} value={description} onChangeText={setDescription} multiline numberOfLines={3} placeholder="Description of joint design" />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Joint Design Dimensions</Text>
        <View style={styles.row}>
          <View style={styles.field}>
            <Text style={styles.label}>Root Gap</Text>
            <TextInput style={styles.input} value={rootGap} onChangeText={setRootGap} placeholder="e.g., 2mm" />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Root Face</Text>
            <TextInput style={styles.input} value={rootFace} onChangeText={setRootFace} placeholder="e.g., 1mm" />
          </View>
        </View>
        <View style={styles.row}>
          <View style={styles.field}>
            <Text style={styles.label}>Bevel Angle</Text>
            <TextInput style={styles.input} value={bevelAngle} onChangeText={setBevelAngle} placeholder="e.g., 37.5°" />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Included Angle</Text>
            <TextInput style={styles.input} value={includedAngle} onChangeText={setIncludedAngle} placeholder="e.g., 75°" />
          </View>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Backing Strip</Text>
          <TextInput style={styles.input} value={backingStrip} onChangeText={setBackingStrip} placeholder="e.g., Yes/No, Type" />
        </View>
      </View>

      {renderPhotoSection()}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notes</Text>
        <TextInput style={[styles.input, styles.textArea]} value={notes} onChangeText={setNotes} multiline numberOfLines={4} placeholder="Additional notes" />
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Ionicons name="save" size={20} color={Colors.white} />
        <Text style={styles.saveBtnText}>{existingId ? 'Update' : 'Save'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: 60 },
  title: { fontSize: 24, fontWeight: 'bold', color: Colors.primary, marginBottom: Spacing.md },
  section: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: Colors.text, marginBottom: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border, paddingBottom: Spacing.xs },
  row: { flexDirection: 'row', gap: Spacing.md },
  field: { flex: 1, marginBottom: Spacing.sm },
  label: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.sm, fontSize: 16, backgroundColor: Colors.background, color: Colors.text },
  textArea: { height: 80, textAlignVertical: 'top', color: Colors.text },
  photoSection: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  photoTitle: { fontSize: 16, fontWeight: 'bold', color: Colors.text, marginBottom: Spacing.sm },
  photoPreviewContainer: { position: 'relative', alignSelf: 'center' },
  photoPreview: { width: 200, height: 150, borderRadius: BorderRadius.md },
  removePhotoBtn: { position: 'absolute', top: -8, right: -8 },
  photoButtons: { flexDirection: 'row', justifyContent: 'space-around' },
  photoBtn: { alignItems: 'center', padding: Spacing.md, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, flex: 1, marginHorizontal: Spacing.xs },
  photoBtnText: { fontSize: 13, color: Colors.primary, marginTop: Spacing.xs },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, padding: Spacing.md, borderRadius: BorderRadius.md, marginTop: Spacing.md },
  saveBtnText: { color: Colors.white, fontSize: 16, fontWeight: 'bold', marginLeft: Spacing.sm },
});
