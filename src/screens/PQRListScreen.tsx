import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { getDatabase } from '../database';

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface PQRRecord {
  id: string;
  pqrNumber: string;
  wpsNumber: string;
  date: string;
  companyName: string;
  weldingProcess: string;
  baseMetal1: string;
  result: string;
  createdAt: string;
}

export default function PQRListScreen() {
  const navigation = useNavigation<Nav>();
  const [records, setRecords] = useState<PQRRecord[]>([]);

  const loadRecords = async () => {
    const db = await getDatabase();
    const data = await db.getAllAsync<PQRRecord>('SELECT * FROM procedure_qualification_records ORDER BY createdAt DESC');
    setRecords(data);
  };

  useFocusEffect(useCallback(() => { loadRecords(); }, []));

  const handleDelete = (id: string) => {
    Alert.alert('Delete PQR', 'Are you sure you want to delete this record?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        const db = await getDatabase();
        await db.runAsync('DELETE FROM procedure_qualification_records WHERE id = ?', [id]);
        loadRecords();
      }},
    ]);
  };

  const renderItem = ({ item }: { item: PQRRecord }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('PQR', { pqrId: item.id })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>
          <Ionicons name="document-text" size={20} color="#1565C0" />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>{item.pqrNumber || 'Untitled PQR'}</Text>
          <Text style={styles.cardSub}>{item.companyName || 'No company'} • {item.date || 'No date'}</Text>
        </View>
        <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={18} color={Colors.error} />
        </TouchableOpacity>
      </View>
      <View style={styles.cardDetails}>
        {item.weldingProcess ? <Text style={styles.cardDetail}>Process: {item.weldingProcess}</Text> : null}
        {item.baseMetal1 ? <Text style={styles.cardDetail}>Base Metal: {item.baseMetal1}</Text> : null}
        {item.result ? (
          <Text style={[styles.cardDetail, item.result === 'Pass' ? styles.resultPass : styles.resultFail]}>
            Result: {item.result}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={records}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={64} color={Colors.textLight} />
            <Text style={styles.emptyTitle}>No PQR Records</Text>
            <Text style={styles.emptySub}>Tap the button below to create a new Procedure Qualification Record</Text>
          </View>
        }
      />
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('PQR', {})}>
        <Ionicons name="add" size={28} color={Colors.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.md, paddingBottom: 80 },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.sm, marginBottom: Spacing.sm, elevation: 1 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  cardIcon: { width: 40, height: 40, borderRadius: BorderRadius.md, backgroundColor: '#1565C020', justifyContent: 'center', alignItems: 'center', marginRight: Spacing.sm },
  cardInfo: { flex: 1 },
  cardTitle: { ...Typography.h4, marginBottom: 1 },
  cardSub: { ...Typography.caption },
  deleteBtn: { padding: Spacing.xs },
  cardDetails: { marginTop: Spacing.xs, paddingTop: Spacing.xs, borderTopWidth: 1, borderTopColor: Colors.border },
  cardDetail: { ...Typography.caption, color: Colors.textSecondary },
  resultPass: { color: '#16c79a', fontWeight: '600' },
  resultFail: { color: '#e94560', fontWeight: '600' },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyTitle: { ...Typography.h3, color: Colors.textSecondary, marginTop: Spacing.md },
  emptySub: { ...Typography.caption, color: Colors.textLight, textAlign: 'center', marginTop: Spacing.xs },
  fab: { position: 'absolute', bottom: 20, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#1565C0', justifyContent: 'center', alignItems: 'center', elevation: 4 },
});
