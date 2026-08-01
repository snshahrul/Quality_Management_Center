import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';
import { methodStatementOperations, workOrderOperations, equipmentOperations, clientOperations } from '../database/operations';
import { Client, Equipment } from '../types';
import { printMethodStatement } from '../utils/printUtils';

type Nav = any;

const SECTIONS = ['Cover', 'Contents', 'Scope', 'References', 'Resources', 'Methodology', 'Safety', 'Quality', 'Testing', 'Emergency', 'Approval'];

interface StepItem {
  title: string;
  description: string;
}

interface ManpowerRow {
  designation: string;
  quantity: string;
  responsibilities: string;
}

interface HazardRow {
  activity: string;
  hazard: string;
  risk: 'High' | 'Medium' | 'Low';
  controls: string;
}

interface MaterialRow {
  material: string;
  specification: string;
  quantity: string;
}

export default function MethodStatementScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<any>();
  const { workOrderId } = route.params;

  const [existingId, setExistingId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState('Cover');

  const [docNo, setDocNo] = useState('MS-BTR-2024-001');
  const [revision, setRevision] = useState('01');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [project, setProject] = useState('Power Boiler Tube Replacement');
  const [location, setLocation] = useState('');
  const [equipmentName, setEquipmentName] = useState('');
  const [preparedBy, setPreparedBy] = useState('');
  const [approvedBy, setApprovedBy] = useState('');

  // Section 1: Scope
  const [scopeTitle, setScopeTitle] = useState('Boiler Tube Replacement');
  const [scopePurpose, setScopePurpose] = useState('This Method Statement defines the systematic approach for the safe and efficient replacement of boiler tubes in power boiler units. The document outlines the procedures, resources, safety requirements, and quality control measures to ensure the work is executed in compliance with applicable codes, standards, and client specifications.');
  const [scopeIncluded, setScopeIncluded] = useState('Pre-shutdown inspection and planning\nBoiler shutdown and cooldown procedures\nIsolation and lockout/tagout (LOTO)\nTube removal (failed and/or scheduled tubes)\nTube end preparation and cleaning\nNew tube installation and fitting\nWelding of tube joints\nNon-destructive testing (NDT)\nHydrostatic pressure testing\nBoiler recommissioning and startup support');
  const [scopeExcluded, setScopeExcluded] = useState('Major boiler drum repairs\nRefractory replacement (unless specified)\nControl system modifications\nStructural steel repairs\nElectrical system upgrades');
  const [scopeLocation, setScopeLocation] = useState('The work will be carried out at [Plant Name], located at [Full Address]. The specific boiler unit identification: Boiler [Tag Number], located in the [boiler house/area designation].');

  // Section 2: References
  const [refStandards, setRefStandards] = useState('ASME Boiler and Pressure Vessel Code (BPVC) Section I — Power Boilers\nASME BPVC Section IX — Welding and Brazing Qualifications\nASME B31.1 — Power Piping Code\nAWS D1.1 — Structural Welding Code\nNBIC (National Board Inspection Code)\nISO 9001:2015 — Quality Management Systems\nISO 45001:2018 — Occupational Health and Safety\nOSHA 29 CFR 1910 — Occupational Safety Standards');
  const [refProjectDocs, setRefProjectDocs] = useState('Boiler Operations and Maintenance Manual\nBoiler General Arrangement Drawings\nTube Layout and Expansion Drawings\nWelding Procedure Specification (WPS)\nProcedure Qualification Record (PQR)\nProject Quality Plan (PQP)\nSite Safety Plan\nClient Site Regulations');
  const [refDrawings, setRefDrawings] = useState('Boiler General Arrangement Drawing\nTube Layout and Expansion Drawings\nP&ID for Boiler System\nSite Layout Drawing');

  // Section 3: Resources
  const [manpower, setManpower] = useState<ManpowerRow[]>([
    { designation: 'Project Manager', quantity: '1', responsibilities: 'Overall project management' },
    { designation: 'Site Supervisor', quantity: '1', responsibilities: 'Direct work supervision' },
    { designation: 'HSE Officer', quantity: '1', responsibilities: 'Safety compliance and monitoring' },
    { designation: 'QA/QC Inspector', quantity: '1', responsibilities: 'Quality inspections and NDT' },
    { designation: 'Boilermaker/Welder', quantity: '3', responsibilities: 'Tube removal, fitting, welding' },
    { designation: 'Fitter', quantity: '2', responsibilities: 'Tube alignment and fitting' },
    { designation: 'Rigger', quantity: '1', responsibilities: 'Material handling and lifting' },
    { designation: 'General Workers', quantity: '3', responsibilities: 'Support activities' },
  ]);
  const [majorEquipment, setMajorEquipment] = useState('GTAW/TIG Welding Machines (x2)\nSMAW Welding Machines (x2)\nOrbital Welding Machine (if required)\nPlasma Cutting Machine\nOxy-Acetylene Cutting Set\nPre-heating Equipment\nPost-Weld Heat Treatment Equipment');
  const [handTools, setHandTools] = useState('Tube End Beveling Machine\nTube Expander with Drive\nTube Pulling Equipment\nInternal Tube Cutter\nTube Cleaning Brushes\nGrinding Machines (4.5" & 7")');
  const [safetyEquipment, setSafetyEquipment] = useState('Gas Detectors\nFire Extinguishers\nFirst Aid Kit\nSafety Harnesses\nRespiratory Protection');
  const [materials, setMaterials] = useState<MaterialRow[]>([
    { material: 'Boiler Tubes', specification: '[SA-210 A1 / SA-213 T11]', quantity: '[X] pieces' },
    { material: 'Welding Filler Wire (GTAW)', specification: 'ER70S-2 / ER80S-B2', quantity: '[X] kg' },
    { material: 'Welding Electrodes (SMAW)', specification: 'E7018 / E8018-B2', quantity: '[X] kg' },
    { material: 'Purge Gas (Argon)', specification: '99.99% Pure Argon', quantity: '[X] cylinders' },
    { material: 'Pre-heat / PWHT Consumables', specification: 'Ceramic heating pads', quantity: 'As required' },
  ]);

  // Section 4: Methodology
  const [methodPreWork, setMethodPreWork] = useState<StepItem[]>([
    { title: 'Work Permit Application', description: 'Submit all required work permits (Hot Work, Confined Space, Work at Height, LOTO) to client operations at least 48 hours before planned start.' },
    { title: 'Toolbox Talk', description: 'Conduct comprehensive pre-job briefing covering method statement, risk assessment, emergency procedures, and individual responsibilities. Document attendance.' },
    { title: 'Material Verification', description: 'Inspect all replacement tubes against material certificates. Verify dimensions, material grade, and surface condition. Quarantine non-conforming materials.' },
    { title: 'Equipment Pre-Check', description: 'Test all welding machines, cutting equipment, and inspection tools. Verify calibration certificates are current.' },
    { title: 'Site Setup', description: 'Establish work area boundaries with barricading. Set up tool storage, consumable storage, and waste collection points.' },
    { title: 'Scaffolding/Access', description: 'Erect approved scaffolding for access to all work areas. Obtain scaffold inspection tag before use.' },
  ]);
  const [methodIsolation, setMethodIsolation] = useState<StepItem[]>([
    { title: 'Boiler Shutdown', description: 'Coordinate with client operations for controlled boiler shutdown following OEM procedures. Ensure proper cooldown rate to prevent thermal shock.' },
    { title: 'Cooling Period', description: 'Allow boiler to cool naturally to ambient temperature (minimum [X] hours). Monitor temperature at multiple points.' },
    { title: 'Isolation — Steam Side', description: 'Close and secure all steam outlet valves. Install blanks/spectacle blinds as per isolation plan. Apply LOTO locks and tags.' },
    { title: 'Isolation — Water Side', description: 'Close feedwater inlet valves. Drain boiler completely. Close and lock blowdown valves. Verify no pressure in system.' },
    { title: 'Isolation — Fuel Side', description: 'Shut off fuel supply at main header. Disconnect and blank fuel lines. Isolate ignition systems.' },
    { title: 'Electrical Isolation', description: 'Isolate all electrical supplies to boiler equipment (feed pumps, fans, controls). Apply LOTO to all disconnects.' },
    { title: 'Verification of Isolation', description: 'Verify zero energy state. Attempt to start equipment locally. Check for stored energy in accumulators, capacitors, springs.' },
  ]);
  const [methodRemoval, setMethodRemoval] = useState<StepItem[]>([
    { title: 'Confined Space Entry', description: 'Complete confined space entry permit. Conduct atmospheric testing (O2: 19.5-23.5%, LEL <10%, CO <25ppm). Position standby person at manway with communication and retrieval equipment.' },
    { title: 'Initial Inspection', description: 'Photograph existing condition for records. Mark tubes to be replaced with identification numbers. Measure and record existing tube dimensions.' },
    { title: 'Cutting Sequence Planning', description: 'Plan tube removal sequence to maintain structural stability and allow access. Start from accessible areas moving to confined areas.' },
    { title: 'Tube End Preparation for Removal', description: 'Cut tube at drum/tube sheet end using internal tube cutter or saw, leaving [X]mm stub. Avoid damaging tube holes/ligaments.' },
    { title: 'Tube Extraction', description: 'Remove tube sections using tube pulling equipment. For long sections, cut into manageable lengths inside furnace. Use chain blocks/hoists for heavy sections.' },
    { title: 'Tube Stub Removal', description: 'Carefully collapse tube stubs without damaging tube seats. Remove from tube holes using approved method (pneumatic hammer or hydraulic puller as per tube sheet material).' },
    { title: 'Waste Management', description: 'Segregate removed tubes by material type. Move to designated scrap area. Record quantities removed.' },
  ]);
  const [methodInstallation, setMethodInstallation] = useState<StepItem[]>([
    { title: 'Tube Hole Cleaning', description: 'Thoroughly clean tube holes to remove all debris, scale, and old seal weld material. Use appropriate wire brushes and cleaning tools.' },
    { title: 'Tube Hole Inspection', description: 'Inspect tube holes for damage, cracking, or corrosion. Perform dimensional check of hole diameter and ligament width. Record measurements.' },
    { title: 'Surface Preparation', description: 'Prepare tube hole surfaces to bright metal. Remove any burrs or sharp edges. Verify surface finish meets specification.' },
    { title: 'NDT on Tube Sheet', description: 'Perform dye penetrant test (DPT) on tube sheet ligament areas to detect any cracking. Report and address any defects.' },
    { title: 'Dimensional Verification', description: 'Verify tube hole dimensions against new tube OD. Calculate required expansion percentage. Document measurements for each hole.' },
    { title: 'Tube Verification', description: 'Verify each new tube against drawing/specification. Check OD, wall thickness, length, and material grade. Ensure material certificates are available.' },
    { title: 'Tube Cutting', description: 'Cut tubes to required length using mechanical tube cutter (not abrasive wheel). Ensure square cut ends.' },
    { title: 'Tube End Preparation', description: 'Prepare tube ends as per WPS — bevel angle, root face, root gap. Clean end preparation area thoroughly.' },
    { title: 'Tube Insertion', description: 'Insert tubes through tube holes. Ensure proper projection at both ends as per drawing. Use temporary alignment clamps if needed.' },
    { title: 'Tack Welding', description: 'Apply tack welds at specified locations around tube circumference using qualified WPS. Check for correct alignment.' },
    { title: 'Final Alignment Check', description: 'Verify tube alignment, projection, and clearances. Check for any interference with adjacent tubes or components.' },
  ]);
  const [methodTesting, setMethodTesting] = useState<StepItem[]>([
    { title: 'Pre-Weld Verification', description: 'Verify welder qualification is current for the WPS being used. Check welding consumables are correct and properly stored.' },
    { title: 'Pre-Heating (if required)', description: 'Apply pre-heat as per WPS. Use calibrated temperature measurement. Ensure uniform heating.' },
    { title: 'Purge Setup (for TIG)', description: 'Establish internal purge with argon gas when specified. Maintain purge until weld is complete. Verify purge effectiveness.' },
    { title: 'Root Pass Welding', description: 'Complete root pass using GTAW process. Ensure full penetration. Visually inspect root pass before proceeding.' },
    { title: 'Fill and Cap Passes', description: 'Complete fill and cap passes as per WPS. Maintain interpass temperature within specified range. Clean each pass thoroughly.' },
    { title: 'Post-Weld Heat Treatment (if required)', description: 'Perform PWHT as per WPS if specified. Controlled heating and cooling rates. Record time-temperature chart.' },
    { title: 'Visual Inspection', description: 'Perform 100% visual inspection of all completed welds. Check for surface defects, undercut, porosity, and proper reinforcement.' },
  ]);
  const [methodInstallation2, setMethodInstallation2] = useState<StepItem[]>([
    { title: 'Expansion (if specified)', description: 'Perform tube expansion using controlled torque expander. Expand to specified percentage. Verify expansion with internal micrometer.' },
    { title: 'Seal Welding', description: 'Apply seal weld at tube-to-tube sheet joints if specified. Use approved WPS for seal welding.' },
    { title: 'Final Cleaning', description: 'Remove all debris, tools, and consumables from boiler interior. Clean tube surfaces. Remove all temporary installations.' },
    { title: 'Boiler Closure', description: 'Inspect interior before closure. Close and secure all manways with new gaskets. Torque bolts to specification.' },
  ]);
  const [methodTesting2, setMethodTesting2] = useState<StepItem[]>([
    { title: 'Pre-Test Inspection', description: 'Verify all NDT is complete and accepted. Ensure all test equipment is calibrated. Brief test personnel.' },
    { title: 'Test Preparation', description: 'Install calibrated pressure gauges (minimum 2). Install test pump and connections. Vent all high points. Blank all openings not under test.' },
    { title: 'Filling', description: 'Fill boiler with clean treated water. Ensure all air is vented. Monitor for leaks during filling.' },
    { title: 'Pressurization', description: 'Raise pressure gradually to test pressure (1.5x Design Pressure). Hold for minimum 30 minutes.' },
    { title: 'Inspection', description: 'Inspect all new tube joints for leaks. Check for pressure drop. Record pressure and temperature readings.' },
    { title: 'Acceptance', description: 'No visible leaks. No pressure drop (after temperature compensation). No permanent deformation.' },
    { title: 'Test Completion', description: 'Depressurize slowly. Drain boiler. Dry interior if required. Complete test report.' },
  ]);
  const [methodTesting3, setMethodTesting3] = useState<StepItem[]>([
    { title: 'Pre-Startup Checks', description: 'Verify all tools and temporary items removed. Check manway gaskets properly installed. Confirm all valves in correct position.' },
    { title: 'Boiler Fill', description: 'Support operations in filling boiler with treated water to normal level. Verify no leaks at manways and connections.' },
    { title: 'Light-off Support', description: 'Standby during initial firing. Monitor for any abnormal conditions. Check for steam leaks.' },
    { title: 'Initial Operation', description: 'Observe operation through first pressure cycle. Check all replaced tube joints at operating temperature and pressure.' },
    { title: 'Documentation', description: 'Complete all commissioning documentation. Obtain operations acceptance signature.' },
  ]);

  // Section 5: Safety
  const [hazards, setHazards] = useState<HazardRow[]>([
    { activity: 'Confined Space Entry', hazard: 'Oxygen deficiency, toxic gases, engulfment', risk: 'High', controls: 'Continuous gas monitoring, forced ventilation, standby person, rescue plan, SCBA on standby' },
    { activity: 'Hot Work (Welding/Cutting)', hazard: 'Fire, explosion, burns, fumes', risk: 'High', controls: 'Fire watch, fire extinguishers, hot work permit, PPE, ventilation, removal of combustibles' },
    { activity: 'Lifting Operations', hazard: 'Dropped load, equipment failure', risk: 'High', controls: 'Certified lifting equipment, rigger, pre-lift checks, exclusion zone, lift plan' },
    { activity: 'Working at Height', hazard: 'Fall from height', risk: 'Medium', controls: 'Scaffolding with guardrails, harness with lanyard, work platform inspection' },
    { activity: 'Grinding Operations', hazard: 'Flying particles, hand injury', risk: 'Medium', controls: 'Face shield, grinding screens, proper guards on tools' },
    { activity: 'Use of Chemicals', hazard: 'Chemical exposure (solvents, DPT chemicals)', risk: 'Low', controls: 'MSDS review, chemical gloves, ventilation, proper storage' },
    { activity: 'Electrical Tools', hazard: 'Electric shock', risk: 'Medium', controls: 'GFCI/RCD protection, pre-use inspection, proper earthing' },
  ]);
  const [mandatoryPPE, setMandatoryPPE] = useState('Safety Helmet with Chin Strap\nSafety Boots with Steel Toe\nSafety Glasses (ANSI Z87.1)\nHigh Visibility Coverall\nCut-Resistant Gloves');
  const [taskPPE, setTaskPPE] = useState('Auto-Darkening Welding Helmet\nWelding Gauntlets & Leather Apron\nPowered Air Purifying Respirator (PAPR)\nFull Body Harness (for height >1.8m)\nChemical Resistant Gloves\nHearing Protection (ear plugs/ear muffs)');
  const [envControls, setEnvControls] = useState('Waste segregation: Metal scrap, hazardous waste, general waste\nContainment of welding fumes (LEV or general ventilation)\nSpill kits available for chemical/oil spills\nNoise monitoring at work areas\nProper disposal of used consumables (electrodes, grinding discs)\nMinimise disturbance to plant operations\nDust suppression during grinding operations');

  // Section 6: Quality
  const [qualityActivities, setQualityActivities] = useState([
    { activity: 'Material Receipt', type: 'Visual, Dimensional, Mill Cert Review', criteria: 'ASME SA-210/SA-213, Purchase Order', doc: 'Material Receipt Inspection Report' },
    { activity: 'Tube Hole Preparation', type: 'Visual, Dimensional, DPT', criteria: 'Drawing tolerances, No linear indications', doc: 'Tube Hole Inspection Report, DPT Report' },
    { activity: 'Tube Fit-up', type: 'Visual, Dimensional', criteria: 'WPS requirements, ±1.5mm projection', doc: 'Fit-up Inspection Report' },
    { activity: 'Welding — Root Pass', type: 'Visual (100%)', criteria: 'Full penetration, no defects', doc: 'Weld Visual Inspection Report' },
    { activity: 'Welding — Final', type: 'Visual (100%), DPT (100%)', criteria: 'ASME Section I / B31.1', doc: 'Weld Inspection Report, DPT Report' },
    { activity: 'Additional NDT', type: 'RT/UT (as specified, typically 10%)', criteria: 'ASME Section I / B31.1', doc: 'RT/UT Reports' },
    { activity: 'Tube Expansion', type: 'Dimensional', criteria: 'Specified expansion %', doc: 'Tube Expansion Record' },
    { activity: 'Hydrostatic Test', type: 'Pressure test', criteria: '1.5x Design Pressure, No leaks', doc: 'Hydrostatic Test Certificate' },
    { activity: 'Final Inspection', type: 'Visual walkdown', criteria: 'Punch list cleared', doc: 'Final Inspection Release' },
  ]);
  const [holdPoints, setHoldPoints] = useState('Hold Point 1 (H): Material Receipt — Client to witness material verification before use.\nHold Point 2 (H): After Tube Hole Preparation — Client to inspect before tube insertion.\nHold Point 3 (H): After Fit-up — Client to inspect before welding.\nHold Point 4 (H): After Final Welding & NDT — Client to review NDT reports before hydrotest.\nHold Point 5 (H): Hydrostatic Test — Client to witness hydrostatic test.\nWitness Point 1 (W): Pre-heat application (notification required).\nWitness Point 2 (W): Welding in progress (open for surveillance).');

  // Section 7: Testing & Commissioning
  const [testingPreTest, setTestingPreTest] = useState('Verify all NDT is complete and accepted. Ensure all test equipment is calibrated. Brief test personnel.');
  const [testingPrep, setTestingPrep] = useState('Install calibrated pressure gauges (minimum 2). Install test pump and connections. Vent all high points. Blank all openings not under test.');
  const [testingFilling, setTestingFilling] = useState('Fill boiler with clean treated water. Ensure all air is vented. Monitor for leaks during filling.');
  const [testingPressurization, setTestingPressurization] = useState('Raise pressure gradually to test pressure (1.5x Design Pressure). Hold for minimum 30 minutes.');
  const [testingInspection, setTestingInspection] = useState('Inspect all new tube joints for leaks. Check for pressure drop. Record pressure and temperature readings.');
  const [testingAcceptance, setTestingAcceptance] = useState('No visible leaks. No pressure drop (after temperature compensation). No permanent deformation.');
  const [testingCompletion, setTestingCompletion] = useState('Depressurize slowly. Drain boiler. Dry interior if required. Complete test report.');
  const [testingRecom, setTestingRecom] = useState('Pre-Startup Checks — Verify all tools and temporary items removed. Check manway gaskets properly installed. Confirm all valves in correct position.\nBoiler Fill — Support operations in filling boiler with treated water to normal level. Verify no leaks at manways and connections.\nLight-off Support — Standby during initial firing. Monitor for any abnormal conditions. Check for steam leaks.\nInitial Operation — Observe operation through first pressure cycle. Check all replaced tube joints at operating temperature and pressure.\nDocumentation — Complete all commissioning documentation. Obtain operations acceptance signature.');

  // Section 8: Emergency
  const [emergencyContacts, setEmergencyContacts] = useState([
    { contact: 'Site Emergency', name: 'Control Room', phone: '[Emergency Number]' },
    { contact: 'Ambulance / Medical', name: 'Emergency Medical Services', phone: '999 / [Local EMS]' },
    { contact: 'Fire Department', name: 'Fire & Rescue', phone: '999 / [Local Fire]' },
    { contact: 'Nearest Hospital', name: '[Hospital Name & Address]', phone: '[Hospital Contact]' },
    { contact: 'Site Safety Officer', name: '[Name]', phone: '[Mobile Number]' },
    { contact: 'Project Manager', name: '[Name]', phone: '[Mobile Number]' },
    { contact: 'Client Representative', name: '[Name]', phone: '[Mobile Number]' },
  ]);
  const [fireProcedures, setFireProcedures] = useState('Stop all hot work immediately\nActivate nearest fire alarm\nFight fire if trained and safe to do so\nEvacuate to assembly point\nAccount for all personnel\nDo not re-enter until cleared');
  const [injuryProcedures, setInjuryProcedures] = useState('Stop work and ensure scene safety\nAdminister first aid if trained\nCall emergency medical services\nProvide clear location details\nPreserve incident scene\nReport to supervisor immediately');
  const [confinedSpaceRescue, setConfinedSpaceRescue] = useState('Raise alarm immediately\nCall confined space rescue team\nDO NOT ENTER without proper equipment\nMaintain communication with person inside\nInitiate ventilation and retrieval if safe\nFollow site rescue plan');

  // Section 9: Approval
  const [preparedName, setPreparedName] = useState('');
  const [preparedDesignation, setPreparedDesignation] = useState('');
  const [reviewedName, setReviewedName] = useState('');
  const [reviewedDesignation, setReviewedDesignation] = useState('');
  const [approvedName, setApprovedName] = useState('');
  const [approvedDesignation, setApprovedDesignation] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientDesignation, setClientDesignation] = useState('');

  useEffect(() => {
    clientOperations.getAll().then(setClients);
    loadRecord();
  }, [workOrderId]);

  const loadRecord = async () => {
    const form = await methodStatementOperations.getByWorkOrderId(workOrderId);
    if (!form) return;
    setExistingId(form.id);
    setDocNo(form.docNo || 'MS-STER-2024-001');
    setRevision(form.revision || '01');
    setDate(form.date || new Date().toISOString().split('T')[0]);
    setProject(form.project || 'Palm Oil Mill Maintenance');
    setLocation(form.location || '');
    setEquipmentName(form.equipmentName || '');
    setPreparedBy(form.preparedBy || '');
    setApprovedBy(form.approvedBy || '');
    // Scope
    setScopeTitle(form.scopeTitle || 'Steriliser Liner Plate Replacement');
    setScopePurpose(form.scopePurpose || '');
    setScopeIncluded(form.scopeIncluded || '');
    setScopeExcluded(form.scopeExcluded || '');
    setScopeLocation(form.scopeLocation || '');
    // References
    setRefStandards(form.refStandards || '');
    setRefProjectDocs(form.refProjectDocs || '');
    setRefDrawings(form.refDrawings || '');
    // Resources
    if (form.manpower) { try { setManpower(JSON.parse(form.manpower)); } catch {} }
    setMajorEquipment(form.majorEquipment || '');
    setHandTools(form.handTools || '');
    setSafetyEquipment(form.safetyEquipment || '');
    if (form.materials) { try { setMaterials(JSON.parse(form.materials)); } catch {} }
    // Methodology
    if (form.methodPreWork) { try { setMethodPreWork(JSON.parse(form.methodPreWork)); } catch {} }
    if (form.methodIsolation) { try { setMethodIsolation(JSON.parse(form.methodIsolation)); } catch {} }
    if (form.methodRemoval) { try { setMethodRemoval(JSON.parse(form.methodRemoval)); } catch {} }
    if (form.methodInstallation) { try { setMethodInstallation(JSON.parse(form.methodInstallation)); } catch {} }
    if (form.methodTesting) { try { setMethodTesting(JSON.parse(form.methodTesting)); } catch {} }
    if (form.methodInstallation2) { try { setMethodInstallation2(JSON.parse(form.methodInstallation2)); } catch {} }
    if (form.methodTesting2) { try { setMethodTesting2(JSON.parse(form.methodTesting2)); } catch {} }
    if (form.methodTesting3) { try { setMethodTesting3(JSON.parse(form.methodTesting3)); } catch {} }
    // Safety
    if (form.hazards) { try { setHazards(JSON.parse(form.hazards)); } catch {} }
    setMandatoryPPE(form.mandatoryPPE || '');
    setTaskPPE(form.taskPPE || '');
    setEnvControls(form.envControls || '');
    // Quality
    if (form.qualityActivities) { try { setQualityActivities(JSON.parse(form.qualityActivities)); } catch {} }
    setHoldPoints(form.holdPoints || '');
    // Testing
    setTestingPreTest(form.testingPreTest || '');
    setTestingPrep(form.testingPrep || '');
    setTestingFilling(form.testingFilling || '');
    setTestingPressurization(form.testingPressurization || '');
    setTestingInspection(form.testingInspection || '');
    setTestingAcceptance(form.testingAcceptance || '');
    setTestingCompletion(form.testingCompletion || '');
    setTestingRecom(form.testingRecom || '');
    // Emergency
    if (form.emergencyContacts) { try { setEmergencyContacts(JSON.parse(form.emergencyContacts)); } catch {} }
    setFireProcedures(form.fireProcedures || '');
    setInjuryProcedures(form.injuryProcedures || '');
    setConfinedSpaceRescue(form.confinedSpaceRescue || '');
    // Approval
    setPreparedName(form.preparedName || '');
    setPreparedDesignation(form.preparedDesignation || '');
    setReviewedName(form.reviewedName || '');
    setReviewedDesignation(form.reviewedDesignation || '');
    setApprovedName(form.approvedName || '');
    setApprovedDesignation(form.approvedDesignation || '');
    setClientName(form.clientName || '');
    setClientDesignation(form.clientDesignation || '');
  };

  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientEquipment, setClientEquipment] = useState<Equipment[]>([]);

  const handleClientChange = (clientId: string) => {
    setSelectedClientId(clientId);
    if (clientId) {
      equipmentOperations.getByClientId(clientId).then(setClientEquipment);
    } else {
      setClientEquipment([]);
    }
  };

  const handleSave = async () => {
    const formData = {
      workOrderId, docNo, revision, date, project, location, equipmentName, preparedBy, approvedBy,
      scopeTitle, scopePurpose, scopeIncluded, scopeExcluded, scopeLocation,
      refStandards, refProjectDocs, refDrawings,
      manpower: JSON.stringify(manpower),
      majorEquipment, handTools, safetyEquipment,
      materials: JSON.stringify(materials),
      methodPreWork: JSON.stringify(methodPreWork),
      methodIsolation: JSON.stringify(methodIsolation),
      methodRemoval: JSON.stringify(methodRemoval),
      methodInstallation: JSON.stringify(methodInstallation),
      methodTesting: JSON.stringify(methodTesting),
      methodInstallation2: JSON.stringify(methodInstallation2),
      methodTesting2: JSON.stringify(methodTesting2),
      methodTesting3: JSON.stringify(methodTesting3),
      hazards: JSON.stringify(hazards),
      mandatoryPPE, taskPPE, envControls,
      qualityActivities: JSON.stringify(qualityActivities),
      holdPoints,
      testingPreTest, testingPrep, testingFilling, testingPressurization, testingInspection, testingAcceptance, testingCompletion, testingRecom,
      emergencyContacts: JSON.stringify(emergencyContacts),
      fireProcedures, injuryProcedures, confinedSpaceRescue,
      preparedName, preparedDesignation, reviewedName, reviewedDesignation,
      approvedName, approvedDesignation, clientName, clientDesignation,
    };
    if (existingId) {
      await methodStatementOperations.update(existingId, formData);
    } else {
      await methodStatementOperations.create(formData as any);
    }
    navigation.goBack();
  };

  const handlePrint = () => {
    printMethodStatement({
      docNo, revision, date, project, location, equipmentName, preparedBy, approvedBy,
      scopeTitle, scopePurpose, scopeIncluded, scopeExcluded, scopeLocation,
      refStandards, refProjectDocs, refDrawings,
      manpower, majorEquipment, handTools, safetyEquipment, materials,
      methodPreWork, methodIsolation, methodRemoval, methodInstallation, methodTesting,
      methodInstallation2, methodTesting2, methodTesting3,
      hazards, mandatoryPPE, taskPPE, envControls,
      qualityActivities, holdPoints,
      testingPreTest, testingPrep, testingFilling, testingPressurization, testingInspection, testingAcceptance, testingCompletion, testingRecom,
      emergencyContacts, fireProcedures, injuryProcedures, confinedSpaceRescue,
      preparedName, preparedDesignation, reviewedName, reviewedDesignation,
      approvedName, approvedDesignation, clientName, clientDesignation,
    });
  };

    const renderSectionHeader = (title: string, subtitle?: string) => {
    // Safety check
    if (!title) {
      console.warn('renderSectionHeader called with no title');
      return null;
    }
    
    return (
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubline}>{subtitle}</Text> : null}
      </View>
    );
  };

  const renderInput = (label: string, value: string, onChange: (v: string) => void, opts?: { multiline?: boolean; numberOfLines?: number }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, opts?.multiline && styles.textArea]}
        value={value}
        onChangeText={onChange}
        multiline={opts?.multiline}
        numberOfLines={opts?.numberOfLines}
        placeholderTextColor={Colors.textLight}
      />
    </View>
  );

  const renderCoverPage = () => (
    <View>
      <View style={styles.coverPage}>
        <Text style={styles.coverLabel}>METHOD STATEMENT</Text>
        <Text style={styles.coverTitle}>{scopeTitle || 'Method Statement'}</Text>
        <View style={styles.coverDivider} />
      </View>
      {renderInput('Title', scopeTitle, setScopeTitle)}
      {renderInput('Project', project, setProject)}
      {renderInput('Location', location, setLocation)}
      {renderInput('Equipment Name', equipmentName, setEquipmentName)}
      {renderInput('Document No', docNo, setDocNo)}
      {renderInput('Revision', revision, setRevision)}
      {renderInput('Date', date, setDate)}
      {renderInput('Prepared By', preparedBy, setPreparedBy)}
      {renderInput('Approved By', approvedBy, setApprovedBy)}
    </View>
  );

  const renderContents = () => (
    <View>
      {renderSectionHeader('Table of Contents', '')}
      {SECTIONS.slice(2).map((s, i) => (
        <TouchableOpacity key={s} style={styles.tocItem} onPress={() => setActiveSection(s)}>
          <View style={styles.tocNum}><Text style={styles.tocNumText}>{i + 1}</Text></View>
          <Text style={styles.tocText}>{s}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
    console.log('Rendering Contents section');
    
  const renderScope = () => (
    <View>
      {renderSectionHeader('1. Scope and Purpose', '')}
      {renderInput('Purpose', scopePurpose, setScopePurpose, { multiline: true, numberOfLines: 4 })}
      {renderInput('Included Activities', scopeIncluded, setScopeIncluded, { multiline: true, numberOfLines: 8 })}
      {renderInput('Excluded Activities', scopeExcluded, setScopeExcluded, { multiline: true, numberOfLines: 4 })}
      {renderInput('Work Location', scopeLocation, setScopeLocation, { multiline: true, numberOfLines: 3 })}
    </View>
  );

  const renderReferences = () => (
    <View>
      {renderSectionHeader('2. References and Applicable Documents', '')}
      {renderInput('Industry Standards', refStandards, setRefStandards, { multiline: true, numberOfLines: 5 })}
      {renderInput('Project Documents', refProjectDocs, setRefProjectDocs, { multiline: true, numberOfLines: 5 })}
      {renderInput('Drawings', refDrawings, setRefDrawings, { multiline: true, numberOfLines: 4 })}
    </View>
  );

  const renderResources = () => (
    <View>
      {renderSectionHeader('3. Resources and Equipment', '')}

      <Text style={styles.subsectionTitle}>3.1 Manpower Requirements</Text>
      <View style={styles.card}>
        <View style={styles.tableHeader}>
          <Text style={[styles.th, { flex: 2 }]}>Designation</Text>
          <Text style={[styles.th, { width: 60 }]}>Qty</Text>
          <Text style={[styles.th, { flex: 3 }]}>Responsibilities</Text>
          <View style={{ width: 30 }} />
        </View>
        {manpower.map((row, i) => (
          <View key={i} style={styles.tableRow}>
            <TextInput style={[styles.cell, { flex: 2 }]} value={row.designation} onChangeText={v => { const m = [...manpower]; m[i] = { ...m[i], designation: v }; setManpower(m); }} />
            <TextInput style={[styles.cell, { width: 60 }]} value={row.quantity} onChangeText={v => { const m = [...manpower]; m[i] = { ...m[i], quantity: v }; setManpower(m); }} />
            <TextInput style={[styles.cell, { flex: 3 }]} value={row.responsibilities} onChangeText={v => { const m = [...manpower]; m[i] = { ...m[i], responsibilities: v }; setManpower(m); }} />
            <TouchableOpacity style={styles.delBtn} onPress={() => setManpower(manpower.filter((_, j) => j !== i))}>
              <Ionicons name="close-circle" size={18} color={Colors.error} />
            </TouchableOpacity>
          </View>
        ))}
        <TouchableOpacity style={styles.addBtn} onPress={() => setManpower([...manpower, { designation: '', quantity: '', responsibilities: '' }])}>
          <Ionicons name="add-circle" size={18} color={Colors.primary} />
          <Text style={styles.addBtnText}>Add Row</Text>
        </TouchableOpacity>
      </View>

      {renderInput('Major Equipment', majorEquipment, setMajorEquipment, { multiline: true, numberOfLines: 5 })}
      {renderInput('Hand Tools', handTools, setHandTools, { multiline: true, numberOfLines: 5 })}
      {renderInput('Safety Equipment', safetyEquipment, setSafetyEquipment, { multiline: true, numberOfLines: 5 })}

      <Text style={styles.subsectionTitle}>3.3 Materials</Text>
      <View style={styles.card}>
        <View style={styles.tableHeader}>
          <Text style={[styles.th, { flex: 2 }]}>Material</Text>
          <Text style={[styles.th, { flex: 2 }]}>Specification</Text>
          <Text style={[styles.th, { flex: 1 }]}>Quantity</Text>
          <View style={{ width: 30 }} />
        </View>
        {materials.map((row, i) => (
          <View key={i} style={styles.tableRow}>
            <TextInput style={[styles.cell, { flex: 2 }]} value={row.material} onChangeText={v => { const m = [...materials]; m[i] = { ...m[i], material: v }; setMaterials(m); }} />
            <TextInput style={[styles.cell, { flex: 2 }]} value={row.specification} onChangeText={v => { const m = [...materials]; m[i] = { ...m[i], specification: v }; setMaterials(m); }} />
            <TextInput style={[styles.cell, { flex: 1 }]} value={row.quantity} onChangeText={v => { const m = [...materials]; m[i] = { ...m[i], quantity: v }; setMaterials(m); }} />
            <TouchableOpacity style={styles.delBtn} onPress={() => setMaterials(materials.filter((_, j) => j !== i))}>
              <Ionicons name="close-circle" size={18} color={Colors.error} />
            </TouchableOpacity>
          </View>
        ))}
        <TouchableOpacity style={styles.addBtn} onPress={() => setMaterials([...materials, { material: '', specification: '', quantity: '' }])}>
          <Ionicons name="add-circle" size={18} color={Colors.primary} />
          <Text style={styles.addBtnText}>Add Row</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSteps = (title: string, steps: StepItem[], setSteps: (v: StepItem[]) => void) => (
    <View>
      <Text style={styles.subsectionTitle}>{title}</Text>
      {steps.map((step, i) => (
        <View key={i} style={styles.stepItem}>
          <View style={styles.stepNum}><Text style={styles.stepNumText}>{i + 1}</Text></View>
          <View style={styles.stepContent}>
            <TextInput style={styles.stepTitle} value={step.title} onChangeText={v => { const s = [...steps]; s[i] = { ...s[i], title: v }; setSteps(s); }} />
            <TextInput style={styles.stepDesc} value={step.description} onChangeText={v => { const s = [...steps]; s[i] = { ...s[i], description: v }; setSteps(s); }} multiline />
            <TouchableOpacity onPress={() => setSteps(steps.filter((_, j) => j !== i))}>
              <Text style={styles.removeText}>Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
      <TouchableOpacity style={styles.addBtn} onPress={() => setSteps([...steps, { title: '', description: '' }])}>
        <Ionicons name="add-circle" size={18} color={Colors.primary} />
        <Text style={styles.addBtnText}>Add Step</Text>
      </TouchableOpacity>
    </View>
  );

  const renderMethodology = () => (
    <View>
      {renderSectionHeader('4. Methodology and Work Sequence', '')}
      {renderSteps('4.1 Pre-Work Preparation', methodPreWork, setMethodPreWork)}
      {renderSteps('4.2 Isolation and Lockout', methodIsolation, setMethodIsolation)}
      {renderSteps('4.3 Removal of Existing Liner Plates', methodRemoval, setMethodRemoval)}
      {renderSteps('4.4 Installation of New Liner Plates', methodInstallation, setMethodInstallation)}
      {renderSteps('4.5 Testing and Commissioning', methodTesting, setMethodTesting)}
    </View>
  );

  const renderSafety = () => (
    <View>
      {renderSectionHeader('5. Health, Safety and Environment', '')}

      <Text style={styles.subsectionTitle}>5.1 Hazard Identification and Risk Assessment</Text>
      <View style={styles.card}>
        <View style={styles.tableHeader}>
          <Text style={[styles.th, { flex: 1.5 }]}>Activity</Text>
          <Text style={[styles.th, { flex: 1.5 }]}>Hazard</Text>
          <Text style={[styles.th, { width: 70 }]}>Risk</Text>
          <Text style={[styles.th, { flex: 2 }]}>Control Measures</Text>
          <View style={{ width: 30 }} />
        </View>
        {hazards.map((row, i) => (
          <View key={i} style={styles.tableRow}>
            <TextInput style={[styles.cell, { flex: 1.5 }]} value={row.activity} onChangeText={v => { const h = [...hazards]; h[i] = { ...h[i], activity: v }; setHazards(h); }} />
            <TextInput style={[styles.cell, { flex: 1.5 }]} value={row.hazard} onChangeText={v => { const h = [...hazards]; h[i] = { ...h[i], hazard: v }; setHazards(h); }} />
            <TouchableOpacity style={[styles.cell, { width: 70 }]} onPress={() => {
              const risks: ('High' | 'Medium' | 'Low')[] = ['High', 'Medium', 'Low'];
              const next = risks[(risks.indexOf(row.risk) + 1) % 3];
              const h = [...hazards]; h[i] = { ...h[i], risk: next }; setHazards(h);
            }}>
              <Text style={[styles.riskBadge, row.risk === 'High' ? styles.riskHigh : row.risk === 'Medium' ? styles.riskMedium : styles.riskLow]}>{row.risk}</Text>
            </TouchableOpacity>
            <TextInput style={[styles.cell, { flex: 2 }]} value={row.controls} onChangeText={v => { const h = [...hazards]; h[i] = { ...h[i], controls: v }; setHazards(h); }} />
            <TouchableOpacity style={styles.delBtn} onPress={() => setHazards(hazards.filter((_, j) => j !== i))}>
              <Ionicons name="close-circle" size={18} color={Colors.error} />
            </TouchableOpacity>
          </View>
        ))}
        <TouchableOpacity style={styles.addBtn} onPress={() => setHazards([...hazards, { activity: '', hazard: '', risk: 'Medium', controls: '' }])}>
          <Ionicons name="add-circle" size={18} color={Colors.primary} />
          <Text style={styles.addBtnText}>Add Row</Text>
        </TouchableOpacity>
      </View>

      {renderInput('Mandatory PPE', mandatoryPPE, setMandatoryPPE, { multiline: true, numberOfLines: 5 })}
      {renderInput('Task-Specific PPE', taskPPE, setTaskPPE, { multiline: true, numberOfLines: 5 })}
      {renderInput('Environmental Controls', envControls, setEnvControls, { multiline: true, numberOfLines: 6 })}
    </View>
  );

  const renderQuality = () => (
    <View>
      {renderSectionHeader('6. Quality Control and Inspection', '')}

      <Text style={styles.subsectionTitle}>6.1 Inspection and Test Plan</Text>
      <View style={styles.card}>
        <View style={styles.tableHeader}>
          <Text style={[styles.th, { flex: 1.5 }]}>Activity</Text>
          <Text style={[styles.th, { flex: 1.5 }]}>Inspection Type</Text>
          <Text style={[styles.th, { flex: 2 }]}>Acceptance Criteria</Text>
          <Text style={[styles.th, { flex: 2 }]}>Documentation</Text>
        </View>
        {qualityActivities.map((row, i) => (
          <View key={i} style={styles.tableRow}>
            <TextInput style={[styles.cell, { flex: 1.5 }]} value={row.activity} onChangeText={v => { const q = [...qualityActivities]; q[i] = { ...q[i], activity: v }; setQualityActivities(q); }} />
            <TextInput style={[styles.cell, { flex: 1.5 }]} value={row.type} onChangeText={v => { const q = [...qualityActivities]; q[i] = { ...q[i], type: v }; setQualityActivities(q); }} />
            <TextInput style={[styles.cell, { flex: 2 }]} value={row.criteria} onChangeText={v => { const q = [...qualityActivities]; q[i] = { ...q[i], criteria: v }; setQualityActivities(q); }} />
            <TextInput style={[styles.cell, { flex: 2 }]} value={row.doc} onChangeText={v => { const q = [...qualityActivities]; q[i] = { ...q[i], doc: v }; setQualityActivities(q); }} />
          </View>
        ))}
      </View>

      {renderInput('Hold Points', holdPoints, setHoldPoints, { multiline: true, numberOfLines: 4 })}
    </View>
  );

  const renderTesting = () => (
    <View>
      {renderSectionHeader('7. Testing and Commissioning', '')}

      <Text style={styles.subsectionTitle}>7.1 Hydrostatic Pressure Test</Text>
      {renderSteps('Pre-Test Inspection', [
        { title: 'Pre-Test Inspection', description: testingPreTest },
        { title: 'Test Preparation', description: testingPrep },
        { title: 'Filling', description: testingFilling },
        { title: 'Pressurization', description: testingPressurization },
        { title: 'Inspection', description: testingInspection },
        { title: 'Acceptance', description: testingAcceptance },
        { title: 'Test Completion', description: testingCompletion },
      ], () => {})}

      <Text style={styles.subsectionTitle}>7.2 Recommissioning Support</Text>
      {renderSteps('Pre-Startup Checks', [
        { title: 'Pre-Startup Checks', description: 'Verify all tools and temporary items removed. Check manway gaskets properly installed. Confirm all valves in correct position.' },
        { title: 'Boiler Fill', description: 'Support operations in filling boiler with treated water to normal level. Verify no leaks at manways and connections.' },
        { title: 'Light-off Support', description: 'Standby during initial firing. Monitor for any abnormal conditions. Check for steam leaks.' },
        { title: 'Initial Operation', description: 'Observe operation through first pressure cycle. Check all replaced tube joints at operating temperature and pressure.' },
        { title: 'Documentation', description: 'Complete all commissioning documentation. Obtain operations acceptance signature.' },
      ], () => {})}
    </View>
  );

  const renderEmergency = () => (
    <View>
      {renderSectionHeader('8. Emergency Response Procedures', '')}

      <Text style={styles.subsectionTitle}>8.1 Emergency Contacts</Text>
      <View style={styles.card}>
        <View style={styles.tableHeader}>
          <Text style={[styles.th, { flex: 1.5 }]}>Contact</Text>
          <Text style={[styles.th, { flex: 1.5 }]}>Name</Text>
          <Text style={[styles.th, { flex: 1.5 }]}>Phone Number</Text>
          <View style={{ width: 30 }} />
        </View>
        {emergencyContacts.map((row, i) => (
          <View key={i} style={styles.tableRow}>
            <TextInput style={[styles.cell, { flex: 1.5 }]} value={row.contact} onChangeText={v => { const e = [...emergencyContacts]; e[i] = { ...e[i], contact: v }; setEmergencyContacts(e); }} />
            <TextInput style={[styles.cell, { flex: 1.5 }]} value={row.name} onChangeText={v => { const e = [...emergencyContacts]; e[i] = { ...e[i], name: v }; setEmergencyContacts(e); }} />
            <TextInput style={[styles.cell, { flex: 1.5 }]} value={row.phone} onChangeText={v => { const e = [...emergencyContacts]; e[i] = { ...e[i], phone: v }; setEmergencyContacts(e); }} />
            <TouchableOpacity style={styles.delBtn} onPress={() => setEmergencyContacts(emergencyContacts.filter((_, j) => j !== i))}>
              <Ionicons name="close-circle" size={18} color={Colors.error} />
            </TouchableOpacity>
          </View>
        ))}
        <TouchableOpacity style={styles.addBtn} onPress={() => setEmergencyContacts([...emergencyContacts, { contact: '', name: '', phone: '' }])}>
          <Ionicons name="add-circle" size={18} color={Colors.primary} />
          <Text style={styles.addBtnText}>Add Contact</Text>
        </TouchableOpacity>
      </View>

      {renderInput('Fire Procedures', fireProcedures, setFireProcedures, { multiline: true, numberOfLines: 6 })}
      {renderInput('Injury Procedures', injuryProcedures, setInjuryProcedures, { multiline: true, numberOfLines: 6 })}
      {renderInput('Confined Space Rescue', confinedSpaceRescue, setConfinedSpaceRescue, { multiline: true, numberOfLines: 5 })}
    </View>
  );

  const renderApproval = () => (
    <View>
      {renderSectionHeader('8. Approvals and Sign-off', '')}

      <View style={styles.signGrid}>
        <View style={styles.signCard}>
          <Text style={styles.signTitle}>Prepared by</Text>
          <View style={styles.signLine} />
          {renderInput('Name', preparedName, setPreparedName)}
          {renderInput('Designation', preparedDesignation, setPreparedDesignation)}
        </View>
        <View style={styles.signCard}>
          <Text style={styles.signTitle}>Reviewed by</Text>
          <View style={styles.signLine} />
          {renderInput('Name', reviewedName, setReviewedName)}
          {renderInput('Designation', reviewedDesignation, setReviewedDesignation)}
        </View>
        <View style={styles.signCard}>
          <Text style={styles.signTitle}>Approved by</Text>
          <View style={styles.signLine} />
          {renderInput('Name', approvedName, setApprovedName)}
          {renderInput('Designation', approvedDesignation, setApprovedDesignation)}
        </View>
        <View style={styles.signCard}>
          <Text style={styles.signTitle}>Client Acceptance</Text>
          <View style={styles.signLine} />
          {renderInput('Name', clientName, setClientName)}
          {renderInput('Designation', clientDesignation, setClientDesignation)}
        </View>
      </View>

      <View style={styles.docFooter}>
        <Text style={styles.docFooterText}>— END OF DOCUMENT —</Text>
        <Text style={styles.docFooterSub}>Document No: {docNo} | Revision: {revision}</Text>
      </View>
    </View>
  );

  // Modify renderContent
  const renderContent = () => {
    try {
      switch (activeSection) {
        case 'Cover': return renderCoverPage();
        case 'Contents': return renderContents();
        case 'Scope': return renderScope();
        case 'References': return renderReferences();
        case 'Resources': return renderResources();
        case 'Methodology': return renderMethodology();
        case 'Safety': return renderSafety();
        case 'Quality': return renderQuality();
        case 'Testing': return renderTesting();
        case 'Emergency': return renderEmergency();
        case 'Approval': return renderApproval();
        default: return <Text>Section not found</Text>;
      }
    } catch (err) {
      console.error('Error rendering section:', activeSection, err);
      return (
        <View style={{padding: 20}}>
          <Text style={{color: 'red'}}>Error loading section: {activeSection}</Text>
          <Text>{String(err)}</Text>
          <TouchableOpacity onPress={() => setActiveSection('Cover')}>
            <Text style={{color: 'blue', marginTop: 10}}>Go to Cover Page</Text>
          </TouchableOpacity>
        </View>
      );
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.navBar}>
        {SECTIONS.map(s => (
          <TouchableOpacity key={s} style={[styles.navTab, activeSection === s && styles.navTabActive]} onPress={() => setActiveSection(s)}>
            <Text style={[styles.navTabText, activeSection === s && styles.navTabTextActive]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {renderContent()}
      </ScrollView>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.printButton} onPress={handlePrint}>
          <Ionicons name="print" size={20} color={Colors.white} />
          <Text style={styles.btnText}>Print to PDF</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Ionicons name="save" size={20} color={Colors.white} />
          <Text style={styles.btnText}>Save</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  navBar: { backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border, paddingHorizontal: Spacing.sm },
  navTab: { paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 2.5, borderBottomColor: 'transparent' },
  navTabActive: { borderBottomColor: Colors.primary },
  navTabText: { fontSize: 13, fontWeight: '500', color: Colors.textSecondary },
  navTabTextActive: { color: Colors.primary },
  scroll: { flex: 1 },
  content: { padding: Spacing.md, paddingBottom: 80 },
  sectionHeader: { marginBottom: 20 },
  sectionTitle: { fontSize: 22, fontWeight: '700', color: Colors.text, letterSpacing: -0.3 },
  sectionSubline: { width: 48, height: 3, backgroundColor: Colors.primary, borderRadius: 2, marginTop: 8 },
  subsectionTitle: { fontSize: 15, fontWeight: '600', color: Colors.text, marginTop: 20, marginBottom: 12, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: Colors.border },
  inputGroup: { marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.sm, padding: 10, fontSize: 14, backgroundColor: Colors.surface, color: Colors.text },
  textArea: { height: 100, textAlignVertical: 'top' },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden', marginBottom: 12 },
  tableHeader: { flexDirection: 'row', backgroundColor: Colors.primary, padding: 8 },
  th: { color: Colors.white, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: Colors.border, alignItems: 'center' },
  cell: { flex: 1, padding: 8, fontSize: 12, color: Colors.text, backgroundColor: Colors.surface },
  delBtn: { width: 30, alignItems: 'center', justifyContent: 'center' },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 10, gap: 6 },
  addBtnText: { fontSize: 12, fontWeight: '600', color: Colors.primary },
  // Cover page
  coverPage: { backgroundColor: Colors.primary, borderRadius: BorderRadius.lg, padding: 40, alignItems: 'center', marginBottom: 20 },
  coverLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 3, color: Colors.primaryLight, marginBottom: 16 },
  coverTitle: { fontSize: 28, fontWeight: '800', color: Colors.white, textAlign: 'center', marginBottom: 16, letterSpacing: -1 },
  coverDivider: { width: 64, height: 3, backgroundColor: Colors.primary, borderRadius: 2, marginBottom: 24 },
  coverMeta: { width: '100%', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: BorderRadius.lg, padding: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  coverMetaRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  coverMetaLabel: { fontSize: 13, color: '#94a3b8', fontWeight: '500' },
  coverMetaValue: { fontSize: 13, color: '#e2e8f0', fontWeight: '500' },
  // TOC
  tocItem: { flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 8, backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, gap: 14 },
  tocNum: { width: 28, height: 28, backgroundColor: Colors.primary, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tocNumText: { color: Colors.white, fontSize: 12, fontWeight: '700' },
  tocText: { fontSize: 14, fontWeight: '500', color: Colors.text },
  // Steps
  stepItem: { flexDirection: 'row', marginBottom: 12, backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, padding: 14, gap: 12 },
  stepNum: { width: 32, height: 32, backgroundColor: Colors.primary, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { color: Colors.white, fontSize: 13, fontWeight: '700' },
  stepContent: { flex: 1 },
  stepTitle: { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  stepDesc: { fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },
  removeText: { fontSize: 11, color: Colors.error, marginTop: 4 },
  // Risk badges
  riskBadge: { fontSize: 10, fontWeight: '700', textAlign: 'center', paddingVertical: 2, paddingHorizontal: 6, borderRadius: 4 },
  riskHigh: { color: '#dc2626', backgroundColor: '#fef2f2' },
  riskMedium: { color: '#d97706', backgroundColor: '#fffbeb' },
  riskLow: { color: '#059669', backgroundColor: '#f0fdf4' },
  // Signatures
  signGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  signCard: { flex: 1, minWidth: '45%', borderWidth: 1.5, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: 16, borderStyle: 'dashed' },
  signTitle: { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  signLine: { height: 1.5, backgroundColor: Colors.textSecondary, opacity: 0.4, marginBottom: 16 },
  // Footer
  docFooter: { marginTop: 32, padding: 20, borderTopWidth: 2, borderTopColor: Colors.primary, alignItems: 'center' },
  docFooterText: { fontSize: 12, fontWeight: '700', color: Colors.text, letterSpacing: 1 },
  docFooterSub: { fontSize: 11, color: Colors.textSecondary, marginTop: 4 },
  // Buttons
  buttonRow: { flexDirection: 'row', gap: Spacing.sm, padding: Spacing.md, backgroundColor: Colors.surface, borderTopWidth: 1, borderTopColor: Colors.border },
  printButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.secondary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  saveButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  btnText: { color: Colors.white, fontSize: 14, fontWeight: '600' },
});
