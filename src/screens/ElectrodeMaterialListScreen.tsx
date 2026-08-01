import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { electrodeMaterialOperations } from '../database/operations';
import { ElectrodeMaterial } from '../types';
import Hoverable from '../components/Hoverable';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function ElectrodeMaterialListScreen() {
  const navigation = useNavigation<Nav>();
  const [materials, setMaterials] = useState<ElectrodeMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadData = async () => {
    try {
      const data = await electrodeMaterialOperations.getAll();
      setMaterials(Array.isArray(data) ? data : []);
    } catch { setMaterials([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const filtered = materials.filter(m => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (m.awsSpec || '').toLowerCase().includes(q)
      || (m.enIsoSpec || '').toLowerCase().includes(q)
      || (m.gostSpec || '').toLowerCase().includes(q)
      || (m.jisSpec || '').toLowerCase().includes(q)
      || (m.ksSpec || '').toLowerCase().includes(q)
      || (m.csaSpec || '').toLowerCase().includes(q)
      || (m.werkstoffSpec || '').toLowerCase().includes(q)
      || (m.notes || '').toLowerCase().includes(q);
  });

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading electrode materials...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>Electrode Material Specification</Text>
        <Text style={styles.headerSub}>{materials.length} electrode{materials.length !== 1 ? 's' : ''}</Text>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={Colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search electrodes..."
          placeholderTextColor={Colors.textLight}
          value={search}
          onChangeText={setSearch}
        />
        {search ? (
          <Hoverable onPress={() => setSearch('')} hoverColor="rgba(255,255,255,0.08)">
            <Ionicons name="close-circle" size={18} color={Colors.textSecondary} />
          </Hoverable>
        ) : null}
      </View>

      <ScrollView style={styles.scroll}>
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No electrode materials found</Text>
          </View>
        ) : filtered.map(item => (
          <Hoverable
            key={item.id}
            style={styles.card}
            onPress={() => navigation.navigate('ElectrodeMaterialForm', { materialId: item.id })}
            hoverColor="rgba(255,255,255,0.06)"
          >
            <View style={styles.cardIconWrap}>
              <Ionicons name="flash" size={22} color={Colors.secondary} />
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>{item.awsSpec || 'N/A'}</Text>
              <Text style={styles.cardSub}>{item.enIsoSpec || 'N/A'}</Text>
              <View style={styles.specRow}>
                {item.gostSpec ? <Text style={styles.specTag}>GOST</Text> : null}
                {item.jisSpec ? <Text style={styles.specTag}>JIS</Text> : null}
                {item.ksSpec ? <Text style={styles.specTag}>KS</Text> : null}
                {item.csaSpec ? <Text style={styles.specTag}>CSA</Text> : null}
                {item.werkstoffSpec ? <Text style={styles.specTag}>Werkstoff</Text> : null}
              </View>
            </View>
          </Hoverable>
        ))}
      </ScrollView>

      <Hoverable style={styles.fab} onPress={() => navigation.navigate('ElectrodeMaterialForm', {})} hoverColor="#2563EB">
        <Ionicons name="add" size={28} color={Colors.white} />
      </Hoverable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  loadingText: { marginTop: 12, fontSize: 14, color: Colors.textSecondary },
  headerBar: { backgroundColor: Colors.surface, paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { fontSize: 18, fontWeight: '600', color: Colors.text },
  headerSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, marginHorizontal: 16, marginTop: 12, marginBottom: 4, paddingHorizontal: 12, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border },
  searchInput: { flex: 1, paddingVertical: 10, paddingHorizontal: 8, color: Colors.text, fontSize: 14 },
  scroll: { flex: 1, padding: 16 },
  card: { backgroundColor: Colors.surface, borderRadius: 10, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: Colors.border, flexDirection: 'row', alignItems: 'center' },
  cardIconWrap: { width: 44, height: 44, borderRadius: 8, backgroundColor: 'rgba(245,158,11,0.1)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: Colors.text, marginBottom: 2 },
  cardSub: { fontSize: 12, color: Colors.textSecondary, marginBottom: 6 },
  specRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  specTag: { fontSize: 10, color: Colors.primaryLight, backgroundColor: 'rgba(59,130,246,0.1)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyText: { fontSize: 15, color: Colors.textLight },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.secondary, justifyContent: 'center', alignItems: 'center', elevation: 4 },
});
