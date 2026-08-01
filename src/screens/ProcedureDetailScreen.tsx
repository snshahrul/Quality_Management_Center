import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { procedureOperations } from '../database/operations';
import { Procedure } from '../types';

type Route = RouteProp<RootStackParamList, 'ProcedureDetail'>;

export default function ProcedureDetailScreen() {
  const route = useRoute<Route>();
  const navigation = useNavigation();
  const { procedureId } = route.params || {};
  const [procedure, setProcedure] = useState<Procedure | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (procedureId) loadProcedure();
  }, [procedureId]);

  const loadProcedure = async () => {
    try {
      const data = await procedureOperations.getById(procedureId!);
      setProcedure(data);
    } catch (err) {
      console.error('Failed to load procedure:', err);
      setError('Failed to load procedure');
    } finally {
      setLoading(false);
    }
  };

  const parseContent = (content: string) => {
    try { return JSON.parse(content); } catch { return {}; }
  };

  const handlePrint = async () => {
    if (!procedure) return;
    const c = parseContent(procedure.content);

    const e = (s: string) => s ? String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : '';

    const referencesHtml = (c.references || []).map((r: string) => `<li>${e(r)}</li>`).join('');
    const definitionsHtml = (c.definitions || []).map((d: string) => {
      const parts = d.split(':');
      const term = parts[0]?.trim() || '';
      const def = parts.slice(1).join(':').trim();
      return `<tr><td class="label">${e(term)}</td><td class="value">${e(def)}</td></tr>`;
    }).join('');
    const hazardsHtml = (c.hazards || []).map((h: string) => `<li>${e(h)}</li>`).join('');
    const ppeHtml = (c.ppe || []).map((p: string) => `<li>${e(p)}</li>`).join('');
    const prereqHtml = (c.prerequisites || []).map((p: string) => `<li>${e(p)}</li>`).join('');
    const equipmentHtml = (c.equipment || []).map((eq: string) => `<li>${e(eq)}</li>`).join('');
    const procedureStepsHtml = (c.procedure || []).map((s: string) => `<li>${e(s)}</li>`).join('');
    const acceptanceHtml = (c.acceptanceCriteria || []).map((a: string) => `<li>${e(a)}</li>`).join('');
    const safetyHtml = (c.safetyRequirements || []).map((s: string) => `<li>${e(s)}</li>`).join('');
    const emergencyHtml = (c.emergencyProcedures || []).map((s: string) => `<li>${e(s)}</li>`).join('');

    let responsibilitiesHtml = '';
    if (c.responsibilities && c.responsibilities.length > 0) {
      const rows = c.responsibilities.map((r: any) =>
        `<tr><td class="label">${e(r.role)}</td><td class="value">${e(r.duty)}</td></tr>`
      ).join('');
      responsibilitiesHtml = `
      <table class="ft" style="margin-top:6pt;">
        <tr><td colspan="2" class="section-header">Responsibilities</td></tr>
        ${rows}
      </table>`;
    }

    let revisionHtml = '';
    if (c.revisionHistory && c.revisionHistory.length > 0) {
      const rows = c.revisionHistory.map((r: any) =>
        `<tr><td>${e(r.rev)}</td><td>${e(r.date)}</td><td>${e(r.description)}</td></tr>`
      ).join('');
      revisionHtml = `
      <table class="ft" style="margin-top:6pt;">
        <tr><th class="th" style="width:20%">Revision</th><th class="th" style="width:20%">Date</th><th class="th">Description</th></tr>
        ${rows}
      </table>`;
    }

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${e(procedure.name)}</title>
<style>
  @page { size: A4; margin: 12mm 10mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, Helvetica, sans-serif; font-size: 9pt; color: #1a1a1a; line-height: 1.4; }
  h1 { text-align: center; font-size: 15pt; font-weight: 700; color: #1a56db; margin: 0 0 4pt 0; }
  .subtitle { text-align: center; font-size: 8pt; color: #666; margin-bottom: 8pt; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 6pt; }
  table.ft { border: 1.5pt solid #333; }
  table.ft th, table.ft td { border: 0.75pt solid #999; padding: 3pt 5pt; vertical-align: top; }
  table.ft td.label { background: #f5f6fa; font-weight: 600; width: 26%; color: #333; white-space: nowrap; font-size: 8.5pt; }
  table.ft td.value { width: 74%; }
  .section-header { background: #1a56db; color: #fff; font-weight: 700; font-size: 9.5pt; padding: 4pt 6pt; text-transform: uppercase; letter-spacing: 0.4pt; }
  .info-bar { display: flex; justify-content: space-between; background: #f0f4fa; border: 0.75pt solid #999; padding: 4pt 8pt; margin-bottom: 6pt; font-size: 8.5pt; }
  .info-bar span { font-weight: 600; }
  .content-section { margin-bottom: 8pt; }
  .content-section h3 { font-size: 10pt; font-weight: 700; color: #1a3a6e; margin-bottom: 4pt; border-bottom: 1pt solid #1a56db; padding-bottom: 2pt; }
  .content-section ul { margin-left: 16pt; margin-bottom: 4pt; }
  .content-section li { margin-bottom: 2pt; }
  ol { margin-left: 16pt; margin-bottom: 4pt; }
  ol li { margin-bottom: 3pt; padding-left: 4pt; }
  .footer { text-align: center; font-size: 7.5pt; color: #999; margin-top: 12pt; padding-top: 6pt; border-top: 0.5pt solid #ccc; }
</style>
</head>
<body>

<h1>${e(procedure.name)}</h1>
<div class="subtitle">Quality Management Center — Standard Operating Procedure</div>

<div class="info-bar">
  <div><span>Code:</span> ${e(procedure.code)}</div>
  <div><span>Regulation Reference:</span> ${e(procedure.regulationRef)}</div>
  <div><span>${e(procedure.rev)}</span> | <span>Date:</span> ${e(procedure.revDate)}</div>
</div>

${c.purpose ? `
<div class="content-section">
  <h3>1. Purpose</h3>
  <p>${e(c.purpose)}</p>
</div>` : ''}

${c.scope ? `
<div class="content-section">
  <h3>2. Scope</h3>
  <p>${e(c.scope)}</p>
</div>` : ''}

${referencesHtml ? `
<div class="content-section">
  <h3>3. References</h3>
  <ul>${referencesHtml}</ul>
</div>` : ''}

${definitionsHtml ? `
<table class="ft">
  <tr><td colspan="2" class="section-header">4. Definitions</td></tr>
  ${definitionsHtml}
</table>` : ''}

${hazardsHtml ? `
<div class="content-section">
  <h3>5. Hazards</h3>
  <ul>${hazardsHtml}</ul>
</div>` : ''}

${ppeHtml ? `
<div class="content-section">
  <h3>6. Personal Protective Equipment (PPE)</h3>
  <ul>${ppeHtml}</ul>
</div>` : ''}

${prereqHtml ? `
<div class="content-section">
  <h3>7. Prerequisites</h3>
  <ul>${prereqHtml}</ul>
</div>` : ''}

    ${equipmentHtml ? `
<div class="content-section">
  <h3>8. Equipment Required</h3>
  <ul>${equipmentHtml}</ul>
</div>` : ''}

${c.testParameters && c.testParameters.length > 0 ? `
<table class="ft" style="margin-top:6pt;">
  <tr><td colspan="3" class="section-header">Test Parameters (per code UG-99 / B31.3)</td></tr>
  <tr>
    <th class="th" style="width:30%;background:#e8edf5;text-align:left;padding:4pt 6pt;">Parameter</th>
    <th class="th" style="width:45%;background:#e8edf5;text-align:left;padding:4pt 6pt;">Specification</th>
    <th class="th" style="width:25%;background:#e8edf5;text-align:left;padding:4pt 6pt;">Reference</th>
  </tr>
  ${c.testParameters.map((tp: any) => `<tr><td style="padding:3pt 6pt;font-weight:600;">${e(tp.parameter)}</td><td style="padding:3pt 6pt;">${e(tp.specification)}</td><td style="padding:3pt 6pt;font-size:8pt;color:#555;">${e(tp.reference)}</td></tr>`).join('')}
</table>` : ''}

${procedureStepsHtml ? `
<div class="content-section">
  <h3>9. Procedure Steps</h3>
  <ol>${procedureStepsHtml}</ol>
</div>` : ''}

${acceptanceHtml ? `
<div class="content-section">
  <h3>10. Acceptance Criteria</h3>
  <ul>${acceptanceHtml}</ul>
</div>` : ''}

${safetyHtml ? `
<div class="content-section">
  <h3>11. Safety Requirements</h3>
  <ul>${safetyHtml}</ul>
</div>` : ''}

${emergencyHtml ? `
<div class="content-section">
  <h3>12. Emergency Procedures</h3>
  <ul>${emergencyHtml}</ul>
</div>` : ''}

${responsibilitiesHtml}

${revisionHtml}

<div class="footer">Quality Management Center &mdash; ${e(procedure.code)} ${e(procedure.rev)} | Printed: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>

</body>
</html>`;

    if (Platform.OS === 'web') {
      const win = window.open('', '_blank');
      if (!win) {
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        return;
      }
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 500);
    } else {
      const Print = await import('expo-print');
      Print.printAsync({ html });
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading procedure...</Text>
      </View>
    );
  }

  if (!procedure) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.textLight} />
        <Text style={styles.emptyText}>Procedure not found</Text>
      </View>
    );
  }

  const content = parseContent(procedure.content);

  const renderSection = (title: string, items: string[]) => {
    if (!items || items.length === 0) return null;
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {items.map((item, i) => (
          <Text key={i} style={styles.listItem}>• {item}</Text>
        ))}
      </View>
    );
  };

  const renderNumberedSection = (title: string, items: string[]) => {
    if (!items || items.length === 0) return null;
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {items.map((item, i) => (
          <Text key={i} style={styles.numberedItem}>{item}</Text>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.topTitle} numberOfLines={1}>{procedure.name}</Text>
        <TouchableOpacity onPress={handlePrint} style={styles.printBtn}>
          <Ionicons name="print" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Code</Text>
              <Text style={styles.infoValue}>{procedure.code}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Revision</Text>
              <Text style={styles.infoValue}>{procedure.rev}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Rev. Date</Text>
              <Text style={styles.infoValue}>{procedure.revDate}</Text>
            </View>
          </View>
          <View style={styles.infoFull}>
            <Text style={styles.infoLabel}>Regulation Reference</Text>
            <Text style={styles.infoValue}>{procedure.regulationRef}</Text>
          </View>
        </View>

        {content.purpose ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>1. Purpose</Text>
            <Text style={styles.bodyText}>{content.purpose}</Text>
          </View>
        ) : null}

        {content.scope ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>2. Scope</Text>
            <Text style={styles.bodyText}>{content.scope}</Text>
          </View>
        ) : null}

        {renderSection('3. References', content.references)}
        {renderSection('4. Hazards', content.hazards)}
        {renderSection('5. Personal Protective Equipment (PPE)', content.ppe)}
        {renderSection('6. Prerequisites', content.prerequisites)}
        {renderSection('7. Equipment Required', content.equipment)}

        {content.testParameters && content.testParameters.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Test Parameters (per code UG-99 / B31.3)</Text>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, { width: '28%' }]}>Parameter</Text>
              <Text style={[styles.tableHeaderCell, { width: '47%' }]}>Specification</Text>
              <Text style={[styles.tableHeaderCell, { width: '25%' }]}>Reference</Text>
            </View>
            {content.testParameters.map((tp: any, i: number) => (
              <View key={i} style={styles.tableRow}>
                <Text style={[styles.tableCell, { width: '28%', fontWeight: '600' }]}>{tp.parameter}</Text>
                <Text style={[styles.tableCell, { width: '47%' }]}>{tp.specification}</Text>
                <Text style={[styles.tableCell, { width: '25%', fontSize: 11, color: Colors.textSecondary }]}>{tp.reference}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {renderNumberedSection('8. Procedure Steps', content.procedure)}
        {renderSection('9. Acceptance Criteria', content.acceptanceCriteria)}
        {renderSection('10. Safety Requirements', content.safetyRequirements)}
        {renderSection('11. Emergency Procedures', content.emergencyProcedures)}

        {content.definitions && content.definitions.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Definitions</Text>
            {content.definitions.map((def: string, i: number) => {
              const parts = def.split(':');
              const term = parts[0]?.trim() || '';
              const definition = parts.slice(1).join(':').trim();
              return (
                <View key={i} style={styles.defRow}>
                  <Text style={styles.defTerm}>{term}:</Text>
                  <Text style={styles.defBody}>{definition}</Text>
                </View>
              );
            })}
          </View>
        ) : null}

        {content.responsibilities && content.responsibilities.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Responsibilities</Text>
            {content.responsibilities.map((r: any, i: number) => (
              <View key={i} style={styles.respRow}>
                <Text style={styles.respRole}>{r.role}</Text>
                <Text style={styles.respDuty}>{r.duty}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {content.revisionHistory && content.revisionHistory.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Revision History</Text>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, { width: 60 }]}>Rev</Text>
              <Text style={[styles.tableHeaderCell, { width: 90 }]}>Date</Text>
              <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Description</Text>
            </View>
            {content.revisionHistory.map((r: any, i: number) => (
              <View key={i} style={styles.tableRow}>
                <Text style={[styles.tableCell, { width: 60 }]}>{r.rev}</Text>
                <Text style={[styles.tableCell, { width: 90 }]}>{r.date}</Text>
                <Text style={[styles.tableCell, { flex: 1 }]}>{r.description}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  loadingText: { ...Typography.body, color: Colors.textSecondary, marginTop: Spacing.md },
  emptyText: { ...Typography.body, color: Colors.textLight, marginTop: Spacing.md },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: { padding: Spacing.sm },
  topTitle: { flex: 1, ...Typography.h4, color: Colors.text, textAlign: 'center', marginHorizontal: Spacing.sm },
  printBtn: { padding: Spacing.sm },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.md },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.md },
  infoItem: { flex: 1 },
  infoFull: { marginTop: Spacing.xs },
  infoLabel: { ...Typography.caption, color: Colors.textSecondary, marginBottom: 2 },
  infoValue: { ...Typography.body, color: Colors.text, fontWeight: '500' },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.primary,
    marginBottom: Spacing.sm,
    paddingBottom: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  bodyText: { ...Typography.body, color: Colors.text, lineHeight: 20 },
  listItem: { ...Typography.body, color: Colors.text, marginBottom: 4, lineHeight: 20 },
  numberedItem: { ...Typography.body, color: Colors.text, marginBottom: 6, lineHeight: 20, paddingLeft: 8 },
  defRow: { marginBottom: Spacing.sm },
  defTerm: { ...Typography.body, color: Colors.text, fontWeight: '600', marginBottom: 2 },
  defBody: { ...Typography.body, color: Colors.textSecondary, lineHeight: 20 },
  respRow: { marginBottom: Spacing.sm },
  respRole: { ...Typography.body, color: Colors.primary, fontWeight: '600', marginBottom: 2 },
  respDuty: { ...Typography.body, color: Colors.text, lineHeight: 20 },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: Colors.primary + '15',
    padding: Spacing.sm,
    borderRadius: 4,
    marginBottom: 4,
  },
  tableHeaderCell: { ...Typography.caption, color: Colors.primary, fontWeight: '700' },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  tableCell: { ...Typography.body, color: Colors.text, fontSize: 12 },
});
