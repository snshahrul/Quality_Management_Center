import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { workOrderOperations } from '../database/operations';
import Hoverable from '../components/Hoverable';

type Nav = NativeStackNavigationProp<RootStackParamList, 'RepairAlterationChoice'>;
type Route = RouteProp<RootStackParamList, 'RepairAlterationChoice'>;

export default function RepairAlterationChoiceScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { equipmentId, clientId } = route.params;

  const handleChoice = async (type: 'repair' | 'alteration') => {
    const now = new Date().toISOString();
    const workOrder = await workOrderOperations.create({
      equipmentId, clientId, type, description: '', status: 'pending', assignedEngineer: '', startDate: now,
    });
    navigation.navigate('WorkOrder', { workOrderId: workOrder.id, equipmentId, clientId });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Work Type</Text>
      <Text style={styles.subtitle}>Choose the type of work to be performed on this equipment</Text>

      <Hoverable style={[styles.choiceCard, { borderColor: Colors.info }]} onPress={() => handleChoice('repair')} hoverColor="rgba(255,255,255,0.06)">
        <View style={[styles.choiceIcon, { backgroundColor: '#1A2A3A' }]}>
          <Ionicons name="build" size={48} color={Colors.info} />
        </View>
        <Text style={styles.choiceTitle}>Repair</Text>
        <Text style={styles.choiceDescription}>Maintenance, fix defects, restore equipment to operational condition</Text>
      </Hoverable>

      <Hoverable style={[styles.choiceCard, { borderColor: Colors.warning }]} onPress={() => handleChoice('alteration')} hoverColor="rgba(255,255,255,0.06)">
        <View style={[styles.choiceIcon, { backgroundColor: '#33291A' }]}>
          <Ionicons name="swap-horizontal" size={48} color={Colors.warning} />
        </View>
        <Text style={styles.choiceTitle}>Alteration</Text>
        <Text style={styles.choiceDescription}>Modify, upgrade, or change the equipment specifications or design</Text>
      </Hoverable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: Spacing.lg },
  title: { ...Typography.h2, textAlign: 'center', marginBottom: Spacing.sm },
  subtitle: { ...Typography.bodySmall, textAlign: 'center', color: Colors.textSecondary, marginBottom: Spacing.xl },
  choiceCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.xl, padding: Spacing.xl, marginBottom: Spacing.lg, alignItems: 'center', borderWidth: 2, elevation: 3 },
  choiceIcon: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md },
  choiceTitle: { ...Typography.h2, marginBottom: Spacing.sm },
  choiceDescription: { ...Typography.bodySmall, textAlign: 'center', color: Colors.textSecondary },
});
