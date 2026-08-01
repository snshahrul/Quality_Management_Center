import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { enWqtOperations } from '../database/operations';

export default function ENWQTListScreen() {
  const navigation = useNavigation<any>();
  const [records, setRecords] = useState<any[]>([]);

  const loadRecords = useCallback(async () => {
    const data = await enWqtOperations.getAll();
    setRecords(data);
  }, []);

  useFocusEffect(useCallback(() => { loadRecords(); }, [loadRecords]));

  const handleDelete = (id: string) => {
    Alert.alert('Delete', 'Delete this EN WQT record?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await enWqtOperations.delete(id); loadRecords(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>EN WQT Records ({records.length})</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('ENWQT', {})}>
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
            <Ionicons name="document-text-outline" size={48} color={Colors.textLight} />
            <Text style={styles.emptyText}>No EN WQT records yet</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('ENWQT', { enWqtId: item.id })}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{item.certificateNo || 'Untitled'}</Text>
              <TouchableOpacity onPress={() => handleDelete(item.id)}>
                <Ionicons name="trash" size={18} color={Colors.error} />
              </TouchableOpacity>
            </View>
            <Text style={styles.cardSub}>Welder: {item.welderName || '-'}</Text>
            <Text style={styles.cardSub}>ID: {item.welderIdNo || '-'}</Text>
            <Text style={styles.cardSub}>Process: {item.weldingProcess || '-'}</Text>
            <Text style={styles.cardSub}>Position: {item.weldingPosition || '-'}</Text>
            <Text style={styles.cardSub}>Result: {item.overallResult || '-'}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: Colors.text },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.primary, paddingVertical: 8, paddingHorizontal: 12, borderRadius: BorderRadius.sm,
  },
  addBtnText: { color: Colors.white, fontWeight: '600' },
  list: { padding: Spacing.md },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 14, color: Colors.textLight, marginTop: 8 },
  card: {
    backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  cardSub: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
});
