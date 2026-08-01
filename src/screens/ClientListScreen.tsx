import React, { useState, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, Modal, Animated } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { clientOperations } from '../database/operations';
import { Client } from '../types';
import Hoverable from '../components/Hoverable';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function ClientListScreen() {
  const navigation = useNavigation<Nav>();
  const [clients, setClients] = useState<Client[]>([]);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);

  const loadClients = async () => {
    const data = await clientOperations.getAll();
    setClients(data);
  };

  useFocusEffect(useCallback(() => { loadClients(); }, []));

  const handleDelete = (id: string, name: string) => {
    setPendingDelete({ id, name });
    setConfirmVisible(true);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    await clientOperations.delete(pendingDelete.id);
    setConfirmVisible(false);
    setPendingDelete(null);
    loadClients();
  };

  const renderClient = ({ item }: { item: Client }) => (
    <Hoverable style={styles.card} onPress={() => navigation.navigate('EquipmentList', { clientId: item.id })} hoverColor="rgba(255,255,255,0.06)">
      <View style={styles.cardHeader}>
        <View style={styles.iconContainer}>
          <Ionicons name="business" size={24} color={Colors.primary} />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>{item.companyName}</Text>
          <Text style={styles.cardSubtitle}>{item.contactPerson}</Text>
        </View>
        <Hoverable onPress={() => handleDelete(item.id, item.companyName)} style={styles.deleteBtn} hoverColor="rgba(255,255,255,0.08)">
          <Ionicons name="trash-outline" size={20} color={Colors.error} />
        </Hoverable>
      </View>
      <View style={styles.cardDetails}>
        <Text style={styles.detailText}>
          <Ionicons name="call-outline" size={12} color={Colors.textSecondary} /> {item.phone}
        </Text>
        <Text style={styles.detailText}>
          <Ionicons name="mail-outline" size={12} color={Colors.textSecondary} /> {item.email}
        </Text>
      </View>
    </Hoverable>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={clients}
        keyExtractor={item => item.id}
        renderItem={renderClient}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={64} color={Colors.textLight} />
            <Text style={styles.emptyText}>No clients registered yet</Text>
          </View>
        }
      />

      <Modal visible={confirmVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="warning" size={40} color={Colors.error} />
            <Text style={styles.modalTitle}>Delete Client</Text>
            <Text style={styles.modalBody}>Are you sure you want to delete "{pendingDelete?.name}"?</Text>
            <View style={styles.modalActions}>
              <Hoverable style={styles.cancelBtn} onPress={() => { setConfirmVisible(false); setPendingDelete(null); }} hoverColor="rgba(255,255,255,0.08)">
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Hoverable>
              <Hoverable style={styles.deleteConfirmBtn} onPress={confirmDelete} hoverColor="rgba(255,255,255,0.08)">
                <Text style={styles.deleteConfirmBtnText}>Delete</Text>
              </Hoverable>
            </View>
          </View>
        </View>
      </Modal>

      <Hoverable style={styles.fab} onPress={() => navigation.navigate('ClientForm', {})} hoverColor="#2563EB">
        <Ionicons name="add" size={28} color={Colors.white} />
      </Hoverable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.md, paddingBottom: 80 },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.surfaceElevated, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.md },
  cardInfo: { flex: 1 },
  cardTitle: { ...Typography.h4 },
  cardSubtitle: { ...Typography.bodySmall, color: Colors.textSecondary },
  deleteBtn: { padding: Spacing.sm },
  cardDetails: { flexDirection: 'row', gap: Spacing.lg, marginTop: Spacing.sm, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.border },
  detailText: { ...Typography.caption },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { ...Typography.body, color: Colors.textSecondary, marginTop: Spacing.md },
  fab: { position: 'absolute', right: Spacing.lg, bottom: Spacing.lg, width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 6 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.xl, width: 320, alignItems: 'center', gap: Spacing.md },
  modalTitle: { ...Typography.h3, textAlign: 'center' },
  modalBody: { ...Typography.body, textAlign: 'center', color: Colors.textSecondary },
  modalActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
  cancelBtn: { flex: 1, padding: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  cancelBtnText: { ...Typography.button, color: Colors.text },
  deleteConfirmBtn: { flex: 1, padding: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: Colors.error, alignItems: 'center' },
  deleteConfirmBtnText: { ...Typography.button, color: Colors.white },
});
