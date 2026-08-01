import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useFocusEffect, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { steelMaterialOperations } from '../database/operations';
import { SteelMaterial } from '../types';

type Route = RouteProp<RootStackParamList, 'SteelMaterialDetail'>;

export default function SteelMaterialDetailScreen() {
  const route = useRoute<Route>();
  const { materialId } = route.params;
  const [material, setMaterial] = useState<SteelMaterial | null>(null);

  useFocusEffect(useCallback(() => {
    steelMaterialOperations.getById(materialId).then(setMaterial);
  }, [materialId]));

  if (!material) return <View style={styles.container}><Text style={styles.loading}>Loading...</Text></View>;

  const DetailRow = ({ icon, label, value }: { icon: string; label: string; value: string }) => (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={18} color={Colors.secondary} />
      </View>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value || 'N/A'}</Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerCard}>
        <Ionicons name="cube" size={48} color={Colors.white} />
        <Text style={styles.headerTitle}>{material.materialGrade}</Text>
        <Text style={styles.headerSubtitle}>{material.materialType}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Identification</Text>
        <DetailRow icon="bookmark" label="Standard" value={material.standard} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Mechanical Properties</Text>
        <DetailRow icon="bar-chart" label="Tensile Strength" value={material.tensileStrength} />
        <DetailRow icon="trending-up" label="Yield Strength" value={material.yieldStrength} />
        <DetailRow icon="resize" label="Elongation" value={material.elongation} />
        <DetailRow icon="flash" label="Impact Strength" value={material.impactStrength} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Chemical & Physical</Text>
        <DetailRow icon="flask" label="Chemical Composition" value={material.chemicalComposition} />
        <DetailRow icon="ruler" label="Max Thickness" value={material.maxThickness} />
        <DetailRow icon="thermometer" label="Temperature Range" value={material.temperatureRange} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Applications</Text>
        <DetailRow icon="construct" label="Applications" value={material.applications} />
        <DetailRow icon="document-text" label="Notes" value={material.notes} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 40 },
  loading: { ...Typography.body, textAlign: 'center', marginTop: 40, color: Colors.textSecondary },
  headerCard: { backgroundColor: '#33291A', padding: Spacing.xl, alignItems: 'center' },
  headerTitle: { ...Typography.h1, color: Colors.white, marginTop: Spacing.sm },
  headerSubtitle: { ...Typography.body, color: Colors.white, opacity: 0.7 },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, margin: Spacing.md, marginBottom: 0, elevation: 2 },
  cardTitle: { ...Typography.h3, marginBottom: Spacing.md, color: Colors.secondary },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  detailIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#33291A', justifyContent: 'center', alignItems: 'center', marginRight: Spacing.md },
  detailContent: { flex: 1 },
  detailLabel: { ...Typography.caption, fontWeight: '600' },
  detailValue: { ...Typography.body, marginTop: 2 },
});
