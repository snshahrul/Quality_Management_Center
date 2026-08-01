import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useNavigation, useRoute, useFocusEffect, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { thicknessMeasurementOperations, clientOperations, equipmentOperations } from '../database/operations';
import { ThicknessMeasurement, Circuit, InspectionRecord } from '../types';
import { Platform } from 'react-native';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'ThicknessMeasurement'>;

const SECTIONS = ['Vessel', 'Readings', 'ASME', 'FFS', 'Trend', 'Report'];

const MATERIAL_STRESS: Record<string, number> = {
  'SA-516-70': 137.9, 'SA-516-60': 120.7, 'SA-106-B': 117.9,
  'SA-335-P11': 108.3, 'SA-240-316L': 115.2,
};

const MATERIAL_OPTIONS = Object.keys(MATERIAL_STRESS);

function toFixed(v: number | undefined | null, d = 3) { return v != null ? Number(v.toFixed(d)) : 0; }

export default function ThicknessMeasurementScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { measurementId } = route.params || {};

  const [activeTab, setActiveTab] = useState(0);
  const [toastMsg, setToastMsg] = useState('');

  // Vessel fields
  const [vesselTag, setVesselTag] = useState(''); const [description, setDescription] = useState('');
  const [pidRef, setPidRef] = useState(''); const [serviceFluid, setServiceFluid] = useState('');
  const [material, setMaterial] = useState('SA-516-70');
  const [nominalOD, setNominalOD] = useState('600'); const [nominalWall, setNominalWall] = useState('12.5');
  const [millUT, setMillUT] = useState('12.5'); const [designPressure, setDesignPressure] = useState('1500');
  const [designTemp, setDesignTemp] = useState('150'); const [corrosionAllowance, setCorrosionAllowance] = useState('3.0');
  const [inServiceDate, setInServiceDate] = useState('');
  const [inspectorName, setInspectorName] = useState(''); const [inspectorCert, setInspectorCert] = useState('');
  const [inspectionDate, setInspectionDate] = useState(''); const [nextDueDate, setNextDueDate] = useState('');

  // Circuits
  const [circuits, setCircuits] = useState<Circuit[]>([{ id: 'circuit_1', name: 'Shell Course 1' }]);
  const [selectedCircuit, setSelectedCircuit] = useState('circuit_1');

  // Readings
  const [gridRows, setGridRows] = useState('3'); const [gridCols, setGridCols] = useState('4');
  const [readings, setReadings] = useState<Record<string, Record<string, number | null>>>({});

  // History
  const [inspectionHistory, setInspectionHistory] = useState<InspectionRecord[]>([]);

  // ASME
  const [asmeType, setAsmeType] = useState('shell');
  const [asmeEfficiency, setAsmeEfficiency] = useState('1.0');
  const [asmeMinThickness, setAsmeMinThickness] = useState(0);

  // Trend
  const [trendType, setTrendType] = useState('ltr');

  // Report
  const [savedId, setSavedId] = useState<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (measurementId) {
      thicknessMeasurementOperations.getById(measurementId).then(d => {
        if (!d) return;
        setVesselTag(d.vesselTag); setDescription(d.description); setPidRef(d.pidRef);
        setServiceFluid(d.serviceFluid); setMaterial(d.material);
        setNominalOD(String(d.nominalOD || '')); setNominalWall(String(d.nominalWall || ''));
        setMillUT(String(d.millUT || '')); setDesignPressure(String(d.designPressure || ''));
        setDesignTemp(String(d.designTemp || '')); setCorrosionAllowance(String(d.corrosionAllowance || ''));
        setInServiceDate(d.inServiceDate); setInspectorName(d.inspectorName);
        setInspectorCert(d.inspectorCert); setInspectionDate(d.inspectionDate);
        setNextDueDate(d.nextDueDate);
        if (d.circuits) setCircuits(JSON.parse(d.circuits));
        if (d.readings) setReadings(JSON.parse(d.readings));
        if (d.inspectionHistory) setInspectionHistory(JSON.parse(d.inspectionHistory));
        setAsmeMinThickness(d.asmeMinThickness);
        setSavedId(d.id);
      });
    }
  }, [measurementId]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (!inspectionDate) setInspectionDate(today);
    if (!inServiceDate) setInServiceDate(today);
  }, []);

  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(''), 2500); };

  const getCircuitReadings = () => readings[selectedCircuit] || {};

  const updateReading = (row: number, col: number, value: string) => {
    setReadings(prev => {
      const c = { ...(prev[selectedCircuit] || {}) };
      c[`${row}-${col}`] = value === '' ? null : parseFloat(value);
      return { ...prev, [selectedCircuit]: c };
    });
  };

  const readingValue = (row: number, col: number): string => {
    const v = getCircuitReadings()[`${row}-${col}`];
    return v != null ? String(v) : '';
  };

  const allReadingsFlat = (): number[] => {
    const result: number[] = [];
    for (const cId in readings) {
      for (const key in readings[cId]) {
        if (readings[cId][key] != null) result.push(readings[cId][key]!);
      }
    }
    return result;
  };

  const addCircuit = () => {
    const name = `Circuit ${circuits.length + 1}`;
    const id = `circuit_${Date.now()}`;
    setCircuits(prev => [...prev, { id, name }]);
    showToast(`Circuit "${name}" added`);
  };

  const removeCircuit = (id: string) => {
    if (circuits.length <= 1) { showToast('Cannot remove last circuit'); return; }
    setCircuits(prev => prev.filter(c => c.id !== id));
    if (selectedCircuit === id) setSelectedCircuit(circuits[0].id === id ? circuits[1]?.id || circuits[0].id : selectedCircuit);
  };

  const calculateASME = () => {
    const P = (parseFloat(designPressure) || 0) / 1000;
    const OD = parseFloat(nominalOD) || 0;
    const CA = parseFloat(corrosionAllowance) || 0;
    const radius = OD / 2;
    const S = MATERIAL_STRESS[material] || 137.9;
    const E = parseFloat(asmeEfficiency);
    let tRequired = 0;
    if (asmeType === 'shell') tRequired = (P * radius) / (S * E - 0.6 * P);
    else if (asmeType === 'head') tRequired = (P * OD) / (2 * S * E - 0.2 * P);
    else tRequired = (P * radius) / (2 * S * E - 0.2 * P);
    const total = tRequired + CA;
    setAsmeMinThickness(toFixed(total));
    showToast(`ASME min required: ${toFixed(total)} mm`);
  };

  const getCorrosionRate = (circuitId?: string): number => {
    const targetId = circuitId || selectedCircuit;
    const hist = inspectionHistory.filter(h => h.circuitId === targetId);
    if (hist.length < 2) return 0;
    hist.sort((a, b) => a.date.localeCompare(b.date));
    const first = hist[0]; const last = hist[hist.length - 1];
    const years = (new Date(last.date).getTime() - new Date(first.date).getTime()) / (365.25 * 24 * 3600 * 1000);
    if (years <= 0) return 0;
    if (trendType === 'ltr') return (first.minThickness - last.minThickness) / years;
    const prev = hist[hist.length - 2];
    const shortYears = (new Date(last.date).getTime() - new Date(prev.date).getTime()) / (365.25 * 24 * 3600 * 1000);
    if (shortYears <= 0) return 0;
    return (prev.minThickness - last.minThickness) / shortYears;
  };

  const saveHistory = () => {
    const vals = allReadingsFlat();
    if (vals.length === 0) { showToast('No readings to save'); return; }
    const minR = Math.min(...vals);
    const avgR = vals.reduce((a, b) => a + b, 0) / vals.length;
    const circuit = circuits.find(c => c.id === selectedCircuit);
    const rec: InspectionRecord = {
      circuitId: selectedCircuit, circuitName: circuit?.name || selectedCircuit,
      date: new Date().toISOString().split('T')[0],
      minThickness: toFixed(minR, 2), avgThickness: toFixed(avgR, 2),
      inspector: inspectorName || 'Unknown', notes: 'Current inspection',
    };
    setInspectionHistory(prev => { const next = [...prev, rec]; next.sort((a, b) => a.date.localeCompare(b.date)); return next; });
    showToast('Readings saved to history');
  };

  const deleteHistoryRecord = (idx: number) => {
    setInspectionHistory(prev => prev.filter((_, i) => i !== idx));
  };

  const getFFSStatus = (): { status: 'pass' | 'fail' | 'warning'; msg: string; minMeasured?: number; avgMeasured?: number; caRemaining?: number; lifeRemaining?: number } => {
    const vals = allReadingsFlat();
    if (vals.length === 0) return { status: 'warning', msg: 'Enter UT readings first.' };
    const minMeasured = Math.min(...vals);
    const avgMeasured = vals.reduce((a, b) => a + b, 0) / vals.length;
    const nominal = parseFloat(nominalWall) || 0;
    const ca = parseFloat(corrosionAllowance) || 0;
    const caRemaining = ca - (nominal - avgMeasured);
    let lifeRemaining = 0;
    if (asmeMinThickness > 0 && minMeasured > asmeMinThickness) {
      const cr = getCorrosionRate();
      lifeRemaining = cr > 0 ? (minMeasured - asmeMinThickness) / cr : Infinity;
    }
    let status: 'pass' | 'fail' | 'warning' = 'pass';
    let msg = 'Vessel passes API 570 fitness-for-service criteria.';
    if (minMeasured < asmeMinThickness) { status = 'fail'; msg = 'FAIL: Below ASME minimum thickness. Immediate action required.'; }
    else if (caRemaining < 0) { status = 'warning'; msg = 'Corrosion allowance fully consumed. Schedule detailed assessment.'; }
    else if (lifeRemaining < 5 && lifeRemaining > 0) { status = 'warning'; msg = `Remaining life < 5 years (${toFixed(lifeRemaining, 1)} yrs). Shorten interval.`; }
    return { status, msg, minMeasured, avgMeasured, caRemaining, lifeRemaining };
  };

  const getTrendStats = () => {
    const hist = inspectionHistory.filter(h => h.circuitId === selectedCircuit);
    if (hist.length < 2) return null;
    hist.sort((a, b) => a.date.localeCompare(b.date));
    const cr = getCorrosionRate();
    const lastMin = hist[hist.length - 1].minThickness;
    const remainingLife = asmeMinThickness > 0 && cr > 0 ? (lastMin - asmeMinThickness) / cr : Infinity;
    return { corrosionRate: cr, remainingLife, recordCount: hist.length };
  };

  const handleSave = async (noToast?: boolean) => {
    const data = {
      equipmentId: '', clientId: '',
      vesselTag, description, pidRef, serviceFluid, material,
      nominalOD: parseFloat(nominalOD) || 0, nominalWall: parseFloat(nominalWall) || 0,
      millUT: parseFloat(millUT) || 0, designPressure: parseFloat(designPressure) || 0,
      designTemp: parseFloat(designTemp) || 0, corrosionAllowance: parseFloat(corrosionAllowance) || 0,
      inServiceDate, circuits: JSON.stringify(circuits), readings: JSON.stringify(readings),
      inspectorName, inspectorCert, inspectionDate, nextDueDate,
      inspectionHistory: JSON.stringify(inspectionHistory), asmeMinThickness,
    };
    if (savedId) {
      await thicknessMeasurementOperations.update(savedId, data as any);
    } else {
      const created = await thicknessMeasurementOperations.create(data as any);
      setSavedId(created.id);
    }
    if (!noToast) showToast('Saved successfully');
  };

  const autoSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => handleSave(true), 2000);
  }, [vesselTag, description, pidRef, serviceFluid, material, nominalOD, nominalWall, millUT, designPressure, designTemp, corrosionAllowance, inServiceDate, circuits, readings, inspectorName, inspectorCert, inspectionDate, nextDueDate, inspectionHistory, asmeMinThickness]);

  const handlePrint = async () => {
    const ffs = getFFSStatus();
    const trend = getTrendStats();
    const vals = allReadingsFlat();
    const e = (s: string | undefined) => s ? String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') : '';
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const minVal = vals.length > 0 ? toFixed(Math.min(...vals), 2) : '—';
    const avgVal = vals.length > 0 ? toFixed(vals.reduce((a, b) => a + b, 0) / vals.length, 2) : '—';
    const maxVal = vals.length > 0 ? toFixed(Math.max(...vals), 2) : '—';

    const ffsColor = ffs.status === 'pass' ? '#16a34a' : ffs.status === 'fail' ? '#dc2626' : '#d97706';
    const ffsBg = ffs.status === 'pass' ? '#f0fdf4' : ffs.status === 'fail' ? '#fef2f2' : '#fffbeb';
    const ffsLabel = ffs.status === 'pass' ? 'PASS' : ffs.status === 'fail' ? 'FAIL' : 'WARNING';

    let readingsGridHtml = '';
    const colCount = parseInt(gridCols) || 4;
    const rowCount = parseInt(gridRows) || 3;
    for (const circuit of circuits) {
      const cReadings = readings[circuit.id] || {};
      let hdrCells = '<th style="width:36pt;background:#e8edf5;">#</th>';
      for (let c = 0; c < colCount; c++) hdrCells += `<th style="width:55pt;background:#e8edf5;">C${c + 1}</th>`;
      hdrCells += `<th style="width:55pt;background:#e8edf5;">Avg</th>`;
      hdrCells += `<th style="width:55pt;background:#e8edf5;">Min</th>`;

      let bodyRows = '';
      const circuitVals: number[] = [];
      for (let r = 0; r < rowCount; r++) {
        bodyRows += `<tr><td style="width:36pt;text-align:center;background:#f5f6fa;font-weight:600;">${r + 1}</td>`;
        let rowVals: number[] = [];
        for (let c = 0; c < colCount; c++) {
          const v = cReadings[`${r}-${c}`];
          const display = v != null ? String(toFixed(v, 2)) : '—';
          const bg = v != null && asmeMinThickness > 0 && v < asmeMinThickness ? '#fef2f2' : '';
          bodyRows += `<td style="width:55pt;text-align:center;${bg ? `background:${bg};color:#dc2626;` : ''}">${display}</td>`;
          if (v != null) { circuitVals.push(v); rowVals.push(v); }
        }
        const rowAvg = rowVals.length > 0 ? toFixed(rowVals.reduce((a, b) => a + b, 0) / rowVals.length, 2) : '—';
        const rowMin = rowVals.length > 0 ? toFixed(Math.min(...rowVals), 2) : '—';
        bodyRows += `<td style="width:55pt;text-align:center;font-weight:600;">${rowAvg}</td>`;
        bodyRows += `<td style="width:55pt;text-align:center;font-weight:600;color:${rowVals.length > 0 && asmeMinThickness > 0 && Math.min(...rowVals) < asmeMinThickness ? '#dc2626' : '#16a34a'};">${rowMin}</td>`;
        bodyRows += '</tr>';
      }
      const cMin = circuitVals.length > 0 ? toFixed(Math.min(...circuitVals), 2) : '—';
      const cAvg = circuitVals.length > 0 ? toFixed(circuitVals.reduce((a, b) => a + b, 0) / circuitVals.length, 2) : '—';

      readingsGridHtml += `
        <tr><td colspan="6" class="group-header">${e(circuit.name)}</td></tr>
        <tr><td colspan="6" style="padding:0;">
          <table style="width:100%;border-collapse:collapse;">
            <thead><tr>${hdrCells}</tr></thead>
            <tbody>${bodyRows}</tbody>
            <tfoot><tr>
              <td colspan="${colCount + 1}" style="text-align:right;font-weight:700;padding:4pt 6pt;">Circuit Summary:</td>
              <td style="text-align:center;font-weight:700;padding:4pt 6pt;">Avg: ${cAvg} mm</td>
              <td style="text-align:center;font-weight:700;padding:4pt 6pt;color:${cMin !== '—' && asmeMinThickness > 0 && parseFloat(String(cMin)) < asmeMinThickness ? '#dc2626' : '#16a34a'};">Min: ${cMin} mm</td>
            </tr></tfoot>
          </table>
        </td></tr>`;
    }

    let historyRows = '';
    if (inspectionHistory.length > 0) {
      for (const h of inspectionHistory) {
        const cr = (() => {
          const hist = inspectionHistory.filter(x => x.circuitId === h.circuitId);
          if (hist.length < 2) return '—';
          hist.sort((a, b) => a.date.localeCompare(b.date));
          const first = hist[0]; const last = hist[hist.length - 1];
          const years = (new Date(last.date).getTime() - new Date(first.date).getTime()) / (365.25 * 24 * 3600 * 1000);
          if (years <= 0) return '—';
          return `${toFixed((first.minThickness - last.minThickness) / years, 3)} mm/yr`;
        })();
        historyRows += `<tr>
          <td style="padding:4pt 6pt;">${e(h.date)}</td>
          <td style="padding:4pt 6pt;">${e(h.circuitName)}</td>
          <td style="padding:4pt 6pt;text-align:right;">${toFixed(h.minThickness, 2)}</td>
          <td style="padding:4pt 6pt;text-align:right;">${toFixed(h.avgThickness, 2)}</td>
          <td style="padding:4pt 6pt;">${e(h.inspector)}</td>
          <td style="padding:4pt 6pt;">${e(h.notes)}</td>
          <td style="padding:4pt 6pt;text-align:right;">${cr}</td>
        </tr>`;
      }
    } else {
      historyRows = '<tr><td colspan="7" style="text-align:center;padding:8pt;color:#999;">No inspection records saved yet.</td></tr>';
    }

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Thickness Measurement Report</title>
<style>
  @page { size: A4; margin: 12mm 10mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, Helvetica, sans-serif; font-size: 9pt; color: #1a1a1a; line-height: 1.4; }
  .page { page-break-after: always; }
  .page:last-child { page-break-after: avoid; }
  h1 { text-align: center; font-size: 15pt; font-weight: 700; color: #1a56db; margin: 0 0 4pt 0; }
  .subtitle { text-align: center; font-size: 8pt; color: #666; margin-bottom: 8pt; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 6pt; }
  table.ft { border: 1.5pt solid #333; }
  table.ft th, table.ft td { border: 0.75pt solid #999; padding: 3pt 5pt; vertical-align: top; }
  table.ft td.label { background: #f5f6fa; font-weight: 600; width: 26%; color: #333; white-space: nowrap; font-size: 8.5pt; }
  table.ft td.value { width: 74%; }
  .section-header { background: #1a56db; color: #fff; font-weight: 700; font-size: 9.5pt; padding: 4pt 6pt; text-transform: uppercase; letter-spacing: 0.4pt; }
  .group-header { background: #e8edf5; font-weight: 700; font-size: 9pt; padding: 4pt 6pt; color: #1a3a6e; }
  .val { border-bottom: 0.75pt solid #aaa; display: inline-block; min-width: 60pt; padding: 1pt 3pt; }
  .val.w { min-width: 140pt; }
  .ffs-box { border: 2pt solid ${ffsColor}; background: ${ffsBg}; border-radius: 4pt; padding: 8pt 10pt; margin: 6pt 0; }
  .ffs-label { font-size: 9pt; color: #555; }
  .ffs-value { font-size: 14pt; font-weight: 800; color: ${ffsColor}; }
  .ffs-msg { font-size: 8.5pt; color: #444; margin-top: 3pt; }
  .summary-grid { display: flex; gap: 8pt; margin: 6pt 0; }
  .summary-card { flex: 1; border: 1pt solid #d1d5db; border-radius: 4pt; padding: 6pt 8pt; text-align: center; }
  .summary-card .lbl { font-size: 7.5pt; color: #666; text-transform: uppercase; letter-spacing: 0.3pt; }
  .summary-card .val { font-size: 13pt; font-weight: 700; color: #1a3a6e; border: none; min-width: auto; }
  .footer { text-align: center; font-size: 7pt; color: #999; margin-top: 8pt; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>

<!-- PAGE 1: Vessel + Inspector + Readings -->
<div class="page">
<h1>THICKNESS MEASUREMENT REPORT</h1>
<div class="subtitle">Printed: ${e(today)} &bull; ASME B31.3 / API 570 / API 510</div>

<table class="ft">
  <tr><td colspan="6" class="section-header">Vessel Identification</td></tr>
  <tr>
    <td class="label">Vessel Tag:</td>
    <td class="value"><span class="val w">${e(vesselTag)}</span></td>
    <td class="label">Description:</td>
    <td class="value"><span class="val w">${e(description)}</span></td>
  </tr>
  <tr>
    <td class="label">P&amp;ID Reference:</td>
    <td class="value"><span class="val">${e(pidRef)}</span></td>
    <td class="label">Service Fluid:</td>
    <td class="value"><span class="val">${e(serviceFluid)}</span></td>
  </tr>
  <tr>
    <td class="label">Material Grade:</td>
    <td class="value"><span class="val">${e(material)}</span></td>
    <td class="label">Nominal OD:</td>
    <td class="value"><span class="val">${e(nominalOD)} mm</span></td>
  </tr>
  <tr>
    <td class="label">Nominal Wall:</td>
    <td class="value"><span class="val">${e(nominalWall)} mm</span></td>
    <td class="label">Mill UT Thickness:</td>
    <td class="value"><span class="val">${e(millUT)} mm</span></td>
  </tr>
  <tr>
    <td class="label">Design Pressure:</td>
    <td class="value"><span class="val">${e(designPressure)} kPa</span></td>
    <td class="label">Design Temperature:</td>
    <td class="value"><span class="val">${e(designTemp)} &deg;C</span></td>
  </tr>
  <tr>
    <td class="label">Corrosion Allowance:</td>
    <td class="value"><span class="val">${e(corrosionAllowance)} mm</span></td>
    <td class="label">In-Service Date:</td>
    <td class="value"><span class="val">${e(inServiceDate)}</span></td>
  </tr>
</table>

<table class="ft">
  <tr><td colspan="6" class="section-header">Inspector Details</td></tr>
  <tr>
    <td class="label">Inspector Name:</td>
    <td class="value"><span class="val w">${e(inspectorName)}</span></td>
    <td class="label">Certification No.:</td>
    <td class="value"><span class="val">${e(inspectorCert)}</span></td>
  </tr>
  <tr>
    <td class="label">Inspection Date:</td>
    <td class="value"><span class="val">${e(inspectionDate)}</span></td>
    <td class="label">Next Due Date:</td>
    <td class="value"><span class="val">${e(nextDueDate)}</span></td>
  </tr>
</table>

<table class="ft">
  <tr><td colspan="4" class="section-header">ASME Required Thickness &amp; FFS Assessment</td></tr>
  <tr>
    <td class="label">ASME Min Required:</td>
    <td class="value"><span class="val">${asmeMinThickness > 0 ? `${toFixed(asmeMinThickness, 2)} mm` : 'Not calculated'}</span></td>
    <td class="label">Calculation Method:</td>
    <td class="value"><span class="val">${e(asmeType === 'shell' ? 'UG-27 (Shell)' : asmeType === 'head' ? 'UG-32 (Head)' : 'UG-27 (Cylinder)')} &bull; E = ${e(asmeEfficiency)}</span></td>
  </tr>
</table>

<div class="ffs-box">
  <div style="display:flex;justify-content:space-between;align-items:center;">
    <div>
      <div class="ffs-label">API 570 Fitness-for-Service Assessment</div>
      <div class="ffs-value">${ffsLabel}</div>
    </div>
    <div style="text-align:right;">
      ${ffs.minMeasured != null ? `<div class="ffs-label">Min Measured: <strong>${toFixed(ffs.minMeasured, 2)} mm</strong></div>` : ''}
      ${ffs.avgMeasured != null ? `<div class="ffs-label">Avg Measured: <strong>${toFixed(ffs.avgMeasured, 2)} mm</strong></div>` : ''}
      ${ffs.caRemaining != null ? `<div class="ffs-label">CA Remaining: <strong>${toFixed(ffs.caRemaining, 2)} mm</strong></div>` : ''}
      ${ffs.lifeRemaining != null && ffs.lifeRemaining !== Infinity ? `<div class="ffs-label">Life Remaining: <strong>${toFixed(ffs.lifeRemaining, 1)} years</strong></div>` : ffs.lifeRemaining === Infinity ? `<div class="ffs-label">Life Remaining: <strong>Unlimited</strong></div>` : ''}
    </div>
  </div>
  <div class="ffs-msg">${e(ffs.msg)}</div>
</div>

<!-- Summary Cards -->
<div class="summary-grid">
  <div class="summary-card"><div class="lbl">Total Readings</div><div class="val">${vals.length}</div></div>
  <div class="summary-card"><div class="lbl">Min Thickness</div><div class="val">${minVal} mm</div></div>
  <div class="summary-card"><div class="lbl">Avg Thickness</div><div class="val">${avgVal} mm</div></div>
  <div class="summary-card"><div class="lbl">Max Thickness</div><div class="val">${maxVal} mm</div></div>
  <div class="summary-card"><div class="lbl">Circuits</div><div class="val">${circuits.length}</div></div>
</div>

<!-- READINGS GRID -->
<table class="ft">
  <tr><td colspan="6" class="section-header">UT Readings &mdash; Per Circuit (${gridRows} &times; ${gridCols} Grid)</td></tr>
  ${readingsGridHtml}
</table>

${trend ?
'<!-- PAGE 2: Trend + History -->\n<div class="page">\n<table class="ft">\n  <tr><td colspan="4" class="section-header">Corrosion Trend Analysis &mdash; ' + e(circuits.find(c => c.id === selectedCircuit)?.name || selectedCircuit) + '</td></tr>\n  <tr>\n    <td class="label">Corrosion Rate:</td>\n    <td class="value"><span class="val">' + toFixed(trend.corrosionRate, 3) + ' mm/yr</span></td>\n    <td class="label">Remaining Life:</td>\n    <td class="value"><span class="val">' + (trend.remainingLife === Infinity ? 'Unlimited' : toFixed(trend.remainingLife, 1) + ' years') + '</span></td>\n  </tr>\n  <tr>\n    <td class="label">Recommended Next Inspection:</td>\n    <td class="value" colspan="3"><span class="val">' + (trend.remainingLife < 5 ? 'Annual' : trend.remainingLife < 10 ? '3 Years' : '5 Years') + '</span></td>\n  </tr>\n  <tr>\n    <td class="label">Inspection Records Used:</td>\n    <td class="value" colspan="3"><span class="val">' + trend.recordCount + ' records</span></td>\n  </tr>\n</table>\n<table class="ft">\n  <tr><td colspan="7" class="section-header">Inspection History</td></tr>\n  <tr>\n    <th style="width:70pt;background:#e8edf5;text-align:left;padding:4pt 6pt;">Date</th>\n    <th style="background:#e8edf5;text-align:left;padding:4pt 6pt;">Circuit</th>\n    <th style="width:55pt;background:#e8edf5;text-align:right;padding:4pt 6pt;">Min (mm)</th>\n    <th style="width:55pt;background:#e8edf5;text-align:right;padding:4pt 6pt;">Avg (mm)</th>\n    <th style="width:80pt;background:#e8edf5;text-align:left;padding:4pt 6pt;">Inspector</th>\n    <th style="background:#e8edf5;text-align:left;padding:4pt 6pt;">Notes</th>\n    <th style="width:75pt;background:#e8edf5;text-align:right;padding:4pt 6pt;">Corr. Rate</th>\n  </tr>\n  ' + historyRows + '\n</table>\n<div class="footer">Quality Management Center &mdash; Thickness Measurement Report</div>\n</div>'
:
'<table class="ft">\n  <tr><td colspan="7" class="section-header">Inspection History</td></tr>\n  <tr>\n    <th style="width:70pt;background:#e8edf5;text-align:left;padding:4pt 6pt;">Date</th>\n    <th style="background:#e8edf5;text-align:left;padding:4pt 6pt;">Circuit</th>\n    <th style="width:55pt;background:#e8edf5;text-align:right;padding:4pt 6pt;">Min (mm)</th>\n    <th style="width:55pt;background:#e8edf5;text-align:right;padding:4pt 6pt;">Avg (mm)</th>\n    <th style="width:80pt;background:#e8edf5;text-align:left;padding:4pt 6pt;">Inspector</th>\n    <th style="background:#e8edf5;text-align:left;padding:4pt 6pt;">Notes</th>\n    <th style="width:75pt;background:#e8edf5;text-align:right;padding:4pt 6pt;">Corr. Rate</th>\n  </tr>\n  ' + historyRows + '\n</table>\n<div class="footer">Quality Management Center &mdash; Thickness Measurement Report</div>'
}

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

  const renderTab = (label: string, idx: number) => (
    <TouchableOpacity key={idx} style={[styles.tab, activeTab === idx && styles.tabActive]} onPress={() => setActiveTab(idx)}>
      <Text style={[styles.tabText, activeTab === idx && styles.tabTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  const renderField = (label: string, value: string, onChange: (v: string) => void, opts?: { placeholder?: string; numeric?: boolean; large?: boolean; multiline?: boolean }) => (
    <View style={[styles.field, opts?.large && styles.fieldLarge]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput style={[styles.input, opts?.multiline && { minHeight: 60 }]} value={value}
        onChangeText={v => { onChange(v); autoSave(); }}
        placeholder={opts?.placeholder || ''} placeholderTextColor={Colors.textLight}
        keyboardType={opts?.numeric ? 'numeric' : 'default'} multiline={opts?.multiline} />
    </View>
  );

  const renderSelect = (label: string, value: string, options: string[], onChange: (v: string) => void) => (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.optionsRow}>
        {options.map(o => (
          <TouchableOpacity key={o} style={[styles.optionChip, value === o && styles.optionChipActive]} onPress={() => { onChange(o); autoSave(); }}>
            <Text style={[styles.optionChipText, value === o && styles.optionChipTextActive]}>{o}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderVesselPanel = () => (
    <View>
      <View style={styles.sectionTitle}><Text style={styles.sectionTitleText}>Vessel Identification</Text></View>
      <View style={styles.grid2}>
        {renderField('Vessel Tag', vesselTag, setVesselTag, { placeholder: 'e.g. V-101' })}
        {renderField('Description', description, setDescription, { placeholder: 'HP Separator' })}
        {renderField('P&ID Ref', pidRef, setPidRef, { placeholder: 'P&ID-1001' })}
        {renderField('Service Fluid', serviceFluid, setServiceFluid, { placeholder: 'Crude Oil' })}
      </View>
      <View style={styles.grid3}>
        {renderSelect('Material', material, MATERIAL_OPTIONS, setMaterial)}
        {renderField('Nominal OD (mm)', nominalOD, setNominalOD, { numeric: true })}
        {renderField('Nominal Wall (mm)', nominalWall, setNominalWall, { numeric: true })}
        {renderField('Mill UT %', millUT, setMillUT, { numeric: true })}
        {renderField('Design Pressure (kPa)', designPressure, setDesignPressure, { numeric: true })}
        {renderField('Design Temp (°C)', designTemp, setDesignTemp, { numeric: true })}
        {renderField('Corrosion Allowance (mm)', corrosionAllowance, setCorrosionAllowance, { numeric: true })}
        {renderField('In-Service Date', inServiceDate, setInServiceDate)}
      </View>

      <View style={styles.sectionTitle}><Text style={styles.sectionTitleText}>Inspection Circuits</Text></View>
      {circuits.map(c => (
        <View key={c.id} style={styles.circuitRow}>
          <Text style={styles.circuitName}>{c.name}</Text>
          <TouchableOpacity onPress={() => removeCircuit(c.id)} style={styles.circuitDel}><Ionicons name="trash-outline" size={16} color={Colors.error} /></TouchableOpacity>
        </View>
      ))}
      <TouchableOpacity style={styles.addBtn} onPress={addCircuit}>
        <Ionicons name="add-circle" size={16} color={Colors.white} /><Text style={styles.addBtnText}>Add Circuit</Text>
      </TouchableOpacity>

      <View style={styles.sectionTitle}><Text style={styles.sectionTitleText}>Inspector Information</Text></View>
      <View style={styles.grid2}>
        {renderField('Inspector Name', inspectorName, setInspectorName)}
        {renderField('Certification No.', inspectorCert, setInspectorCert)}
        {renderField('Inspection Date', inspectionDate, setInspectionDate)}
        {renderField('Next Due Date', nextDueDate, setNextDueDate)}
      </View>
    </View>
  );

  const renderReadingsPanel = () => {
    const cReadings = getCircuitReadings();
    const r = parseInt(gridRows) || 3; const col = parseInt(gridCols) || 4;
    return (
      <View>
        <View style={styles.sectionTitle}><Text style={styles.sectionTitleText}>Ultrasonic Thickness Readings</Text></View>
        <View style={styles.grid2}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Select Circuit</Text>
            <View style={styles.optionsRow}>
              {circuits.map(c => (
                <TouchableOpacity key={c.id} style={[styles.optionChip, selectedCircuit === c.id && styles.optionChipActive]}
                  onPress={() => setSelectedCircuit(c.id)}>
                  <Text style={[styles.optionChipText, selectedCircuit === c.id && styles.optionChipTextActive]}>{c.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-end' }}>
            {renderField('Rows', gridRows, setGridRows, { numeric: true })}
            {renderField('Cols', gridCols, setGridCols, { numeric: true })}
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View>
            <View style={styles.readingTable}>
              <View style={styles.readingHeaderRow}>
                <View style={styles.readingCorner}><Text style={styles.readingHeaderText}>R\C</Text></View>
                {Array.from({ length: col }, (_, ci) => (
                  <View key={ci} style={styles.readingColHdr}><Text style={styles.readingHeaderText}>C{ci + 1}</Text></View>
                ))}
              </View>
              {Array.from({ length: r }, (_, ri) => (
                <View key={ri} style={styles.readingRow}>
                  <View style={styles.readingRowLabel}><Text style={styles.readingRowText}>R{ri + 1}</Text></View>
                  {Array.from({ length: col }, (_, ci) => {
                    const key = `${ri}-${ci}`;
                    const val = cReadings[key];
                    const isLow = asmeMinThickness > 0 && val != null && val < asmeMinThickness;
                    return (
                      <View key={ci} style={styles.readingCell}>
                        <TextInput style={[styles.readingInput, isLow && styles.readingLow, val != null && !isLow && val > 0 && styles.readingOk]}
                          value={val != null ? String(val) : ''}
                          onChangeText={v => updateReading(ri, ci, v)}
                          keyboardType="numeric" placeholderTextColor={Colors.textLight} />
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.saveBtn} onPress={() => { saveHistory(); autoSave(); }}>
            <Ionicons name="save" size={16} color={Colors.white} /><Text style={styles.btnText}>Save Readings</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => showToast('Readings exported')}>
            <Ionicons name="download" size={16} color={Colors.white} /><Text style={styles.btnText}>Export</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionTitle}><Text style={styles.sectionTitleText}>Inspection History</Text></View>
        {inspectionHistory.length === 0 ? (
          <Text style={styles.emptyText}>No inspection records yet.</Text>
        ) : (
          <View>
            <View style={styles.historyTable}>
              <View style={styles.historyHeader}>
                <Text style={[styles.historyCell, styles.hdrDate]}>Date</Text>
                <Text style={[styles.historyCell, styles.hdrCircuit]}>Circuit</Text>
                <Text style={[styles.historyCell, styles.hdrNum]}>Min</Text>
                <Text style={[styles.historyCell, styles.hdrNum]}>Avg</Text>
                <Text style={[styles.historyCell, { width: 28 }]}></Text>
              </View>
              {inspectionHistory.map((rec, idx) => (
                <View key={idx} style={styles.historyRow}>
                  <Text style={[styles.historyCell, styles.hdrDate]}>{rec.date}</Text>
                  <Text style={[styles.historyCell, styles.hdrCircuit]}>{rec.circuitName}</Text>
                  <Text style={[styles.historyCell, styles.hdrNum, { fontWeight: '700' }]}>{rec.minThickness.toFixed(2)}</Text>
                  <Text style={[styles.historyCell, styles.hdrNum]}>{rec.avgThickness.toFixed(2)}</Text>
                  <TouchableOpacity style={{ width: 28 }} onPress={() => deleteHistoryRecord(idx)}>
                    <Ionicons name="trash-outline" size={14} color={Colors.error} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderASMEPanel = () => (
    <View>
      <View style={styles.sectionTitle}><Text style={styles.sectionTitleText}>ASME BPVC Sec. VIII Div. 1</Text></View>
      <View style={styles.grid2}>
        {renderSelect('Component Type', asmeType, ['shell', 'head', 'sphere'], v => { setAsmeType(v); })}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Joint Efficiency (E)</Text>
          <View style={styles.optionsRow}>
            {[{ v: '1.0', l: 'Full RT' }, { v: '0.85', l: 'Spot RT' }, { v: '0.7', l: 'No RT' }].map(o => (
              <TouchableOpacity key={o.v} style={[styles.optionChip, asmeEfficiency === o.v && styles.optionChipActive]}
                onPress={() => setAsmeEfficiency(o.v)}>
                <Text style={[styles.optionChipText, asmeEfficiency === o.v && styles.optionChipTextActive]}>{o.l}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
      <TouchableOpacity style={styles.calcBtn} onPress={calculateASME}>
        <Ionicons name="calculator" size={16} color={Colors.white} /><Text style={styles.btnText}>Calculate</Text>
      </TouchableOpacity>

      <View style={[styles.resultCard, asmeMinThickness > 0 ? styles.resultInfo : styles.resultWarn]}>
        <Text style={styles.resultCardTitle}>Minimum Required Wall Thickness</Text>
        <Text style={styles.resultCardValue}>{asmeMinThickness > 0 ? `${asmeMinThickness} mm` : 'Press Calculate'}</Text>
        <Text style={styles.resultCardBody}>ASME UG-27(c)(1) / UG-32(d) formula</Text>
      </View>
    </View>
  );

  const renderFFSPanel = () => {
    const ffs = getFFSStatus();
    const hasData = ffs.minMeasured != null;
    const ca = ffs.caRemaining;
    const life = ffs.lifeRemaining;
    return (
      <View>
        <View style={styles.sectionTitle}><Text style={styles.sectionTitleText}>API 570 Fitness-for-Service</Text></View>
        <View style={styles.ffsGrid}>
          <View style={[styles.ffsCard, hasData && { borderLeftColor: Colors.success }]}>
            <Text style={styles.ffsLabel}>Min Measured</Text>
            <Text style={styles.ffsValue}>{hasData ? `${toFixed(ffs.minMeasured!, 2)}` : '—'}</Text>
            <Text style={styles.ffsUnit}>mm</Text>
          </View>
          <View style={styles.ffsCard}>
            <Text style={styles.ffsLabel}>Required</Text>
            <Text style={styles.ffsValue}>{asmeMinThickness > 0 ? toFixed(asmeMinThickness, 2) : '—'}</Text>
            <Text style={styles.ffsUnit}>mm</Text>
          </View>
          <View style={[styles.ffsCard, hasData && { borderLeftColor: ca != null && ca < 0 ? Colors.error : Colors.success }]}>
            <Text style={styles.ffsLabel}>CA Remaining</Text>
            <Text style={[styles.ffsValue, ca != null && ca < 0 && { color: Colors.error }]}>
              {ca != null ? toFixed(ca, 2) : '—'}
            </Text>
            <Text style={styles.ffsUnit}>mm</Text>
          </View>
          <View style={[styles.ffsCard, hasData && { borderLeftColor: life != null && life < 5 ? Colors.warning : Colors.success }]}>
            <Text style={styles.ffsLabel}>Remaining Life</Text>
            <Text style={styles.ffsValue}>{life != null ? (life === Infinity ? '∞' : toFixed(life, 1)) : '—'}</Text>
            <Text style={styles.ffsUnit}>years</Text>
          </View>
        </View>

        <View style={[styles.resultCard, ffs.status === 'pass' ? styles.resultPass : ffs.status === 'fail' ? styles.resultFail : styles.resultWarn]}>
          <Text style={styles.resultCardTitle}>API 570 Level 1 Assessment</Text>
          <Text style={styles.resultCardBody}>{ffs.msg}</Text>
        </View>
      </View>
    );
  };

  const renderTrendPanel = () => {
    const trend = getTrendStats();
    return (
      <View>
        <View style={styles.sectionTitle}><Text style={styles.sectionTitleText}>Corrosion Rate Trending</Text></View>
        <View style={styles.grid2}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Circuit</Text>
            <View style={styles.optionsRow}>
              {circuits.map(c => (
                <TouchableOpacity key={c.id} style={[styles.optionChip, selectedCircuit === c.id && styles.optionChipActive]}
                  onPress={() => setSelectedCircuit(c.id)}>
                  <Text style={[styles.optionChipText, selectedCircuit === c.id && styles.optionChipTextActive]}>{c.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          {renderSelect('Rate Type', trendType, ['ltr', 'str'], v => setTrendType(v))}
        </View>

        {trend ? (
          <View>
            <View style={styles.ffsGrid}>
              <View style={[styles.ffsCard, { borderLeftColor: trend.corrosionRate > 0.5 ? Colors.error : trend.corrosionRate > 0.2 ? Colors.warning : Colors.success }]}>
                <Text style={styles.ffsLabel}>Corrosion Rate</Text>
                <Text style={styles.ffsValue}>{toFixed(trend.corrosionRate, 3)}</Text>
                <Text style={styles.ffsUnit}>mm/yr</Text>
              </View>
              <View style={[styles.ffsCard, { borderLeftColor: trend.remainingLife < 5 ? Colors.error : trend.remainingLife < 10 ? Colors.warning : Colors.success }]}>
                <Text style={styles.ffsLabel}>Remaining Life</Text>
                <Text style={styles.ffsValue}>{trend.remainingLife === Infinity ? '∞' : toFixed(trend.remainingLife, 1)}</Text>
                <Text style={styles.ffsUnit}>years</Text>
              </View>
              <View style={styles.ffsCard}>
                <Text style={styles.ffsLabel}>Records</Text>
                <Text style={styles.ffsValue}>{trend.recordCount}</Text>
                <Text style={styles.ffsUnit}>inspections</Text>
              </View>
            </View>

            <View style={[styles.resultCard, styles.resultInfo]}>
              <Text style={styles.resultCardTitle}>API 570 Inspection Interval Recommendation</Text>
              <Text style={styles.resultCardBody}>
                Based on corrosion rate of {toFixed(trend.corrosionRate, 3)} mm/yr and remaining life of {trend.remainingLife === Infinity ? 'unlimited' : `${toFixed(trend.remainingLife, 1)} years`}:
                {'\n'}<Text style={{ fontWeight: '700' }}>
                  Next inspection: {trend.remainingLife < 5 ? 'Annual' : trend.remainingLife < 10 ? '3 Years' : '5 Years'}
                </Text>
              </Text>
            </View>
          </View>
        ) : (
          <Text style={styles.emptyText}>Need at least 2 inspection records for trend analysis.</Text>
        )}
      </View>
    );
  };

  const renderReportPanel = () => {
    const vals = allReadingsFlat();
    const ffs = getFFSStatus();
    return (
      <View>
        <View style={styles.sectionTitle}><Text style={styles.sectionTitleText}>Comprehensive Report</Text></View>
        <View style={styles.ffsGrid}>
          <View style={styles.ffsCard}><Text style={styles.ffsLabel}>Vessel</Text><Text style={styles.ffsValue}>{vesselTag || 'N/A'}</Text></View>
          <View style={styles.ffsCard}><Text style={styles.ffsLabel}>Inspections</Text><Text style={styles.ffsValue}>{inspectionHistory.length}</Text></View>
          <View style={styles.ffsCard}><Text style={styles.ffsLabel}>Circuits</Text><Text style={styles.ffsValue}>{circuits.length}</Text></View>
          <View style={styles.ffsCard}><Text style={styles.ffsLabel}>Readings</Text><Text style={styles.ffsValue}>{vals.length}</Text></View>
        </View>

        {vals.length > 0 && (
          <View style={[styles.resultCard, styles.resultInfo]}>
            <Text style={styles.resultCardTitle}>Thickness Summary</Text>
            <Text style={styles.resultCardBody}>
              Min: {toFixed(Math.min(...vals), 2)} mm | Avg: {toFixed(vals.reduce((a,b) => a+b, 0) / vals.length, 2)} mm | Max: {toFixed(Math.max(...vals), 2)} mm
            </Text>
          </View>
        )}

        <View style={[styles.resultCard, vals.length > 0 && asmeMinThickness > 0 && Math.min(...vals) >= asmeMinThickness ? styles.resultPass : styles.resultFail]}>
          <Text style={styles.resultCardTitle}>ASME Compliance</Text>
          <Text style={styles.resultCardBody}>
            Required: {asmeMinThickness > 0 ? `${toFixed(asmeMinThickness, 2)} mm` : 'N/A'}
            {vals.length > 0 ? ` | Actual: ${toFixed(Math.min(...vals), 2)} mm` : ''}
            {vals.length > 0 && asmeMinThickness > 0 ? (Math.min(...vals) >= asmeMinThickness ? '\n✓ PASS' : '\n✗ FAIL') : ''}
          </Text>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.saveBtn} onPress={() => handleSave()}>
            <Ionicons name="save" size={16} color={Colors.white} /><Text style={styles.btnText}>Save Report</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn} onPress={handlePrint}>
            <Ionicons name="print" size={16} color={Colors.white} /><Text style={styles.btnText}>Print PDF</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {toastMsg !== '' && (
        <View style={styles.toast}><Ionicons name="checkmark-circle" size={18} color={Colors.white} /><Text style={styles.toastText}>{toastMsg}</Text></View>
      )}

      <View style={styles.tabBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
          {SECTIONS.map(renderTab)}
        </ScrollView>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {activeTab === 0 && renderVesselPanel()}
        {activeTab === 1 && renderReadingsPanel()}
        {activeTab === 2 && renderASMEPanel()}
        {activeTab === 3 && renderFFSPanel()}
        {activeTab === 4 && renderTrendPanel()}
        {activeTab === 5 && renderReportPanel()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  toast: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.sm, margin: Spacing.sm, backgroundColor: Colors.success, borderRadius: BorderRadius.md },
  toastText: { ...Typography.bodySmall, color: Colors.white, flex: 1 },

  tabBar: { backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  tabScroll: { flexDirection: 'row', paddingHorizontal: Spacing.xs },
  tab: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, marginHorizontal: 2, borderRadius: BorderRadius.sm },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { ...Typography.bodySmall, color: Colors.textSecondary, fontWeight: '600' },
  tabTextActive: { color: Colors.white },

  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.md, paddingBottom: 60 },

  sectionTitle: { marginTop: Spacing.md, marginBottom: Spacing.sm, paddingBottom: Spacing.xs, borderBottomWidth: 2, borderBottomColor: Colors.border },
  sectionTitleText: { ...Typography.caption, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },

  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  grid3: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },

  field: { width: '48%', marginBottom: Spacing.sm },
  fieldLarge: { width: '100%' },
  fieldLabel: { ...Typography.caption, fontWeight: '600', marginBottom: 2, color: Colors.textSecondary },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.sm, ...Typography.bodySmall, backgroundColor: Colors.inputBg, color: Colors.text },

  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  optionChip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface },
  optionChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  optionChipText: { fontSize: 11, color: Colors.textSecondary },
  optionChipTextActive: { color: Colors.white },

  circuitRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.xs, paddingHorizontal: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  circuitName: { ...Typography.bodySmall, fontWeight: '600' },
  circuitDel: { padding: Spacing.xs },

  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.sm, gap: Spacing.xs, marginTop: Spacing.xs },
  addBtnText: { ...Typography.bodySmall, color: Colors.white, fontWeight: '600' },

  readingTable: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.sm, overflow: 'hidden', marginBottom: Spacing.sm },
  readingHeaderRow: { flexDirection: 'row', backgroundColor: Colors.surfaceElevated },
  readingCorner: { width: 36, justifyContent: 'center', alignItems: 'center', paddingVertical: 4 },
  readingColHdr: { width: 60, justifyContent: 'center', alignItems: 'center', paddingVertical: 4, borderLeftWidth: 1, borderLeftColor: Colors.border },
  readingHeaderText: { ...Typography.caption, fontWeight: '700', color: Colors.textSecondary },
  readingRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: Colors.border },
  readingRowLabel: { width: 36, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.surfaceElevated },
  readingRowText: { ...Typography.caption, fontWeight: '600' },
  readingCell: { width: 60, borderLeftWidth: 1, borderLeftColor: Colors.border },
  readingInput: { width: '100%', padding: 4, textAlign: 'center', fontSize: 12, color: Colors.text, backgroundColor: Colors.inputBg, borderWidth: 0 },
  readingLow: { backgroundColor: '#450a0a', color: Colors.error },
  readingOk: { backgroundColor: '#14532d', color: Colors.success },

  historyTable: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.sm, overflow: 'hidden' },
  historyHeader: { flexDirection: 'row', backgroundColor: Colors.surfaceElevated, borderBottomWidth: 1, borderBottomColor: Colors.border },
  historyRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: Colors.border, alignItems: 'center' },
  historyCell: { padding: 6, fontSize: 11, color: Colors.text },
  hdrDate: { width: 90 },
  hdrCircuit: { flex: 1 },
  hdrNum: { width: 55, textAlign: 'right' },

  calcBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.sm, gap: Spacing.xs, marginVertical: Spacing.sm },

  resultCard: { borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, borderLeftWidth: 4 },
  resultPass: { backgroundColor: '#14532d', borderLeftColor: Colors.success },
  resultFail: { backgroundColor: '#450a0a', borderLeftColor: Colors.error },
  resultWarn: { backgroundColor: '#451a03', borderLeftColor: Colors.warning },
  resultInfo: { backgroundColor: '#172554', borderLeftColor: Colors.info },
  resultCardTitle: { ...Typography.bodySmall, fontWeight: '700', marginBottom: 4 },
  resultCardValue: { ...Typography.h3, marginBottom: 2 },
  resultCardBody: { ...Typography.caption, lineHeight: 18 },

  ffsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.sm },
  ffsCard: { flex: 1, minWidth: '45%', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.sm, borderLeftWidth: 3, borderLeftColor: Colors.border },
  ffsLabel: { ...Typography.caption, textTransform: 'uppercase', letterSpacing: 0.3, marginBottom: 2 },
  ffsValue: { ...Typography.h3, color: Colors.text },
  ffsUnit: { ...Typography.caption, color: Colors.textSecondary },

  emptyText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', marginVertical: Spacing.lg },

  buttonRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  saveBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.sm, gap: Spacing.xs },
  secondaryBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.secondary, borderRadius: BorderRadius.md, padding: Spacing.sm, gap: Spacing.xs },
  btnText: { ...Typography.button, color: Colors.white, fontSize: 13 },
});
