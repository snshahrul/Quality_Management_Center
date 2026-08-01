import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useNavigation, useRoute, useFocusEffect, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../navigation/types';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { hydrostaticTestReportOperations } from '../database/operations';
import { Platform } from 'react-native';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'HydrostaticTestReport'>;

const Checkbox = ({ checked, onToggle, label }: { checked: boolean; onToggle: () => void; label: string }) => (
  <TouchableOpacity style={styles.checkboxRow} onPress={onToggle} activeOpacity={0.7}>
    <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={20} color={Colors.primary} />
    <Text style={styles.checkboxLabel}>{label}</Text>
  </TouchableOpacity>
);

const toggleArray = (arr: string[], val: string): string[] =>
  arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val];

export default function HydrostaticTestReportScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { reportId } = route.params || {};

  const [savedId, setSavedId] = useState<string | null>(null);

  // ─── Client Info ───
  const [clientName, setClientName] = useState('');
  const [equipmentRegNo, setEquipmentRegNo] = useState('');
  const [testNo, setTestNo] = useState('');
  const [location, setLocation] = useState('');
  const [equipmentName, setEquipmentName] = useState('');
  const [testDate, setTestDate] = useState('');

  // ─── Test Medium ───
  const [testMedium, setTestMedium] = useState<string[]>([]);

  // ─── Gases ───
  const [gases, setGases] = useState<string[]>([]);

  // ─── Flammable ───
  const [flammable, setFlammable] = useState<string[]>([]);
  const [flammableOther, setFlammableOther] = useState('');

  // ─── Cryogenic ───
  const [cryogenic, setCryogenic] = useState<string[]>([]);
  const [cryogenicOther, setCryogenicOther] = useState('');

  // ─── System Type ───
  const [systemType, setSystemType] = useState<string[]>([]);
  const [systemTypeOther, setSystemTypeOther] = useState('');

  // ─── Piping ───
  const [pipingTypes, setPipingTypes] = useState<string[]>([]);
  const [pipingOther, setPipingOther] = useState('');
  const [pipingLabelsInstalled, setPipingLabelsInstalled] = useState('');
  const [pipingLetterColor, setPipingLetterColor] = useState('');
  const [pipingBackgroundColor, setPipingBackgroundColor] = useState('');

  // ─── Test Equipment ───
  const [gaugeManufacturer, setGaugeManufacturer] = useState('');
  const [gaugeType, setGaugeType] = useState<string[]>([]);
  const [gaugeTypeOther, setGaugeTypeOther] = useState('');
  const [gaugeSerialNumber, setGaugeSerialNumber] = useState('');
  const [gaugeRange, setGaugeRange] = useState('');
  const [gaugeCalibrationDate, setGaugeCalibrationDate] = useState('');
  const [prdSetPoint, setPrdSetPoint] = useState('');
  const [prdCapacity, setPrdCapacity] = useState('');
  const [prdCalibrationDate, setPrdCalibrationDate] = useState('');

  // ─── Safety ───
  const [safetyExclusionZone, setSafetyExclusionZone] = useState('');
  const [safetyTestAreaControls, setSafetyTestAreaControls] = useState<string[]>([]);
  const [safetyAdditional, setSafetyAdditional] = useState<string[]>([]);
  const [safetyOther, setSafetyOther] = useState('');
  const [disposal, setDisposal] = useState<string[]>([]);
  const [disposalOther, setDisposalOther] = useState('');

  // ─── Test Parameters ───
  const [testType, setTestType] = useState<string[]>([]);
  const [systemDesignPressure, setSystemDesignPressure] = useState('');
  const [requiredTestPressure, setRequiredTestPressure] = useState('');
  const [actualTestPressure, setActualTestPressure] = useState('');
  const [testFluid, setTestFluid] = useState<string[]>([]);
  const [testFluidOther, setTestFluidOther] = useState('');
  const [testFluidTemperature, setTestFluidTemperature] = useState('');
  const [durationOfHold, setDurationOfHold] = useState('');
  const [maxLeakageRate, setMaxLeakageRate] = useState('');

  // ─── Gauges ───
  const [gauge1Serial, setGauge1Serial] = useState('');
  const [gauge1Range, setGauge1Range] = useState('');
  const [gauge1CalDate, setGauge1CalDate] = useState('');
  const [gauge2Serial, setGauge2Serial] = useState('');
  const [gauge2Range, setGauge2Range] = useState('');
  const [gauge2CalDate, setGauge2CalDate] = useState('');

  const [hoseFittingCondition, setHoseFittingCondition] = useState('');
  const [systemProperlyVented, setSystemProperlyVented] = useState('');
  const [systemStableAtTestPressure, setSystemStableAtTestPressure] = useState('');
  const [visualInspectionJoints, setVisualInspectionJoints] = useState('');

  // ─── Test Results ───
  const [testResultHeldPressure, setTestResultHeldPressure] = useState('');
  const [testResultExplanation, setTestResultExplanation] = useState('');
  const [remarks, setRemarks] = useState('');

  // ─── Signatures ───
  const [testedByName, setTestedByName] = useState('');
  const [testedBySignature, setTestedBySignature] = useState('');
  const [testedByDate, setTestedByDate] = useState('');
  const [witnessedByName, setWitnessedByName] = useState('');
  const [witnessedBySignature, setWitnessedBySignature] = useState('');
  const [witnessedByDate, setWitnessedByDate] = useState('');
  const [companyName, setCompanyName] = useState('');

  const [toastMsg, setToastMsg] = useState('');
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(''), 2500); };

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (!testDate) setTestDate(today);
    if (!testedByDate) setTestedByDate(today);
    if (!witnessedByDate) setWitnessedByDate(today);
    if (!gaugeCalibrationDate) setGaugeCalibrationDate(today);
    if (!prdCalibrationDate) setPrdCalibrationDate(today);
    if (!gauge1CalDate) setGauge1CalDate(today);
    if (!gauge2CalDate) setGauge2CalDate(today);
  }, []);

  useEffect(() => {
    if (reportId) {
      hydrostaticTestReportOperations.getById(reportId).then(d => {
        if (!d) return;
        setClientName(d.clientName); setEquipmentRegNo(d.equipmentRegNo);
        setTestNo(d.testNo); setLocation(d.location); setEquipmentName(d.equipmentName);
        setTestDate(d.testDate);
        if (d.testMedium) setTestMedium(JSON.parse(d.testMedium));
        if (d.gases) setGases(JSON.parse(d.gases));
        if (d.flammable) setFlammable(JSON.parse(d.flammable));
        setFlammableOther(d.flammableOther);
        if (d.cryogenic) setCryogenic(JSON.parse(d.cryogenic));
        setCryogenicOther(d.cryogenicOther);
        if (d.systemType) setSystemType(JSON.parse(d.systemType));
        setSystemTypeOther(d.systemTypeOther);
        if (d.pipingTypes) setPipingTypes(JSON.parse(d.pipingTypes));
        setPipingOther(d.pipingOther); setPipingLabelsInstalled(d.pipingLabelsInstalled);
        setPipingLetterColor(d.pipingLetterColor); setPipingBackgroundColor(d.pipingBackgroundColor);
        setGaugeManufacturer(d.gaugeManufacturer);
        if (d.gaugeType) setGaugeType(JSON.parse(d.gaugeType));
        setGaugeTypeOther(d.gaugeTypeOther); setGaugeSerialNumber(d.gaugeSerialNumber);
        setGaugeRange(d.gaugeRange); setGaugeCalibrationDate(d.gaugeCalibrationDate);
        setPrdSetPoint(d.prdSetPoint); setPrdCapacity(d.prdCapacity);
        setPrdCalibrationDate(d.prdCalibrationDate);
        setSafetyExclusionZone(d.safetyExclusionZone);
        if (d.safetyTestAreaControls) setSafetyTestAreaControls(JSON.parse(d.safetyTestAreaControls));
        if (d.safetyAdditional) setSafetyAdditional(JSON.parse(d.safetyAdditional));
        setSafetyOther(d.safetyOther);
        if (d.disposal) setDisposal(JSON.parse(d.disposal));
        setDisposalOther(d.disposalOther);
        if (d.testType) setTestType(JSON.parse(d.testType));
        setSystemDesignPressure(d.systemDesignPressure); setRequiredTestPressure(d.requiredTestPressure);
        setActualTestPressure(d.actualTestPressure);
        if (d.testFluid) setTestFluid(JSON.parse(d.testFluid));
        setTestFluidOther(d.testFluidOther); setTestFluidTemperature(d.testFluidTemperature);
        setDurationOfHold(d.durationOfHold); setMaxLeakageRate(d.maxLeakageRate);
        setGauge1Serial(d.gauge1Serial); setGauge1Range(d.gauge1Range);
        setGauge1CalDate(d.gauge1CalDate); setGauge2Serial(d.gauge2Serial);
        setGauge2Range(d.gauge2Range); setGauge2CalDate(d.gauge2CalDate);
        setHoseFittingCondition(d.hoseFittingCondition); setSystemProperlyVented(d.systemProperlyVented);
        setSystemStableAtTestPressure(d.systemStableAtTestPressure);
        setVisualInspectionJoints(d.visualInspectionJoints);
        setTestResultHeldPressure(d.testResultHeldPressure);
        setTestResultExplanation(d.testResultExplanation); setRemarks(d.remarks);
        setTestedByName(d.testedByName); setTestedBySignature(d.testedBySignature);
        setTestedByDate(d.testedByDate); setWitnessedByName(d.witnessedByName);
        setWitnessedBySignature(d.witnessedBySignature); setWitnessedByDate(d.witnessedByDate);
        setCompanyName(d.companyName);
        setSavedId(d.id);
      });
    }
  }, [reportId]);

  const collect = () => ({
    clientName, equipmentRegNo, testNo, location, equipmentName, testDate,
    testMedium: JSON.stringify(testMedium), gases: JSON.stringify(gases),
    flammable: JSON.stringify(flammable), flammableOther,
    cryogenic: JSON.stringify(cryogenic), cryogenicOther,
    systemType: JSON.stringify(systemType), systemTypeOther,
    pipingTypes: JSON.stringify(pipingTypes), pipingOther, pipingLabelsInstalled,
    pipingLetterColor, pipingBackgroundColor,
    gaugeManufacturer, gaugeType: JSON.stringify(gaugeType), gaugeTypeOther,
    gaugeSerialNumber, gaugeRange, gaugeCalibrationDate,
    prdSetPoint, prdCapacity, prdCalibrationDate,
    safetyExclusionZone, safetyTestAreaControls: JSON.stringify(safetyTestAreaControls),
    safetyAdditional: JSON.stringify(safetyAdditional), safetyOther,
    disposal: JSON.stringify(disposal), disposalOther,
    testType: JSON.stringify(testType), systemDesignPressure, requiredTestPressure, actualTestPressure,
    testFluid: JSON.stringify(testFluid), testFluidOther, testFluidTemperature, durationOfHold, maxLeakageRate,
    gauge1Serial, gauge1Range, gauge1CalDate, gauge2Serial, gauge2Range, gauge2CalDate,
    hoseFittingCondition, systemProperlyVented, systemStableAtTestPressure, visualInspectionJoints,
    testResultHeldPressure, testResultExplanation, remarks,
    testedByName, testedBySignature, testedByDate, witnessedByName, witnessedBySignature, witnessedByDate, companyName,
  });

  const handleSave = async () => {
    try {
      const data = collect();
      if (savedId) {
        await hydrostaticTestReportOperations.update(savedId, data);
        showToast('Updated');
      } else {
        const created = await hydrostaticTestReportOperations.create(data as any);
        setSavedId(created.id);
        showToast('Saved');
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to save');
    }
  };

  const handlePrint = async () => {
    const chk = (val: string[]) => val.length > 0 ? val.join(', ') : '—';
    const e = (s: string) => s ? String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') : '';
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Hydrostatic Test Report</title>
<style>
  @page { size: A4; margin: 15mm 12mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, Helvetica, sans-serif; font-size: 9.5pt; color: #1a1a1a; line-height: 1.45; }
  .page { page-break-after: always; }
  .page:last-child { page-break-after: avoid; }
  h1 { text-align: center; font-size: 16pt; font-weight: 700; color: #1a56db; margin: 0 0 10pt 0; letter-spacing: 1pt; }
  .subtitle { text-align: center; font-size: 8.5pt; color: #666; margin-bottom: 10pt; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 8pt; }
  table.form-table { border: 1.5pt solid #333; }
  table.form-table th, table.form-table td { border: 0.75pt solid #999; padding: 4pt 6pt; vertical-align: top; }
  table.form-table th { background: #e8edf5; font-weight: 700; font-size: 9pt; text-align: left; color: #1a3a6e; }
  table.form-table td.label { background: #f5f6fa; font-weight: 600; width: 28%; color: #333; white-space: nowrap; }
  table.form-table td.value { width: 72%; }
  .val { border-bottom: 0.75pt solid #aaa; min-height: 14pt; display: inline-block; min-width: 80pt; padding: 1pt 2pt; }
  .val.wide { min-width: 200pt; }
  .val.med { min-width: 140pt; }
  .section-header { background: #1a56db; color: #fff; font-weight: 700; font-size: 10pt; padding: 5pt 8pt; text-transform: uppercase; letter-spacing: 0.5pt; }
  .group-header { background: #e8edf5; font-weight: 700; font-size: 9.5pt; padding: 4pt 6pt; color: #1a3a6e; }
  .chk-row { display: inline-block; margin-right: 12pt; margin-bottom: 2pt; }
  .chk { font-family: 'Segoe UI Symbol', 'DejaVu Sans', sans-serif; }
  .note { font-size: 8pt; color: #666; font-style: italic; margin-top: 2pt; }
  .sig-line { border-bottom: 0.75pt solid #aaa; width: 160pt; display: inline-block; margin-top: 16pt; }
  .sig-label { font-size: 8pt; color: #555; }
  .footer { text-align: center; font-size: 7.5pt; color: #999; margin-top: 10pt; }
  @media print { body { padding: 0; } .page { page-break-after: always; } }
</style>
</head>
<body>

<!-- PAGE 1 -->
<div class="page">
<h1>HYDROSTATIC TEST REPORT</h1>
<div class="subtitle">Printed: ${e(today)}</div>

<table class="form-table">
  <tr>
    <td class="label">Client Name:</td>
    <td class="value"><span class="val wide">${e(clientName)}</span></td>
    <td class="label">Equipment Reg. No.:</td>
    <td class="value"><span class="val">${e(equipmentRegNo)}</span></td>
    <td class="label">Test No.:</td>
    <td class="value"><span class="val">${e(testNo)}</span></td>
  </tr>
  <tr>
    <td class="label">Location:</td>
    <td class="value"><span class="val wide">${e(location)}</span></td>
    <td class="label">Equipment Name:</td>
    <td class="value"><span class="val">${e(equipmentName)}</span></td>
    <td class="label">Test Date:</td>
    <td class="value"><span class="val">${e(testDate)}</span></td>
  </tr>
</table>

<!-- SYSTEM BEING TESTED -->
<table class="form-table">
  <tr><td colspan="6" class="section-header">System Being Tested (one system per test record)</td></tr>
</table>

<table class="form-table">
  <tr><td class="group-header" colspan="6">Test Medium</td></tr>
  <tr>
    <td class="label" style="width:14%">Water:</td>
    <td class="value" style="width:19%"><span class="chk">${testMedium.includes('Water') ? '☑' : '☐'}</span> Domestication/Irrigation</td>
    <td class="value" style="width:19%"><span class="chk">${testMedium.includes('Domestication/Irrigation') ? '☑' : '☐'}</span> Firefighting</td>
    <td class="value" style="width:19%"><span class="chk">${testMedium.includes('Firefighting') ? '☑' : '☐'}</span> Condensate drain</td>
    <td colspan="2" style="width:29%"></td>
  </tr>
  <tr>
    <td class="label">Conductivity:</td>
    <td class="value"><span class="chk">${testMedium.includes('Low conductivity') ? '☑' : '☐'}</span> Low conductivity</td>
    <td class="value"><span class="chk">${testMedium.includes('Process cooling') ? '☑' : '☐'}</span> Process cooling</td>
    <td class="value"><span class="chk">${testMedium.includes('Cooling tower') ? '☑' : '☐'}</span> Cooling tower</td>
    <td class="value"><span class="chk">${testMedium.includes('Chilled') ? '☑' : '☐'}</span> Chilled</td>
    <td class="value"><span class="chk">${testMedium.includes('Hot') ? '☑' : '☐'}</span> Hot</td>
  </tr>
</table>

<table class="form-table">
  <tr><td class="group-header" colspan="6">Gases</td></tr>
  <tr>
    <td class="label">Gases:</td>
    <td class="value"><span class="chk">${gases.includes('Compressed air') ? '☑' : '☐'}</span> Compressed air</td>
    <td class="value"><span class="chk">${gases.includes('Inert (argon, helium, nitrogen)') ? '☑' : '☐'}</span> Inert (argon, helium, nitrogen)</td>
    <td class="value"><span class="chk">${gases.includes('Carbon dioxide') ? '☑' : '☐'}</span> Carbon dioxide</td>
    <td class="value"><span class="chk">${gases.includes('Oxygen') ? '☑' : '☐'}</span> Oxygen</td>
    <td></td>
  </tr>
</table>

<table class="form-table">
  <tr><td class="group-header" colspan="6">Flammable</td></tr>
  <tr>
    <td class="label">Flammable:</td>
    <td class="value"><span class="chk">${flammable.includes('Hydrogen') ? '☑' : '☐'}</span> Hydrogen</td>
    <td class="value"><span class="chk">${flammable.includes('Methane') ? '☑' : '☐'}</span> Methane</td>
    <td class="value"><span class="chk">${flammable.includes('Propane') ? '☑' : '☐'}</span> Propane</td>
    <td class="value"><span class="chk">${flammable.includes('Natural gas') ? '☑' : '☐'}</span> Natural gas</td>
    <td></td>
  </tr>
  <tr>
    <td class="label">Other:</td>
    <td colspan="5"><span class="val wide">${e(flammableOther)}</span></td>
  </tr>
</table>

<table class="form-table">
  <tr><td class="group-header" colspan="6">Cryogenic</td></tr>
  <tr>
    <td class="label">Cryogenic:</td>
    <td class="value"><span class="chk">${cryogenic.includes('Nitrogen') ? '☑' : '☐'}</span> Nitrogen</td>
    <td class="value"><span class="chk">${cryogenic.includes('Argon') ? '☑' : '☐'}</span> Argon</td>
    <td class="value"><span class="chk">${cryogenic.includes('Oxygen') ? '☑' : '☐'}</span> Oxygen</td>
    <td class="value"><span class="chk">${cryogenic.includes('Helium') ? '☑' : '☐'}</span> Helium</td>
    <td class="value"><span class="chk">${cryogenic.includes('Hydrogen') ? '☑' : '☐'}</span> Hydrogen</td>
  </tr>
  <tr>
    <td class="label">Other:</td>
    <td colspan="5"><span class="val wide">${e(cryogenicOther)}</span></td>
  </tr>
</table>

<table class="form-table">
  <tr><td class="group-header" colspan="6">System Type</td></tr>
  <tr>
    <td class="label">System Type:</td>
    <td class="value"><span class="chk">${systemType.includes('New construction') ? '☑' : '☐'}</span> New construction</td>
    <td class="value"><span class="chk">${systemType.includes('Repair') ? '☑' : '☐'}</span> Repair</td>
    <td class="value"><span class="chk">${systemType.includes('Alteration') ? '☑' : '☐'}</span> Alteration</td>
    <td colspan="2">Other: <span class="val">${e(systemTypeOther)}</span></td>
  </tr>
</table>

<!-- PIPING -->
<table class="form-table">
  <tr><td class="group-header" colspan="6">Piping (check all that apply to this system)</td></tr>
  <tr>
    <td class="label">Piping:</td>
    <td class="value"><span class="chk">${pipingTypes.includes('Underground') ? '☑' : '☐'}</span> Underground</td>
    <td class="value"><span class="chk">${pipingTypes.includes('Under floor') ? '☑' : '☐'}</span> Under floor</td>
    <td class="value"><span class="chk">${pipingTypes.includes('Walls') ? '☑' : '☐'}</span> Walls</td>
    <td class="value"><span class="chk">${pipingTypes.includes('Above floor') ? '☑' : '☐'}</span> Above floor</td>
    <td class="value"><span class="chk">${pipingTypes.includes('Overhead') ? '☑' : '☐'}</span> Overhead</td>
  </tr>
  <tr>
    <td class="label"></td>
    <td class="value"><span class="chk">${pipingTypes.includes('Manifold') ? '☑' : '☐'}</span> Manifold</td>
    <td class="value"><span class="chk">${pipingTypes.includes('Cabinet') ? '☑' : '☐'}</span> Cabinet</td>
    <td class="value"><span class="chk">${pipingTypes.includes('Above ceiling') ? '☑' : '☐'}</span> Above ceiling</td>
    <td colspan="2">Other: <span class="val">${e(pipingOther)}</span></td>
  </tr>
  <tr>
    <td class="label">Labels installed:</td>
    <td class="value"><span class="chk">${pipingLabelsInstalled === 'Yes' ? '☑' : '☐'}</span> Yes &nbsp; <span class="chk">${pipingLabelsInstalled === 'No' ? '☑' : '☐'}</span> No</td>
    <td class="label">Color of letters:</td>
    <td class="value"><span class="val">${e(pipingLetterColor)}</span></td>
    <td class="label">Background color:</td>
    <td class="value"><span class="val">${e(pipingBackgroundColor)}</span></td>
  </tr>
</table>

<!-- TEST EQUIPMENT -->
<table class="form-table">
  <tr><td colspan="6" class="section-header">Test Equipment &ndash; Pressure Gauge and Pressure Relief Device for Test Manifold</td></tr>
  <tr>
    <td class="label">Gauge manufacturer:</td>
    <td class="value" colspan="2"><span class="val wide">${e(gaugeManufacturer)}</span></td>
    <td class="label">Gauge type:</td>
    <td class="value" colspan="2">
      <span class="chk">${gaugeType.includes('Analog') ? '☑' : '☐'}</span> Analog
      &nbsp;<span class="chk">${gaugeType.includes('Digital') ? '☑' : '☐'}</span> Digital
      &nbsp;<span class="chk">${gaugeType.includes('Transmitter') ? '☑' : '☐'}</span> Transmitter
      &nbsp;Other: <span class="val">${e(gaugeTypeOther)}</span>
    </td>
  </tr>
  <tr>
    <td class="label">Gauge serial no.:</td>
    <td class="value"><span class="val">${e(gaugeSerialNumber)}</span></td>
    <td class="label">Gauge range:</td>
    <td class="value"><span class="val">${e(gaugeRange)}</span></td>
    <td class="label">Cal. date:</td>
    <td class="value"><span class="val">${e(gaugeCalibrationDate)}</span></td>
  </tr>
  <tr>
    <td class="label">PRD set point:</td>
    <td class="value"><span class="val">${e(prdSetPoint)}</span></td>
    <td class="label">PRD capacity:</td>
    <td class="value"><span class="val">${e(prdCapacity)}</span></td>
    <td class="label">PRD cal. date:</td>
    <td class="value"><span class="val">${e(prdCalibrationDate)}</span></td>
  </tr>
</table>

<!-- SAFETY & ENVIRONMENTAL -->
<table class="form-table">
  <tr><td colspan="6" class="section-header">Safety and Environmental Controls</td></tr>
  <tr>
    <td class="label">Exclusion zone (actual safe distance):</td>
    <td class="value" colspan="5"><span class="val wide">${e(safetyExclusionZone)}</span></td>
  </tr>
  <tr>
    <td class="label">Test area controls:</td>
    <td class="value" colspan="5">
      <span class="chk">${safetyTestAreaControls.includes('Barricades') ? '☑' : '☐'}</span> Barricades
      &nbsp;<span class="chk">${safetyTestAreaControls.includes('Signage') ? '☑' : '☐'}</span> Signage
    </td>
  </tr>
  <tr>
    <td class="label">Additional controls:</td>
    <td class="value" colspan="5">
      <span class="chk">${safetyAdditional.includes('Barrier tape') ? '☑' : '☐'}</span> Barrier tape
      &nbsp;<span class="chk">${safetyAdditional.includes('Signage') ? '☑' : '☐'}</span> Signage
      &nbsp;<span class="chk">${safetyAdditional.includes('Barricade') ? '☑' : '☐'}</span> Barricade
      &nbsp;Other: <span class="val">${e(safetyOther)}</span>
    </td>
  </tr>
  <tr>
    <td class="label" style="font-style:italic">Only authorized testing &amp; inspection personnel in safety or exclusion zones.</td>
    <td colspan="5"></td>
  </tr>
  <tr>
    <td class="label">Actual disposal of test fluid:</td>
    <td class="value" colspan="5">
      <span class="chk">${disposal.includes('Atmosphere') ? '☑' : '☐'}</span> Atmosphere
      &nbsp;<span class="chk">${disposal.includes('Sewer') ? '☑' : '☐'}</span> Sewer
      &nbsp;<span class="chk">${disposal.includes('Tank / drum') ? '☑' : '☐'}</span> Tank / drum
      &nbsp;<span class="chk">${disposal.includes('Hold in pipes') ? '☑' : '☐'}</span> Hold in pipes
      &nbsp;Other: <span class="val">${e(disposalOther)}</span>
    </td>
  </tr>
</table>
</div>

<!-- PAGE 2 -->
<div class="page">
<table class="form-table">
  <tr><td colspan="6" class="section-header">Test Parameters</td></tr>
  <tr>
    <td class="label">Type of test:</td>
    <td class="value" colspan="5">
      <span class="chk">${testType.includes('Hydrostatic') ? '☑' : '☐'}</span> Hydrostatic
      &nbsp;<span class="chk">${testType.includes('Pneumatic') ? '☑' : '☐'}</span> Pneumatic
      &nbsp;<span class="chk">${testType.includes('Bubble solution') ? '☑' : '☐'}</span> Bubble solution
    </td>
  </tr>
  <tr>
    <td class="label">System design pressure (psi):</td>
    <td class="value"><span class="val">${e(systemDesignPressure)}</span></td>
    <td class="label">Required test pressure (psi):</td>
    <td class="value"><span class="val">${e(requiredTestPressure)}</span></td>
    <td class="label">Actual test pressure:</td>
    <td class="value"><span class="val">${e(actualTestPressure)}</span></td>
  </tr>
  <tr>
    <td class="label">Test fluid:</td>
    <td class="value" colspan="5">
      <span class="chk">${testFluid.includes('Potable water') ? '☑' : '☐'}</span> Potable water
      &nbsp;<span class="chk">${testFluid.includes('Clean water') ? '☑' : '☐'}</span> Clean water
      &nbsp;<span class="chk">${testFluid.includes('Treated water') ? '☑' : '☐'}</span> Treated water
      &nbsp;<span class="chk">${testFluid.includes('Glycol') ? '☑' : '☐'}</span> Glycol
      &nbsp;<span class="chk">${testFluid.includes('Oil') ? '☑' : '☐'}</span> Oil
      &nbsp;Other: <span class="val">${e(testFluidOther)}</span>
    </td>
  </tr>
  <tr>
    <td class="label">Temperature of test fluid:</td>
    <td class="value"><span class="val">${e(testFluidTemperature)}</span></td>
    <td class="label">Duration of hold:</td>
    <td class="value"><span class="val">${e(durationOfHold)}</span></td>
    <td class="label">Max leakage rate:</td>
    <td class="value"><span class="val">${e(maxLeakageRate)}</span></td>
  </tr>
</table>

<!-- PRESSURE GAUGES -->
<table class="form-table">
  <tr><td colspan="6" class="section-header">Pressure Gauges</td></tr>
  <tr>
    <td class="label">Gauge 1 Serial No.:</td>
    <td class="value"><span class="val">${e(gauge1Serial)}</span></td>
    <td class="label">Gauge 1 Range:</td>
    <td class="value"><span class="val">${e(gauge1Range)}</span></td>
    <td class="label">Cal. Date:</td>
    <td class="value"><span class="val">${e(gauge1CalDate)}</span></td>
  </tr>
  <tr>
    <td class="label">Gauge 2 Serial No.:</td>
    <td class="value"><span class="val">${e(gauge2Serial)}</span></td>
    <td class="label">Gauge 2 Range:</td>
    <td class="value"><span class="val">${e(gauge2Range)}</span></td>
    <td class="label">Cal. Date:</td>
    <td class="value"><span class="val">${e(gauge2CalDate)}</span></td>
  </tr>
</table>

<!-- CONDITION CHECKS -->
<table class="form-table">
  <tr><td colspan="6" class="section-header">Condition Checks</td></tr>
  <tr>
    <td class="label">Hose / Fitting condition:</td>
    <td class="value" colspan="2"><span class="chk">${hoseFittingCondition === 'Satisfactory' ? '☑' : '☐'}</span> Satisfactory &nbsp; <span class="chk">${hoseFittingCondition === 'Unsatisfactory' ? '☑' : '☐'}</span> Unsatisfactory</td>
    <td class="label">System properly vented:</td>
    <td class="value" colspan="2"><span class="chk">${systemProperlyVented === 'Yes' ? '☑' : '☐'}</span> Yes &nbsp; <span class="chk">${systemProperlyVented === 'No' ? '☑' : '☐'}</span> No</td>
  </tr>
  <tr>
    <td class="label">System stable at test pressure:</td>
    <td class="value" colspan="2"><span class="chk">${systemStableAtTestPressure === 'Yes' ? '☑' : '☐'}</span> Yes &nbsp; <span class="chk">${systemStableAtTestPressure === 'No' ? '☑' : '☐'}</span> No</td>
    <td class="label">Visual inspection of joints:</td>
    <td class="value" colspan="2"><span class="chk">${visualInspectionJoints === 'Satisfactory' ? '☑' : '☐'}</span> Satisfactory &nbsp; <span class="chk">${visualInspectionJoints === 'Unsatisfactory' ? '☑' : '☐'}</span> Unsatisfactory</td>
  </tr>
</table>

<!-- TEST RESULTS -->
<table class="form-table">
  <tr><td colspan="6" class="section-header">Test Results</td></tr>
  <tr>
    <td class="label">Held test pressure:</td>
    <td class="value" colspan="2"><span class="chk">${testResultHeldPressure === 'Yes' ? '☑' : '☐'}</span> Yes &nbsp; <span class="chk">${testResultHeldPressure === 'No' ? '☑' : '☐'}</span> No</td>
    <td class="label" colspan="2"></td>
    <td></td>
  </tr>
  ${testResultExplanation ? `<tr><td class="label">Explanation (if No):</td><td class="value" colspan="5"><span class="val wide">${e(testResultExplanation)}</span></td></tr>` : ''}
  ${remarks ? `<tr><td class="label">Remarks / Notes:</td><td class="value" colspan="5"><span class="val wide">${e(remarks)}</span></td></tr>` : ''}
</table>

<!-- SIGNATURES -->
<table class="form-table">
  <tr><td colspan="6" class="section-header">Signatures</td></tr>
  <tr>
    <td class="label">Tested by (Name):</td>
    <td class="value"><span class="val">${e(testedByName)}</span></td>
    <td class="label">Signature:</td>
    <td class="value"><span class="val">${e(testedBySignature)}</span></td>
    <td class="label">Date:</td>
    <td class="value"><span class="val">${e(testedByDate)}</span></td>
  </tr>
  <tr>
    <td class="label">Witnessed by (Name):</td>
    <td class="value"><span class="val">${e(witnessedByName)}</span></td>
    <td class="label">Signature:</td>
    <td class="value"><span class="val">${e(witnessedBySignature)}</span></td>
    <td class="label">Date:</td>
    <td class="value"><span class="val">${e(witnessedByDate)}</span></td>
  </tr>
  <tr>
    <td class="label">Company:</td>
    <td class="value" colspan="5"><span class="val wide">${e(companyName)}</span></td>
  </tr>
</table>

<div class="footer">Quality Management Center &mdash; Hydrostatic Test Report</div>
</div>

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

  const inputProps = (val: string, set: (v: string) => void) => ({
    value: val, onChangeText: set, style: styles.input, placeholderTextColor: Colors.textLight,
  });

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );

  const Row2 = ({ c1, c2 }: { c1: React.ReactNode; c2: React.ReactNode }) => (
    <View style={styles.row2}>{c1}{c2}</View>
  );

  const RadioRow = ({ options, selected, onSelect }: { options: string[]; selected: string; onSelect: (v: string) => void }) => (
    <View style={styles.radioGroup}>
      {options.map(o => (
        <TouchableOpacity key={o} style={styles.radioRow} onPress={() => onSelect(o)} activeOpacity={0.7}>
          <Ionicons name={selected === o ? 'radio-button-on' : 'radio-button-off'} size={18} color={Colors.primary} />
          <Text style={styles.radioLabel}>{o}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const CheckboxGroup = ({ options, selected, onToggle }: { options: string[]; selected: string[]; onToggle: (v: string) => void }) => (
    <View style={styles.checkboxGroup}>
      {options.map(o => (
        <Checkbox key={o} checked={selected.includes(o)} onToggle={() => onToggle(o)} label={o} />
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {toastMsg !== '' && <View style={styles.toast}><Text style={styles.toastText}>{toastMsg}</Text></View>}

        {/* Client & Equipment */}
        <Section title="Client & Equipment">
          <TextInput {...inputProps(clientName, setClientName)} placeholder="Client Name" />
          <Row2 c1={<TextInput {...inputProps(equipmentRegNo, setEquipmentRegNo)} placeholder="Equipment Reg. No." />}
                c2={<TextInput {...inputProps(testNo, setTestNo)} placeholder="Test No." />} />
          <TextInput {...inputProps(location, setLocation)} placeholder="Location" />
          <Row2 c1={<TextInput {...inputProps(equipmentName, setEquipmentName)} placeholder="Equipment Name" />}
                c2={<TextInput {...inputProps(testDate, setTestDate)} placeholder="Test Date (YYYY-MM-DD)" />} />
        </Section>

        {/* Test Medium */}
        <Section title="Test Medium">
          <CheckboxGroup options={['Water', 'Domestication/Irrigation', 'Firefighting', 'Condensate drain']} selected={testMedium} onToggle={v => setTestMedium(toggleArray(testMedium, v))} />
        </Section>

        {/* Gases */}
        <Section title="Gases">
          <CheckboxGroup options={['Compressed air', 'Inert (argon, helium, nitrogen)', 'Carbon dioxide', 'Oxygen']} selected={gases} onToggle={v => setGases(toggleArray(gases, v))} />
        </Section>

        {/* Flammable */}
        <Section title="Flammable">
          <CheckboxGroup options={['Hydrogen', 'Methane', 'Propane', 'Natural gas']} selected={flammable} onToggle={v => setFlammable(toggleArray(flammable, v))} />
          <TextInput {...inputProps(flammableOther, setFlammableOther)} placeholder="Other flammable" />
        </Section>

        {/* Cryogenic */}
        <Section title="Cryogenic">
          <CheckboxGroup options={['Nitrogen', 'Argon', 'Oxygen', 'Helium', 'Hydrogen']} selected={cryogenic} onToggle={v => setCryogenic(toggleArray(cryogenic, v))} />
          <TextInput {...inputProps(cryogenicOther, setCryogenicOther)} placeholder="Other cryogenic" />
        </Section>

        {/* System Type */}
        <Section title="System Type">
          <CheckboxGroup options={['New construction', 'Repair', 'Alteration']} selected={systemType} onToggle={v => setSystemType(toggleArray(systemType, v))} />
          <TextInput {...inputProps(systemTypeOther, setSystemTypeOther)} placeholder="Other" />
        </Section>

        {/* Piping */}
        <Section title="Piping (check all that apply)">
          <CheckboxGroup options={['Underground', 'Under floor', 'Walls', 'Above floor', 'Overhead', 'Manifold', 'Cabinet', 'Above ceiling']} selected={pipingTypes} onToggle={v => setPipingTypes(toggleArray(pipingTypes, v))} />
          <TextInput {...inputProps(pipingOther, setPipingOther)} placeholder="Other piping type" />
          <Text style={styles.label}>Piping labels installed:</Text>
          <RadioRow options={['No', 'Yes']} selected={pipingLabelsInstalled} onSelect={setPipingLabelsInstalled} />
          <Row2 c1={<><Text style={styles.label}>Letter color:</Text><TextInput {...inputProps(pipingLetterColor, setPipingLetterColor)} placeholder="Color" /></>}
                c2={<><Text style={styles.label}>Background color:</Text><TextInput {...inputProps(pipingBackgroundColor, setPipingBackgroundColor)} placeholder="Color" /></>} />
        </Section>

        {/* Test Equipment */}
        <Section title="Test Equipment (Gauge & PRD)">
          <TextInput {...inputProps(gaugeManufacturer, setGaugeManufacturer)} placeholder="Gauge manufacturer" />
          <Text style={styles.label}>Gauge type:</Text>
          <CheckboxGroup options={['Analog', 'Digital', 'Transmitter']} selected={gaugeType} onToggle={v => setGaugeType(toggleArray(gaugeType, v))} />
          <TextInput {...inputProps(gaugeTypeOther, setGaugeTypeOther)} placeholder="Other gauge type" />
          <Row2 c1={<TextInput {...inputProps(gaugeSerialNumber, setGaugeSerialNumber)} placeholder="Gauge serial no." />}
                c2={<TextInput {...inputProps(gaugeRange, setGaugeRange)} placeholder="Gauge range" />} />
          <TextInput {...inputProps(gaugeCalibrationDate, setGaugeCalibrationDate)} placeholder="Calibration date" />
          <Row2 c1={<TextInput {...inputProps(prdSetPoint, setPrdSetPoint)} placeholder="PRD set point" />}
                c2={<TextInput {...inputProps(prdCapacity, setPrdCapacity)} placeholder="PRD capacity" />} />
          <TextInput {...inputProps(prdCalibrationDate, setPrdCalibrationDate)} placeholder="PRD calibration date" />
        </Section>

        {/* Safety & Environmental */}
        <Section title="Safety & Environmental Controls">
          <TextInput {...inputProps(safetyExclusionZone, setSafetyExclusionZone)} placeholder="Exclusion zone (actual safe distance)" />
          <Text style={styles.label}>Test area controls:</Text>
          <CheckboxGroup options={['Barricades', 'Signage']} selected={safetyTestAreaControls} onToggle={v => setSafetyTestAreaControls(toggleArray(safetyTestAreaControls, v))} />
          <Text style={styles.label}>Additional:</Text>
          <CheckboxGroup options={['Barrier tape', 'Signage', 'Barricade']} selected={safetyAdditional} onToggle={v => setSafetyAdditional(toggleArray(safetyAdditional, v))} />
          <TextInput {...inputProps(safetyOther, setSafetyOther)} placeholder="Other safety" />
          <Text style={styles.label}>Disposal of test fluid:</Text>
          <CheckboxGroup options={['Atmosphere', 'Sewer', 'Tank / drum', 'Hold in pipes']} selected={disposal} onToggle={v => setDisposal(toggleArray(disposal, v))} />
          <TextInput {...inputProps(disposalOther, setDisposalOther)} placeholder="Other disposal" />
        </Section>

        {/* Test Parameters */}
        <Section title="Test Parameters">
          <Text style={styles.label}>Type of test:</Text>
          <CheckboxGroup options={['Hydrostatic', 'Pneumatic', 'Bubble solution']} selected={testType} onToggle={v => setTestType(toggleArray(testType, v))} />
          <Row2 c1={<TextInput {...inputProps(systemDesignPressure, setSystemDesignPressure)} placeholder="System design pressure (psi)" />}
                c2={<TextInput {...inputProps(requiredTestPressure, setRequiredTestPressure)} placeholder="Required test pressure (psi)" />} />
          <TextInput {...inputProps(actualTestPressure, setActualTestPressure)} placeholder="Actual test pressure" />
          <Text style={styles.label}>Test fluid:</Text>
          <CheckboxGroup options={['Potable water', 'Clean water', 'Treated water', 'Glycol', 'Oil']} selected={testFluid} onToggle={v => setTestFluid(toggleArray(testFluid, v))} />
          <TextInput {...inputProps(testFluidOther, setTestFluidOther)} placeholder="Other test fluid" />
          <Row2 c1={<TextInput {...inputProps(testFluidTemperature, setTestFluidTemperature)} placeholder="Fluid temperature" />}
                c2={<TextInput {...inputProps(durationOfHold, setDurationOfHold)} placeholder="Duration of hold" />} />
          <TextInput {...inputProps(maxLeakageRate, setMaxLeakageRate)} placeholder="Max allowable leakage rate" />
        </Section>

        {/* Gauges & Condition */}
        <Section title="Pressure Gauges">
          <Text style={styles.subsectionTitle}>Gauge 1</Text>
          <Row2 c1={<TextInput {...inputProps(gauge1Serial, setGauge1Serial)} placeholder="Serial" />}
                c2={<TextInput {...inputProps(gauge1Range, setGauge1Range)} placeholder="Range" />} />
          <TextInput {...inputProps(gauge1CalDate, setGauge1CalDate)} placeholder="Calibration date" />
          <Text style={styles.subsectionTitle}>Gauge 2</Text>
          <Row2 c1={<TextInput {...inputProps(gauge2Serial, setGauge2Serial)} placeholder="Serial" />}
                c2={<TextInput {...inputProps(gauge2Range, setGauge2Range)} placeholder="Range" />} />
          <TextInput {...inputProps(gauge2CalDate, setGauge2CalDate)} placeholder="Calibration date" />
          <Text style={styles.label}>Hose / Fitting condition:</Text>
          <RadioRow options={['Satisfactory', 'Unsatisfactory']} selected={hoseFittingCondition} onSelect={setHoseFittingCondition} />
          <Text style={styles.label}>System properly vented:</Text>
          <RadioRow options={['Yes', 'No']} selected={systemProperlyVented} onSelect={setSystemProperlyVented} />
          <Text style={styles.label}>System stable at test pressure:</Text>
          <RadioRow options={['Yes', 'No']} selected={systemStableAtTestPressure} onSelect={setSystemStableAtTestPressure} />
          <Text style={styles.label}>Visual inspection of all joints:</Text>
          <RadioRow options={['Satisfactory', 'Unsatisfactory']} selected={visualInspectionJoints} onSelect={setVisualInspectionJoints} />
        </Section>

        {/* Test Results */}
        <Section title="Test Results">
          <Text style={styles.label}>Did the system hold test pressure?</Text>
          <RadioRow options={['Yes', 'No']} selected={testResultHeldPressure} onSelect={setTestResultHeldPressure} />
          {testResultHeldPressure === 'No' && (
            <TextInput {...inputProps(testResultExplanation, setTestResultExplanation)} placeholder="Explain why not" multiline />
          )}
          <TextInput {...inputProps(remarks, setRemarks)} placeholder="Remarks / Notes" multiline />
        </Section>

        {/* Signatures */}
        <Section title="Signatures">
          <Text style={styles.subsectionTitle}>Tested By</Text>
          <Row2 c1={<TextInput {...inputProps(testedByName, setTestedByName)} placeholder="Name" />}
                c2={<TextInput {...inputProps(testedBySignature, setTestedBySignature)} placeholder="Signature" />} />
          <TextInput {...inputProps(testedByDate, setTestedByDate)} placeholder="Date" />
          <Text style={styles.subsectionTitle}>Witnessed By</Text>
          <Row2 c1={<TextInput {...inputProps(witnessedByName, setWitnessedByName)} placeholder="Name" />}
                c2={<TextInput {...inputProps(witnessedBySignature, setWitnessedBySignature)} placeholder="Signature" />} />
          <TextInput {...inputProps(witnessedByDate, setWitnessedByDate)} placeholder="Date" />
          <TextInput {...inputProps(companyName, setCompanyName)} placeholder="Company Name" />
        </Section>

        {/* Buttons */}
        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.btn} onPress={handleSave} activeOpacity={0.8}>
            <Ionicons name="save" size={18} color={Colors.white} />
            <Text style={styles.btnText}>{savedId ? 'Update' : 'Save'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.btnSecondary]} onPress={handlePrint} activeOpacity={0.8}>
            <Ionicons name="print" size={18} color={Colors.white} />
            <Text style={styles.btnText}>Print</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.md, paddingBottom: 60 },
  toast: { backgroundColor: Colors.success, padding: Spacing.sm, borderRadius: BorderRadius.sm, marginBottom: Spacing.sm },
  toastText: { color: Colors.white, textAlign: 'center', fontWeight: '600', fontSize: 14 },
  section: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  sectionTitle: { ...Typography.h3, color: Colors.primary, marginBottom: Spacing.md, fontSize: 15 },
  subsectionTitle: { ...Typography.body, color: Colors.textSecondary, fontWeight: '600', marginTop: Spacing.sm, marginBottom: Spacing.xs, fontSize: 13 },
  input: { backgroundColor: Colors.background, color: Colors.text, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 10, fontSize: 14, marginBottom: Spacing.sm },
  label: { ...Typography.caption, color: Colors.textSecondary, marginBottom: 4, marginTop: Spacing.xs },
  row2: { flexDirection: 'row', gap: Spacing.sm },
  checkboxGroup: { marginBottom: Spacing.sm },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  checkboxLabel: { color: Colors.text, marginLeft: 8, fontSize: 14 },
  radioGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.sm },
  radioRow: { flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md, marginBottom: 4 },
  radioLabel: { color: Colors.text, marginLeft: 6, fontSize: 14 },
  btnRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
  btn: { flex: 1, backgroundColor: Colors.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 14, borderRadius: BorderRadius.md, gap: Spacing.sm },
  btnSecondary: { backgroundColor: Colors.textSecondary },
  btnText: { color: Colors.white, fontWeight: '600', fontSize: 15 },
});
