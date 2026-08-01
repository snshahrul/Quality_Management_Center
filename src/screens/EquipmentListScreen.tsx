import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import { useFocusEffect, useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { equipmentOperations, clientOperations } from '../database/operations';
import { Equipment, Client } from '../types';
import Hoverable from '../components/Hoverable';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function EquipmentListScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<any>();
  const clientId = route.params?.clientId;
  const [equipment, setEquipment] = useState<(Equipment & { clientName?: string })[]>([]);
  const [client, setClient] = useState<Client | null>(null);

  const loadData = async () => {
    if (clientId) {
      const items = await equipmentOperations.getByClientId(clientId);
      setEquipment(items);
      const c = await clientOperations.getById(clientId);
      setClient(c);
    } else {
      const items = await equipmentOperations.getAll();
      const clients = await clientOperations.getAll();
      const clientMap = new Map(clients.map(c => [c.id, c.companyName]));
      const enriched = items.map(e => ({ ...e, clientName: clientMap.get(e.clientId) || 'Unknown Client' }));
      setEquipment(enriched);
      setClient(null);
    }
  };

  useFocusEffect(useCallback(() => { loadData(); }, [clientId]));

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Delete Equipment', `Are you sure you want to delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await equipmentOperations.delete(id); loadData(); } },
    ]);
  };

  const renderEquipment = ({ item }: { item: Equipment & { clientName?: string } }) => {
    const isPV = item.type === 'pressure_vessel';
    return (
      <Hoverable style={styles.card} hoverColor="rgba(255,255,255,0.06)" onPress={() => navigation.navigate('RepairAlterationChoice', { equipmentId: item.id, clientId: item.clientId })}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: isPV ? '#33291A' : '#331A1F' }]}>
            <Ionicons name={isPV ? 'ellipse' : 'flame'} size={24} color={isPV ? Colors.secondary : Colors.error} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardSubtitle}>{isPV ? 'Pressure Vessel' : 'Boiler'}{item.clientName ? ` · ${item.clientName}` : ''}</Text>
          </View>
          <Hoverable onPress={() => handleDelete(item.id, item.name)} style={styles.deleteBtn} hoverColor="rgba(255,255,255,0.08)">
            <Ionicons name="trash-outline" size={20} color={Colors.error} />
          </Hoverable>
        </View>
        <View style={styles.cardDetails}>
          <Text style={styles.detailText}>Reg: {item.registrationNumber}</Text>
          <Text style={styles.detailText}>S/N: {item.serialNumber}</Text>
          <Text style={styles.detailText}>Status: {item.status}</Text>
        </View>
        {isPV ? (
          <View style={styles.specGrid}>
            <Text style={styles.specText}>Code: {item.designCode || '—'}</Text>
            <Text style={styles.specText}>Size: {item.size || '—'}</Text>
            <Text style={styles.specText}>DP: {item.designPressure || '—'} psi</Text>
            <Text style={styles.specText}>DT: {item.designTemperature || '—'} °F</Text>
            <Text style={styles.specText}>Material: {item.shellHeadMaterial || '—'}</Text>
          </View>
        ) : (
          <View style={styles.specGrid}>
            <Text style={styles.specText}>Fuel: {item.fuelType}</Text>
            <Text style={styles.specText}>Tubes: {item.numberOfTubes}</Text>
            <Text style={styles.specText}>Heating Surface: {item.heatingSurface}</Text>
          </View>
        )}
      </Hoverable>
    );
  };

  return (
    <View style={styles.container}>
      {client && (
        <View style={styles.clientBanner}>
          <Ionicons name="business" size={20} color={Colors.white} />
          <Text style={styles.clientBannerText}>{client.companyName}</Text>
        </View>
      )}
      <FlatList
        data={equipment}
        keyExtractor={item => item.id}
        renderItem={renderEquipment}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="construct-outline" size={64} color={Colors.textLight} />
            <Text style={styles.emptyText}>
              {clientId ? 'No equipment registered for this client' : 'No equipment registered yet'}
            </Text>
          </View>
        }
      />
      {clientId && (
        <Hoverable style={styles.fab} hoverColor="#2563EB" onPress={() => navigation.navigate('EquipmentForm', { clientId })}>
          <Ionicons name="add" size={28} color={Colors.white} />
        </Hoverable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  clientBanner: { backgroundColor: Colors.primaryDark, flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.sm },
  clientBannerText: { ...Typography.body, color: Colors.white, fontWeight: '600' },
  list: { padding: Spacing.md, paddingBottom: 80 },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.md },
  cardInfo: { flex: 1 },
  cardTitle: { ...Typography.h4 },
  cardSubtitle: { ...Typography.bodySmall, color: Colors.textSecondary, fontWeight: '600' },
  deleteBtn: { padding: Spacing.sm },
  cardDetails: { flexDirection: 'row', gap: Spacing.lg, marginTop: Spacing.sm, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.border },
  detailText: { ...Typography.caption },
  specGrid: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.sm, backgroundColor: Colors.inputBg, padding: Spacing.sm, borderRadius: BorderRadius.sm },
  specText: { ...Typography.bodySmall, fontWeight: '500' },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { ...Typography.body, color: Colors.textSecondary, marginTop: Spacing.md },
  fab: { position: 'absolute', right: Spacing.lg, bottom: Spacing.lg, width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 6 },
});
