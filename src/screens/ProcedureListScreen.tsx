import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { procedureOperations } from '../database/operations';
import { Procedure } from '../types';
import Hoverable from '../components/Hoverable';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function ProcedureListScreen() {
  const navigation = useNavigation<Nav>();
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    procedureOperations.getAll()
      .then(data => { if (mounted) setProcedures(Array.isArray(data) ? data : []); })
      .catch(() => { if (mounted) setProcedures([]); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const parseContent = (content: string) => {
    try { return JSON.parse(content); } catch { return {}; }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading procedures...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>Procedures</Text>
        <Text style={styles.headerSub}>{procedures.length} procedure{procedures.length !== 1 ? 's' : ''}</Text>
      </View>
      <ScrollView style={styles.scroll}>
        {procedures.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No procedures found</Text>
          </View>
        ) : procedures.map(item => {
          const content = parseContent(item.content);
          return (
            <Hoverable
              key={item.id || Math.random().toString()}
              style={styles.card}
              hoverColor="rgba(255,255,255,0.06)"
              onPress={() => {
                try { navigation.navigate('ProcedureDetail', { procedureId: item.id }); } catch (e) { console.error(e); }
              }}
            >
              <View style={styles.cardRow}>
                <View style={styles.iconBox}>
                  <Ionicons name="document-text" size={22} color={Colors.primary} />
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle}>{item.name || 'Untitled'}</Text>
                  <Text style={styles.cardCode}>{item.code || ''} | {item.regulationRef || ''}</Text>
                  <Text style={styles.cardMeta}>{item.rev || ''} | {item.revDate || ''}</Text>
                </View>
              </View>
            </Hoverable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  loadingText: { marginTop: 12, fontSize: 14, color: Colors.textSecondary },
  headerBar: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: 18, fontWeight: '600', color: Colors.text },
  headerSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  scroll: { flex: 1, padding: 16 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#1a2744',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  cardCode: { fontSize: 12, color: Colors.textSecondary, marginBottom: 2 },
  cardMeta: { fontSize: 11, color: Colors.textLight },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyText: { fontSize: 15, color: Colors.textLight },
});
