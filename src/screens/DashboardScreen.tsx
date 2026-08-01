import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { clientOperations, equipmentOperations } from '../database/operations';
import { getDatabase } from '../database';
import Hoverable from '../components/Hoverable';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function DashboardScreen() {
  const navigation = useNavigation<Nav>();
  const [stats, setStats] = useState({ clients: 0, equipment: 0, pressureVessels: 0, boilers: 0, wps: 0, pqr: 0, wqt: 0, enWps: 0, enPqr: 0, enWqt: 0 });
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    const clients = await clientOperations.getAll();
    const equipment = await equipmentOperations.getAll();
    const db = await getDatabase();
    const wpsCount = await db.getFirstAsync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM welding_procedure_specs');
    const pqrCount = await db.getFirstAsync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM procedure_qualification_records');
    const wqtCount = await db.getFirstAsync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM welder_qualification_tests');
    const enWpsCount = await db.getFirstAsync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM en_wps');
    const enPqrCount = await db.getFirstAsync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM en_pqr');
    const enWqtCount = await db.getFirstAsync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM en_wqt');
    setStats({
      clients: clients.length,
      equipment: equipment.length,
      pressureVessels: equipment.filter(e => e.type === 'pressure_vessel').length,
      boilers: equipment.filter(e => e.type === 'boiler').length,
      wps: wpsCount?.cnt || 0,
      pqr: pqrCount?.cnt || 0,
      wqt: wqtCount?.cnt || 0,
      enWps: enWpsCount?.cnt || 0,
      enPqr: enPqrCount?.cnt || 0,
      enWqt: enWqtCount?.cnt || 0,
    });
  };

  useFocusEffect(useCallback(() => { loadStats(); }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const StatCard = ({ icon, title, value, color }: { icon: string; title: string; value: number; color: string }) => (
    <View style={[styles.statCard, { borderColor: color }]}>
      <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={60} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Quality Management Center</Text>
        <Text style={styles.headerSubtitle}>Equipment Registration | Inspection | Certification | Work Management</Text>
      </View>

      <View style={styles.statsGrid}>
        <StatCard icon="people" title="Clients" value={stats.clients} color={Colors.primary} />
        <StatCard icon="construct" title="Total Equipment" value={stats.equipment} color={Colors.info} />
        <StatCard icon="ellipse" title="Pressure Vessels" value={stats.pressureVessels} color={Colors.secondary} />
        <StatCard icon="flame" title="Boilers" value={stats.boilers} color={Colors.error} />
        <StatCard icon="flame" title="WPS Records" value={stats.wps} color="#E65100" />
        <StatCard icon="document-text" title="PQR Records" value={stats.pqr} color="#1565C0" />
        <StatCard icon="person" title="WQT Records" value={stats.wqt} color="#16c79a" />
        <StatCard icon="flame" title="EN WPS" value={stats.enWps} color="#6A1B9A" />
        <StatCard icon="document-text" title="EN PQR" value={stats.enPqr} color="#00838F" />
        <StatCard icon="person" title="EN WQT" value={stats.enWqt} color="#4E342E" />
      </View>

      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <Hoverable style={styles.actionButton} onPress={() => navigation.navigate('ClientForm', {})} hoverColor="#2563EB">
        <Ionicons name="person-add" size={40} color={Colors.white} />
        <Text style={styles.actionText}>Register New Client</Text>
      </Hoverable>
      <Hoverable style={[styles.actionButton, { backgroundColor: Colors.secondary }]} onPress={() => navigation.navigate('SteelMaterialList')} hoverColor="#D97706">
        <Ionicons name="cube" size={40} color={Colors.white} />
        <Text style={styles.actionText}>Steel Materials Database</Text>
      </Hoverable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { backgroundColor: Colors.primaryDark, padding: Spacing.md, paddingTop: Spacing.xl, alignItems: 'center' },
  headerTitle: { ...Typography.h2, color: Colors.white, marginBottom: 2, textAlign: 'center' },
  headerSubtitle: { ...Typography.bodySmall, color: Colors.white, opacity: 0.7, textAlign: 'center' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: Spacing.sm, gap: Spacing.sm, justifyContent: 'center' },
  statCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.sm, width: '48%', marginBottom: 0, borderWidth: 1, alignItems: 'center', elevation: 1 },
  statValue: { ...Typography.h3, marginVertical: 2 },
  statTitle: { ...Typography.caption },
  sectionTitle: { ...Typography.h3, padding: Spacing.sm, paddingBottom: Spacing.xs, paddingTop: Spacing.md },
  actionButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, marginHorizontal: Spacing.sm, marginBottom: Spacing.xs, padding: Spacing.sm, borderRadius: BorderRadius.md, gap: Spacing.sm },
  actionText: { ...Typography.button, color: Colors.white },
});
