import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Alert } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { steelMaterialOperations } from '../database/operations';
import { SteelMaterial } from '../types';
import Hoverable from '../components/Hoverable';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function SteelMaterialListScreen() {
  const navigation = useNavigation<Nav>();
  const [materials, setMaterials] = useState<SteelMaterial[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const loadMaterials = async () => {
    const data = searchQuery ? await steelMaterialOperations.search(searchQuery) : await steelMaterialOperations.getAll();
    setMaterials(data);
  };

  useFocusEffect(useCallback(() => { loadMaterials(); }, [searchQuery]));

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Delete Material', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await steelMaterialOperations.delete(id); loadMaterials(); } },
    ]);
  };

  const renderMaterial = ({ item }: { item: SteelMaterial }) => (
    <Hoverable style={styles.card} hoverColor="rgba(255,255,255,0.06)" onPress={() => navigation.navigate('SteelMaterialDetail', { materialId: item.id })}>
      <View style={styles.cardHeader}>
        <View style={styles.iconContainer}>
          <Ionicons name="cube" size={24} color={Colors.secondary} />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>{item.materialGrade}</Text>
          <Text style={styles.cardSubtitle}>{item.materialType}</Text>
        </View>
        <Hoverable hoverColor="rgba(255,255,255,0.08)" onPress={() => handleDelete(item.id, item.materialGrade)}>
          <Ionicons name="trash-outline" size={20} color={Colors.error} />
        </Hoverable>
      </View>
      <View style={styles.cardDetails}>
        <Text style={styles.detailText}>Standard: {item.standard}</Text>
        <Text style={styles.detailText}>Tensile: {item.tensileStrength}</Text>
        <Text style={styles.detailText}>Yield: {item.yieldStrength}</Text>
      </View>
    </Hoverable>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color={Colors.textSecondary} />
        <TextInput style={styles.searchInput} value={searchQuery} onChangeText={setSearchQuery} placeholder="Search by grade, type, or standard..." placeholderTextColor={Colors.textLight} />
        {searchQuery ? <Hoverable hoverColor="rgba(255,255,255,0.08)" onPress={() => setSearchQuery('')}><Ionicons name="close-circle" size={20} color={Colors.textSecondary} /></Hoverable> : null}
      </View>
      <FlatList
        data={materials}
        keyExtractor={item => item.id}
        renderItem={renderMaterial}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="cube-outline" size={64} color={Colors.textLight} />
            <Text style={styles.emptyText}>No materials found</Text>
          </View>
        }
      />
      <Hoverable style={styles.fab} hoverColor="#D97706" onPress={() => navigation.navigate('SteelMaterialForm', {})}>
        <Ionicons name="add" size={28} color={Colors.white} />
      </Hoverable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, margin: Spacing.md, padding: Spacing.sm, borderRadius: BorderRadius.md, elevation: 2, gap: Spacing.sm },
  searchInput: { flex: 1, ...Typography.body, color: Colors.text },
  list: { padding: Spacing.md, paddingBottom: 80 },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#33291A', justifyContent: 'center', alignItems: 'center', marginRight: Spacing.md },
  cardInfo: { flex: 1 },
  cardTitle: { ...Typography.h4 },
  cardSubtitle: { ...Typography.bodySmall, color: Colors.textSecondary, fontWeight: '600' },
  cardDetails: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, marginTop: Spacing.sm, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.border },
  detailText: { ...Typography.caption },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyText: { ...Typography.body, color: Colors.textSecondary, marginTop: Spacing.md },
  fab: { position: 'absolute', right: Spacing.lg, bottom: Spacing.lg, width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.secondary, justifyContent: 'center', alignItems: 'center', elevation: 6 },
});
