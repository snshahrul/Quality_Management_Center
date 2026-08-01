import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Image } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { weldingJointDesignOperations } from '../database/operations';

export default function WeldingJointDesignListScreen() {
  const navigation = useNavigation<any>();
  const [records, setRecords] = useState<any[]>([]);

  const loadRecords = useCallback(async () => {
    const data = await weldingJointDesignOperations.getAll();
    setRecords(data);
  }, []);

  useFocusEffect(useCallback(() => { loadRecords(); }, [loadRecords]));

  const handleDelete = (id: string) => {
    Alert.alert('Delete', 'Delete this Joint Design?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await weldingJointDesignOperations.delete(id); loadRecords(); } },
    ]);
  };

  const renderPhoto = (item: any) => {
    if (!item.photoUri) return null;
    return <Image source={{ uri: item.photoUri }} style={styles.thumbnail} />;
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>Welding Joint Designs ({records.length})</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('WeldingJointDesignForm', {})}>
          <Ionicons name="add-circle" size={20} color={Colors.white} />
          <Text style={styles.addBtnText}>New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={records}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="images-outline" size={48} color={Colors.textLight} />
            <Text style={styles.emptyText}>No Joint Designs yet</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('WeldingJointDesignForm', { jointDesignId: item.id })}
          >
            <View style={styles.cardContent}>
              {renderPhoto(item)}
              <View style={styles.cardInfo}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{item.jointName || 'Untitled'}</Text>
                  <TouchableOpacity onPress={() => handleDelete(item.id)}>
                    <Ionicons name="trash" size={18} color={Colors.error} />
                  </TouchableOpacity>
                </View>
                <Text style={styles.cardSub}>Type: {item.jointType || '-'}</Text>
                <Text style={styles.cardSub}>Standard: {item.standard || '-'}</Text>
                <Text style={styles.cardSub}>Description: {item.description || '-'}</Text>
                <Text style={styles.cardSub}>Bevel Angle: {item.bevelAngle || '-'} | Root Gap: {item.rootGap || '-'}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { ...Typography.h4, color: Colors.text },
  addBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md },
  addBtnText: { color: Colors.white, marginLeft: Spacing.xs, ...Typography.button },
  list: { padding: Spacing.md },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { ...Typography.body, color: Colors.textSecondary, marginTop: Spacing.sm },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  cardContent: { flexDirection: 'row' },
  thumbnail: { width: 80, height: 80, borderRadius: BorderRadius.sm },
  cardInfo: { flex: 1, padding: Spacing.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { ...Typography.h4, color: Colors.primaryLight },
  cardSub: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
});
