export interface Client {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  createdAt: string;
  updatedAt: string;
}

export interface Equipment {
  id: string;
  clientId: string;
  type: 'pressure_vessel' | 'boiler';
  registrationNumber: string;
  name: string;
  manufacturer: string;
  yearOfManufacture: number;
  capacity: string;
  workingPressure: string;
  testPressure: string;
  designCode?: string;
  size?: string;
  designPressure?: string;
  designTemperature?: string;
  shellHeadMaterial?: string;
  fuelType?: string;
  numberOfTubes?: number;
  heatingSurface?: string;
  serialNumber: string;
  location: string;
  status: 'active' | 'inactive' | 'under_maintenance';
  createdAt: string;
  updatedAt: string;
}

export interface WorkOrder {
  id: string;
  equipmentId: string;
  clientId: string;
  type: 'repair' | 'alteration';
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  assignedEngineer: string;
  startDate: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentForm {
  id: string;
  workOrderId: string;
  assessmentDate: string;
  certificateExpirationDate: string;
  firstInspection: string;
  equipmentLocationName: string;
  natureOfBusiness: string;
  kindOfInspection: string;
  certificateRenewal: string;
  equipmentLocationAddress: string;
  certificateBusinessName: string;
  certificateContactName: string;
  certificateContactEmail: string;
  certificateMailingAddress: string;
  invoiceBusinessName: string;
  invoiceContactName: string;
  invoiceContactEmail: string;
  invoiceAddress: string;
  equipmentType: string;
  equipmentTypeOther: string;
  certificateDuration: string;
  equipmentUse: string;
  equipmentUseOther: string;
  orientation: string;
  length: string;
  diameter: string;
  stampedMAWP: string;
  minPRDRequiredCapacity: string;
  numberOfPRDs: string;
  totalPRDCapacity: string;
  setPressure1: string;
  capacity1: string;
  setPressure2: string;
  capacity2: string;
  setPressure3: string;
  capacity3: string;
  overpressureProtectionByDesign: string;
  sizeFt3Gallons: string;
  outstandingViolations: string;
  pressureTest: string;
  pressureTestPSI: string;
  pressureTestDate: string;
  inspectorComments: string;
  adverseConditionsFound: string;
  requirements: string;
  personExplainedName: string;
  personExplainedTitle: string;
  personExplainedEmail: string;
  personExplainedPhone: string;
  nbCommissionNumber: string;
  employedBy: string;
  identificationNumber: string;
  inspectorSignature: string;
  inspectorDate: string;
  complianceStatus: 'compliant' | 'non_compliant' | 'partial';
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface MethodStatement {
  id: string;
  workOrderId: string;

  docNo: string;
  revision: string;
  date: string;
  project: string;
  location: string;
  equipmentName: string;
  preparedBy: string;
  approvedBy: string;

  // Scope
  scopeTitle: string;
  scopePurpose: string;
  scopeIncluded: string;
  scopeExcluded: string;
  scopeLocation: string;

  // References
  refStandards: string;
  refProjectDocs: string;
  refDrawings: string;

  // Resources
  manpower: string;
  majorEquipment: string;
  handTools: string;
  safetyEquipment: string;
  materials: string;

  // Methodology
  methodPreWork: string;
  methodIsolation: string;
  methodRemoval: string;
  methodInstallation: string;
  methodTesting: string;
  methodInstallation2: string;
  methodTesting2: string;
  methodTesting3: string;

  // Safety
  hazards: string;
  mandatoryPPE: string;
  taskPPE: string;
  envControls: string;

  // Quality
  qualityActivities: string;
  holdPoints: string;

  // Testing
  testingPreTest: string;
  testingPrep: string;
  testingFilling: string;
  testingPressurization: string;
  testingInspection: string;
  testingAcceptance: string;
  testingCompletion: string;
  testingRecom: string;

  // Emergency
  emergencyContacts: string;
  fireProcedures: string;
  injuryProcedures: string;
  confinedSpaceRescue: string;

  // Approval
  preparedName: string;
  preparedDesignation: string;
  reviewedName: string;
  reviewedDesignation: string;
  approvedName: string;
  approvedDesignation: string;
  clientName: string;
  clientDesignation: string;

  createdAt: string;
  updatedAt: string;
}

export interface ITPRow {
  type: 'header' | 'activity';
  content?: string;
  no?: string;
  activity?: string;
  ref?: string;
  criteria?: string;
  freq?: string;
  contractor?: string;
  owner?: string;
  tp?: string;
  record?: string;
}

export interface InspectionTestPlan {
  id: string;
  workOrderId: string;
  docNo: string;
  project: string;
  client: string;
  rev: string;
  date: string;
  equipment: string;
  material: string;
  weldProcess: string;
  notes: string;
  rows: string; // JSON array of ITPRow
  createdAt: string;
  updatedAt: string;
}

export interface JSARow {
  id: number;
  step: string;
  hazard: string;
  likelihood: number;
  severity: number;
  risk: number;
  controls: string;
}

export interface JobSafetyAnalysis {
  id: string;
  workOrderId: string;
  jobTitle: string;
  date: string;
  location: string;
  refNo: string;
  equipmentRegNo: string;
  equipmentSerialNo: string;
  rows: string; // JSON array of JSARow
  ppeItems: string; // JSON array of {item, purpose}
  safetyControls: string;
  responsibilities: string; // JSON array of {role, responsibility}
  emergencyProcedures: string;
  safetyOfficer: string;
  maintenanceSupervisor: string;
  operationsManager: string;
  createdAt: string;
  updatedAt: string;
}

export interface SteelMaterial {
  id: string;
  materialGrade: string;
  materialType: string;
  standard: string;
  tensileStrength: string;
  yieldStrength: string;
  elongation: string;
  impactStrength: string;
  chemicalComposition: string;
  maxThickness: string;
  temperatureRange: string;
  applications: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface WelderInfo {
  welderId: string;
  welderName: string;
  icNo: string;
  qualificationRange: string;
  expiryDate: string;
}

export interface JCRPhoto {
  stage: number;
  caption: string;
}

export interface JCRComplianceRow {
  phase: string;
  standard: string;
  testingMethod: string;
  result: string;
}

export interface JobCompletionReport {
  id: string;
  workOrderId: string;
  projectTitle: string;
  jobId: string;
  clientName: string;
  dateCompleted: string;
  equipment: string;
  jkkpNo: string;
  location: string;
  jobStatus: string;
  execSummary: string;
  welders: string; // JSON array of WelderInfo
  photos: string; // JSON array of JCRPhoto
  complianceRows: string; // JSON array of JCRComplianceRow
  engineerSign: string;
  clientSign: string;
  doshSign: string;
  createdAt: string;
  updatedAt: string;
}

export interface Circuit {
  id: string;
  name: string;
}

export interface InspectionRecord {
  circuitId: string;
  circuitName: string;
  date: string;
  minThickness: number;
  avgThickness: number;
  inspector: string;
  notes: string;
}

export interface ThicknessMeasurement {
  id: string;
  equipmentId: string;
  clientId: string;
  vesselTag: string;
  description: string;
  pidRef: string;
  serviceFluid: string;
  material: string;
  nominalOD: number;
  nominalWall: number;
  millUT: number;
  designPressure: number;
  designTemp: number;
  corrosionAllowance: number;
  inServiceDate: string;
  circuits: string;
  readings: string;
  inspectorName: string;
  inspectorCert: string;
  inspectionDate: string;
  nextDueDate: string;
  inspectionHistory: string;
  asmeMinThickness: number;
  createdAt: string;
  updatedAt: string;
}

export interface Procedure {
  id: string;
  name: string;
  code: string;
  regulationRef: string;
  rev: string;
  revDate: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ElectrodeMaterial {
  id: string;
  awsSpec: string;
  enIsoSpec: string;
  gostSpec: string;
  jisSpec: string;
  ksSpec: string;
  csaSpec: string;
  werkstoffSpec: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface HydrostaticTestReport {
  id: string;
  clientName: string;
  equipmentRegNo: string;
  testNo: string;
  location: string;
  equipmentName: string;
  testDate: string;
  testMedium: string;
  gases: string;
  flammable: string;
  flammableOther: string;
  cryogenic: string;
  cryogenicOther: string;
  systemType: string;
  systemTypeOther: string;
  pipingTypes: string;
  pipingOther: string;
  pipingLabelsInstalled: string;
  pipingLetterColor: string;
  pipingBackgroundColor: string;
  gaugeManufacturer: string;
  gaugeType: string;
  gaugeTypeOther: string;
  gaugeSerialNumber: string;
  gaugeRange: string;
  gaugeCalibrationDate: string;
  prdSetPoint: string;
  prdCapacity: string;
  prdCalibrationDate: string;
  safetyExclusionZone: string;
  safetyTestAreaControls: string;
  safetyAdditional: string;
  safetyOther: string;
  disposal: string;
  disposalOther: string;
  testType: string;
  systemDesignPressure: string;
  requiredTestPressure: string;
  actualTestPressure: string;
  testFluid: string;
  testFluidOther: string;
  testFluidTemperature: string;
  durationOfHold: string;
  maxLeakageRate: string;
  gauge1Serial: string;
  gauge1Range: string;
  gauge1CalDate: string;
  gauge2Serial: string;
  gauge2Range: string;
  gauge2CalDate: string;
  hoseFittingCondition: string;
  systemProperlyVented: string;
  systemStableAtTestPressure: string;
  visualInspectionJoints: string;
  testResultHeldPressure: string;
  testResultExplanation: string;
  remarks: string;
  testedByName: string;
  testedBySignature: string;
  testedByDate: string;
  witnessedByName: string;
  witnessedBySignature: string;
  witnessedByDate: string;
  companyName: string;
  createdAt: string;
  updatedAt: string;
}

export interface WeldingProcedureSpec {
  id: string;
  workOrderId?: string;
  // Document Information
  wpsNo: string;
  revision: string;
  date: string;
  supportingPqr: string;
  // Company Information
  companyName: string;
  companyAddress: string;
  // Base Material
  materialSpec: string;
  pNumber: string;
  groupNumber: string;
  thicknessRange: string;
  diameterRange: string;
  materialCondition: string;
  // Joint Details
  jointType: string;
  grooveType: string;
  grooveAngle: string;
  rootOpening: string;
  rootFace: string;
  backing: string;
  backingMaterial: string;
  // Filler Metal
  fillerMetalAWS: string;
  fillerMetalFNo: string;
  fillerMetalSize: string;
  depositArea: string;
  consumableInsert: string;
  fluxType: string;
  // Welding Position & Progression
  weldingPosition: string;
  positionOfProgression: string;
  // Preheat
  preheatTemp: string;
  preheatMethod: string;
  interpassTemp: string;
  // Post-Weld Heat Treatment
  pwhtRequired: string;
  pwhtTemp: string;
  pwhtTime: string;
  pwhtMethod: string;
  // Shielding Gas
  shieldingGasType: string;
  shieldingGasFlowRate: string;
  trailingGasType: string;
  trailingGasFlowRate: string;
  backingGasType: string;
  backingGasFlowRate: string;
  // Welding Parameters
  process: string;
  currentType: string;
  currentAmps: string;
  voltageRange: string;
  travelSpeed: string;
  wireFeedSpeed: string;
  technique: string;
  // Mechanical Tests
  tensileTest: string;
  bendTest: string;
  impactTest: string;
  hardnessTest: string;
  ndeRequired: string;
  // Approval
  preparedByName: string;
  preparedByTitle: string;
  preparedByDate: string;
  checkedByName: string;
  checkedByTitle: string;
  checkedByDate: string;
  approvedByName: string;
  approvedByTitle: string;
  approvedByDate: string;
  createdAt: string;
  updatedAt: string;
}
