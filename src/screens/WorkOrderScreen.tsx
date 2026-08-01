import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useFocusEffect, useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { workOrderOperations } from '../database/operations';
import { WorkOrder } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'WorkOrder'>;

export default function WorkOrderScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { workOrderId } = route.params;
  const [workOrder, setWorkOrder] = useState<WorkOrder | null>(null);

  useFocusEffect(useCallback(() => {
    workOrderOperations.getById(workOrderId).then(setWorkOrder);
  }, [workOrderId]));

  const forms = [
    { title: 'Assessment Form', icon: 'clipboard', color: Colors.info, route: 'AssessmentForm' as const, desc: 'Equipment condition assessment and defect analysis', reportRoute: 'AssessmentFormReport' as const },
    { title: 'Method Statement', icon: 'document-text', color: Colors.primary, route: 'MethodStatement' as const, desc: 'Step-by-step work procedure documentation' },
    { title: 'Inspection Test Plan', icon: 'checkmark-circle', color: Colors.secondary, route: 'InspectionTestPlan' as const, desc: 'Quality inspection points and acceptance criteria' },
    { title: 'Job & Safety Analysis', icon: 'shield-checkmark', color: Colors.error, route: 'JobSafetyAnalysis' as const, desc: 'Hazard identification and risk assessment' },
    { title: 'Job Completion Report', icon: 'checkmark-done', color: Colors.primary, route: 'JobCompletionReport' as const, desc: 'Completion report with welder info, photo log & sign-off' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerCard}>
        <Text style={styles.headerTitle}>Work Order</Text>
        <View style={styles.badgeRow}>
          <View style={[styles.badge, { backgroundColor: workOrder?.type === 'repair' ? '#1A2A3A' : '#33291A' }]}>
            <Text style={[styles.badgeText, { color: workOrder?.type === 'repair' ? Colors.info : Colors.warning }]}>
              {workOrder?.type === 'repair' ? 'REPAIR' : 'ALTERATION'}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: Colors.primaryDark + '30' }]}>
            <Text style={[styles.badgeText, { color: Colors.primaryLight }]}>{workOrder?.status?.toUpperCase()}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Work Forms</Text>
      {forms.map((form) => (
        <View key={form.route}>
          <TouchableOpacity
            style={styles.formCard}
            onPress={() => navigation.navigate(form.route, { workOrderId })}
          >
            <View style={[styles.formIcon, { backgroundColor: `${form.color}20` }]}>
              <Ionicons name={form.icon as keyof typeof Ionicons.glyphMap} size={20} color={form.color} />
            </View>
            <View style={styles.formInfo}>
              <Text style={styles.formTitle}>{form.title}</Text>
              <Text style={styles.formDesc}>{form.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.textLight} />
          </TouchableOpacity>
          {'reportRoute' in form && form.reportRoute && (
            <TouchableOpacity
              style={styles.reportLink}
              onPress={() => navigation.navigate(form.reportRoute as any, { workOrderId })}
            >
              <Ionicons name="document-text" size={12} color={Colors.secondary} />
              <Text style={styles.reportLinkText}>View Inspection Report</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md },
  headerCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md, borderLeftWidth: 3, borderLeftColor: Colors.primary },
  headerTitle: { ...Typography.h3, color: Colors.text, marginBottom: Spacing.sm },
  badgeRow: { flexDirection: 'row', gap: Spacing.sm },
  badge: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.sm },
  badgeText: { ...Typography.caption, fontWeight: 'bold' },
  sectionTitle: { ...Typography.h3, marginBottom: Spacing.sm },
  formCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.sm, marginBottom: Spacing.xs, elevation: 1 },
  formIcon: { width: 40, height: 40, borderRadius: BorderRadius.md, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.sm },
  formInfo: { flex: 1 },
  formTitle: { ...Typography.h4, marginBottom: 1 },
  formDesc: { ...Typography.caption },
  reportLink: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.md, paddingBottom: Spacing.xs, marginTop: -Spacing.xs },
  reportLinkText: { ...Typography.caption, color: Colors.secondary, fontWeight: '600' },
});
