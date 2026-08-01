import { Platform } from 'react-native';

interface Section {
  title: string;
  fields?: { label: string; value: string }[];
  photos?: number;
  htmlContent?: string;
}

export async function printForm(title: string, sections: Section[]) {
  const html = generateHtml(title, sections);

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
    await Print.printAsync({ html });
  }
}

function generateHtml(title: string, sections: Section[]): string {
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const sectionsHtml = sections.map(s => {
    let content = '';
    if (s.photos) {
      const boxes = Array.from({ length: s.photos }, (_, i) => `
        <div class="photo-box">
          <div class="photo-icon">📷</div>
          <div class="photo-label">Photo ${i + 1}</div>
        </div>`).join('');
      content = `<div class="photo-row">${boxes}</div>`;
    } else if (s.htmlContent) {
      content = s.htmlContent;
    } else if (s.fields) {
      const rows = s.fields
        .map(f => `<tr><td class="label">${escapeHtml(f.label)}</td><td class="value">${escapeHtml(f.value || '—')}</td></tr>`)
        .join('');
      content = `<table>${rows}</table>`;
    }
    return `
      <div class="section">
        <h2>${escapeHtml(s.title)}</h2>
        ${content}
      </div>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  <style>
    @page { margin: 20mm 15mm; size: A4; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 11pt; line-height: 1.5; color: #1a1a1a; padding: 20px; }
    .header { border-bottom: 3px solid #1a56db; padding-bottom: 12px; margin-bottom: 24px; }
    .header h1 { font-size: 18pt; color: #1a56db; margin-bottom: 4px; }
    .header .date { font-size: 9pt; color: #666; }
    .section { margin-bottom: 20px; page-break-inside: avoid; }
    .section h2 { font-size: 13pt; color: #1a56db; border-bottom: 1px solid #d1d5db; padding-bottom: 4px; margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; }
    tr { border-bottom: 1px solid #f3f4f6; }
    td { padding: 6px 8px; vertical-align: top; }
    td.label { width: 35%; font-weight: 600; color: #374151; }
    td.value { width: 65%; color: #1a1a1a; white-space: pre-wrap; }
    .photo-row { display: flex; gap: 16px; margin-top: 8px; }
    .photo-box { flex: 1; height: 140px; border: 2px dashed #9ca3af; border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #f9fafb; }
    .photo-icon { font-size: 28px; margin-bottom: 4px; }
    .photo-label { font-size: 10pt; color: #9ca3af; }
    @media print {
      body { padding: 0; }
      .section { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>${escapeHtml(title)}</h1>
    <div class="date">Printed: ${escapeHtml(today)}</div>
  </div>
  ${sectionsHtml}
</body>
</html>`;
}

function escapeHtml(s: string): string {
  if (s == null) return '';
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

interface WpsData {
  wpsNo: string;
  revision: string;
  date: string;
  supportingPqr: string;
  companyName: string;
  companyAddress: string;
  materialSpec: string;
  pNumber: string;
  groupNumber: string;
  thicknessRange: string;
  diameterRange: string;
  materialCondition: string;
  jointType: string;
  grooveType: string;
  grooveAngle: string;
  rootOpening: string;
  rootFace: string;
  backing: string;
  backingMaterial: string;
  fillerMetalAWS: string;
  fillerMetalFNo: string;
  fillerMetalSize: string;
  depositArea: string;
  consumableInsert: string;
  fluxType: string;
  weldingPosition: string;
  positionOfProgression: string;
  preheatTemp: string;
  preheatMethod: string;
  interpassTemp: string;
  pwhtRequired: string;
  pwhtTemp: string;
  pwhtTime: string;
  pwhtMethod: string;
  shieldingGasType: string;
  shieldingGasFlowRate: string;
  trailingGasType: string;
  trailingGasFlowRate: string;
  backingGasType: string;
  backingGasFlowRate: string;
  process: string;
  currentType: string;
  currentAmps: string;
  voltageRange: string;
  travelSpeed: string;
  wireFeedSpeed: string;
  technique: string;
  tensileTest: string;
  bendTest: string;
  impactTest: string;
  hardnessTest: string;
  ndeRequired: string;
  preparedByName: string;
  preparedByTitle: string;
  preparedByDate: string;
  checkedByName: string;
  checkedByTitle: string;
  checkedByDate: string;
  approvedByName: string;
  approvedByTitle: string;
  approvedByDate: string;
}

export async function printWps(data: WpsData) {
  const html = generateWpsHtml(data);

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
    await Print.printAsync({ html });
  }
}

function generateWpsHtml(d: WpsData): string {
  const e = escapeHtml;
  const v = (val: string) => val ? e(val) : '&nbsp;';
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>WPS ${e(d.wpsNo)}</title>
  <style>
    @page { size: A4; margin: 10mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Times New Roman', serif; font-size: 10pt; color: #000; }
    .page { width: 190mm; min-height: 277mm; margin: 0 auto; page-break-after: always; position: relative; }
    .page:last-child { page-break-after: avoid; }
    
    .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 6px; margin-bottom: 8px; }
    .header h1 { font-size: 16pt; font-weight: bold; letter-spacing: 1px; }
    .header .sub { font-size: 9pt; color: #333; margin-top: 2px; }
    
    table.wps { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
    table.wps td, table.wps th { border: 1px solid #999; padding: 4px 6px; vertical-align: top; font-size: 9pt; }
    table.wps .lbl { background: #f0f0f0; font-weight: bold; width: 22%; white-space: nowrap; }
    table.wps .val { width: 28%; }
    table.wps .lbl4 { background: #f0f0f0; font-weight: bold; width: 18%; white-space: nowrap; }
    table.wps .val4 { width: 32%; }
    
    .section-title { background: #1a56db; color: white; font-weight: bold; font-size: 10pt; padding: 4px 8px; margin: 10px 0 4px 0; }
    
    .approval-row { display: flex; gap: 20px; margin-top: 16px; }
    .approval-box { flex: 1; border: 1px solid #999; padding: 8px; }
    .approval-box h4 { font-size: 9pt; text-align: center; margin-bottom: 20px; border-bottom: 1px solid #000; padding-bottom: 4px; }
    .approval-line { border-bottom: 1px solid #000; height: 30px; margin-top: 8px; }
    .approval-label { font-size: 8pt; color: #666; text-align: center; margin-top: 2px; }
    
    .photo-row { display: flex; gap: 10px; margin: 8px 0; }
    .photo-box { flex: 1; border: 1px dashed #999; height: 80px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #fafafa; }
    .photo-box .photo-icon { font-size: 20pt; color: #999; }
    .photo-box .photo-label { font-size: 8pt; color: #666; margin-top: 4px; }
    
    @media print {
      body { padding: 0; }
      .page { margin: 0; min-height: auto; }
    }
  </style>
</head>
<body>

<!-- PAGE 1 -->
<div class="page">
  <div class="header">
    <h1>WELDING PROCEDURE SPECIFICATION</h1>
    <div class="sub">AWS D1.1 / ASME IX &mdash; ${today}</div>
  </div>

  <table class="wps">
    <tr>
      <td class="lbl">Company</td>
      <td class="val">${v(d.companyName)}</td>
      <td class="lbl">WPS No.</td>
      <td class="val">${v(d.wpsNo)}</td>
    </tr>
    <tr>
      <td class="lbl">Company Address</td>
      <td class="val" colspan="3">${v(d.companyAddress)}</td>
    </tr>
    <tr>
      <td class="lbl">Specification</td>
      <td class="val">${v(d.materialSpec)}</td>
      <td class="lbl">PQR No.</td>
      <td class="val">${v(d.supportingPqr)}</td>
    </tr>
    <tr>
      <td class="lbl">Thickness Range</td>
      <td class="val">${v(d.thicknessRange)}</td>
      <td class="lbl">Revision</td>
      <td class="val">${v(d.revision)}</td>
    </tr>
  </table>

  <div class="section-title">PREHEATING</div>
  <table class="wps">
    <tr>
      <td class="lbl">Preheat Temperature</td>
      <td class="val">${v(d.preheatTemp)}</td>
      <td class="lbl">Interpass Temperature</td>
      <td class="val">${v(d.interpassTemp)}</td>
    </tr>
    <tr>
      <td class="lbl">Preheat Method</td>
      <td class="val" colspan="3">${v(d.preheatMethod)}</td>
    </tr>
  </table>

  <div class="section-title">POST-WELD HEAT TREATMENT</div>
  <table class="wps">
    <tr>
      <td class="lbl">PWHT Required</td>
      <td class="val">${v(d.pwhtRequired)}</td>
      <td class="lbl">Temperature</td>
      <td class="val">${v(d.pwhtTemp)}</td>
    </tr>
    <tr>
      <td class="lbl">Time</td>
      <td class="val">${v(d.pwhtTime)}</td>
      <td class="lbl">Method</td>
      <td class="val">${v(d.pwhtMethod)}</td>
    </tr>
  </table>

  <div class="section-title">JOINT DETAILS</div>
  <table class="wps">
    <tr>
      <td class="lbl">Joint Type</td>
      <td class="val">${v(d.jointType)}</td>
      <td class="lbl">Groove Type</td>
      <td class="val">${v(d.grooveType)}</td>
    </tr>
    <tr>
      <td class="lbl">Groove Angle</td>
      <td class="val">${v(d.grooveAngle)}</td>
      <td class="lbl">Root Opening</td>
      <td class="val">${v(d.rootOpening)}</td>
    </tr>
    <tr>
      <td class="lbl">Root Face</td>
      <td class="val">${v(d.rootFace)}</td>
      <td class="lbl">Backing</td>
      <td class="val">${v(d.backing)}</td>
    </tr>
    <tr>
      <td class="lbl">Backing Material</td>
      <td class="val" colspan="3">${v(d.backingMaterial)}</td>
    </tr>
  </table>

  <div class="photo-row">
    <div class="photo-box">
      <div class="photo-icon">&#128247;</div>
      <div class="photo-label">Joint Design Photo 1</div>
    </div>
    <div class="photo-box">
      <div class="photo-icon">&#128247;</div>
      <div class="photo-label">Joint Design Photo 2</div>
    </div>
  </div>

  <div class="section-title">BASE METAL / MATERIAL</div>
  <table class="wps">
    <tr>
      <td class="lbl">Material Specification</td>
      <td class="val">${v(d.materialSpec)}</td>
      <td class="lbl">P-Number</td>
      <td class="val">${v(d.pNumber)}</td>
    </tr>
    <tr>
      <td class="lbl">Group Number</td>
      <td class="val">${v(d.groupNumber)}</td>
      <td class="lbl">Diameter Range</td>
      <td class="val">${v(d.diameterRange)}</td>
    </tr>
    <tr>
      <td class="lbl">Material Condition</td>
      <td class="val" colspan="3">${v(d.materialCondition)}</td>
    </tr>
  </table>
</div>

<!-- PAGE 2 -->
<div class="page">
  <div class="section-title">FILLER METAL</div>
  <table class="wps">
    <tr>
      <td class="lbl">AWS Classification</td>
      <td class="val">${v(d.fillerMetalAWS)}</td>
      <td class="lbl">F-Number</td>
      <td class="val">${v(d.fillerMetalFNo)}</td>
    </tr>
    <tr>
      <td class="lbl">Size</td>
      <td class="val">${v(d.fillerMetalSize)}</td>
      <td class="lbl">Deposit Area</td>
      <td class="val">${v(d.depositArea)}</td>
    </tr>
    <tr>
      <td class="lbl">Consumable Insert</td>
      <td class="val">${v(d.consumableInsert)}</td>
      <td class="lbl">Flux Type</td>
      <td class="val">${v(d.fluxType)}</td>
    </tr>
  </table>

  <div class="section-title">WELDING POSITION</div>
  <table class="wps">
    <tr>
      <td class="lbl">Position</td>
      <td class="val">${v(d.weldingPosition)}</td>
      <td class="lbl">Position of Progression</td>
      <td class="val">${v(d.positionOfProgression)}</td>
    </tr>
  </table>

  <div class="section-title">SHIELDING GAS</div>
  <table class="wps">
    <tr>
      <td class="lbl">Shielding Gas Type</td>
      <td class="val">${v(d.shieldingGasType)}</td>
      <td class="lbl">Flow Rate</td>
      <td class="val">${v(d.shieldingGasFlowRate)}</td>
    </tr>
    <tr>
      <td class="lbl">Trailing Gas Type</td>
      <td class="val">${v(d.trailingGasType)}</td>
      <td class="lbl">Trailing Flow Rate</td>
      <td class="val">${v(d.trailingGasFlowRate)}</td>
    </tr>
    <tr>
      <td class="lbl">Backing Gas Type</td>
      <td class="val">${v(d.backingGasType)}</td>
      <td class="lbl">Backing Flow Rate</td>
      <td class="val">${v(d.backingGasFlowRate)}</td>
    </tr>
  </table>

  <div class="section-title">WELDING PARAMETERS</div>
  <table class="wps">
    <tr>
      <td class="lbl">Process</td>
      <td class="val">${v(d.process)}</td>
      <td class="lbl">Current Type</td>
      <td class="val">${v(d.currentType)}</td>
    </tr>
    <tr>
      <td class="lbl">Current (Amps)</td>
      <td class="val">${v(d.currentAmps)}</td>
      <td class="lbl">Voltage Range</td>
      <td class="val">${v(d.voltageRange)}</td>
    </tr>
    <tr>
      <td class="lbl">Travel Speed</td>
      <td class="val">${v(d.travelSpeed)}</td>
      <td class="lbl">Wire Feed Speed</td>
      <td class="val">${v(d.wireFeedSpeed)}</td>
    </tr>
    <tr>
      <td class="lbl">Technique</td>
      <td class="val" colspan="3">${v(d.technique)}</td>
    </tr>
  </table>

  <div class="section-title">MECHANICAL TESTS &amp; NDE</div>
  <table class="wps">
    <tr>
      <td class="lbl">Tensile Test</td>
      <td class="val">${v(d.tensileTest)}</td>
      <td class="lbl">Bend Test</td>
      <td class="val">${v(d.bendTest)}</td>
    </tr>
    <tr>
      <td class="lbl">Impact Test</td>
      <td class="val">${v(d.impactTest)}</td>
      <td class="lbl">Hardness Test</td>
      <td class="val">${v(d.hardnessTest)}</td>
    </tr>
    <tr>
      <td class="lbl">NDE Required</td>
      <td class="val" colspan="3">${v(d.ndeRequired)}</td>
    </tr>
  </table>

  <div class="section-title">APPROVAL</div>
  <div class="approval-row">
    <div class="approval-box">
      <h4>PREPARED BY</h4>
      <div class="approval-line"></div>
      <div class="approval-label">${v(d.preparedByName)}${d.preparedByTitle ? ' — ' + e(d.preparedByTitle) : ''}</div>
      <div class="approval-label">Date: ${v(d.preparedByDate)}</div>
    </div>
    <div class="approval-box">
      <h4>CHECKED BY</h4>
      <div class="approval-line"></div>
      <div class="approval-label">${v(d.checkedByName)}${d.checkedByTitle ? ' — ' + e(d.checkedByTitle) : ''}</div>
      <div class="approval-label">Date: ${v(d.checkedByDate)}</div>
    </div>
    <div class="approval-box">
      <h4>APPROVED BY</h4>
      <div class="approval-line"></div>
      <div class="approval-label">${v(d.approvedByName)}${d.approvedByTitle ? ' — ' + e(d.approvedByTitle) : ''}</div>
      <div class="approval-label">Date: ${v(d.approvedByDate)}</div>
    </div>
  </div>
</div>

</body>
</html>`;
}

interface PqrData {
  companyName: string;
  pqrNumber: string;
  wpsNumber: string;
  date: string;
  weldingProcess: string;
  baseMetal1: string;
  baseMetal2: string;
  thickness: string;
  fillerMetal: string;
  tensileStrength: string;
  bendTest: string;
  impactTest: string;
  hardnessTest: string;
  ndtMethod: string;
  result: string;
  notes: string;
  preparedByName: string;
  preparedByTitle: string;
  preparedByDate: string;
  checkedByName: string;
  checkedByTitle: string;
  checkedByDate: string;
  approvedByName: string;
  approvedByTitle: string;
  approvedByDate: string;
}

export async function printPqr(data: PqrData) {
  const html = generatePqrHtml(data);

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
    await Print.printAsync({ html });
  }
}

function generatePqrHtml(d: PqrData): string {
  const e = escapeHtml;
  const v = (val: string) => val ? e(val) : '&nbsp;';
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>PQR ${e(d.pqrNumber)}</title>
  <style>
    @page { size: A4; margin: 15mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Times New Roman', serif; font-size: 10pt; color: #000; }
    
    .header { text-align: center; border-bottom: 3px solid #0f3460; padding-bottom: 12px; margin-bottom: 20px; }
    .header h1 { font-size: 18pt; color: #0f3460; font-weight: bold; }
    .header .sub { font-size: 11pt; color: #666; margin-top: 4px; }
    
    table.pqr { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    table.pqr td { padding: 6px 8px; border: 1px solid #ddd; vertical-align: top; }
    table.pqr .lbl { background-color: #f5f5f5; font-weight: bold; width: 200px; }
    table.pqr .val { width: auto; }
    
    .section-title { background-color: #0f3460; color: white; padding: 8px 12px; font-weight: bold; margin-top: 16px; margin-bottom: 8px; font-size: 11pt; }
    
    .result-pass { color: #16c79a; font-weight: bold; }
    .result-fail { color: #e94560; font-weight: bold; }
    
    .approval-row { display: flex; gap: 20px; margin-top: 30px; }
    .approval-box { flex: 1; border: 1px solid #999; padding: 12px; }
    .approval-box h4 { font-size: 10pt; text-align: center; margin-bottom: 25px; border-bottom: 1px solid #000; padding-bottom: 4px; }
    .approval-line { border-bottom: 1px solid #000; height: 40px; }
    .approval-label { font-size: 9pt; color: #666; text-align: center; margin-top: 4px; }
    .photo-row { display: flex; gap: 10px; margin: 12px 0; }
    .photo-box { flex: 1; border: 1px dashed #999; height: 100px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #fafafa; }
    .photo-box .photo-icon { font-size: 24pt; color: #999; }
    .photo-box .photo-label { font-size: 9pt; color: #666; margin-top: 4px; }
    
    @media print {
      body { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>PROCEDURE QUALIFICATION RECORD (PQR)</h1>
    <div class="sub">As per ASME Section IX &mdash; ${today}</div>
  </div>

  <div class="section-title">GENERAL INFORMATION</div>
  <table class="pqr">
    <tr><td class="lbl">Company Name</td><td class="val">${v(d.companyName)}</td></tr>
    <tr><td class="lbl">PQR Number</td><td class="val">${v(d.pqrNumber)}</td></tr>
    <tr><td class="lbl">Supporting WPS No.</td><td class="val">${v(d.wpsNumber)}</td></tr>
    <tr><td class="lbl">Date</td><td class="val">${v(d.date)}</td></tr>
    <tr><td class="lbl">Welding Process</td><td class="val">${v(d.weldingProcess)}</td></tr>
  </table>

  <div class="section-title">BASE METALS &amp; FILLER</div>
  <table class="pqr">
    <tr><td class="lbl">Base Metal 1</td><td class="val">${v(d.baseMetal1)}</td></tr>
    <tr><td class="lbl">Base Metal 2</td><td class="val">${v(d.baseMetal2)}</td></tr>
    <tr><td class="lbl">Thickness Range</td><td class="val">${v(d.thickness)}</td></tr>
    <tr><td class="lbl">Filler Metal Used</td><td class="val">${v(d.fillerMetal)}</td></tr>
  </table>

  <div class="section-title">TEST RESULTS</div>
  <table class="pqr">
    <tr><td class="lbl">Tensile Strength (MPa)</td><td class="val">${v(d.tensileStrength)}</td></tr>
    <tr><td class="lbl">Bend Test</td><td class="val">${v(d.bendTest)}</td></tr>
    <tr><td class="lbl">Impact Test</td><td class="val">${v(d.impactTest) || 'N/A'}</td></tr>
    <tr><td class="lbl">Hardness Test</td><td class="val">${v(d.hardnessTest) || 'N/A'}</td></tr>
    <tr><td class="lbl">NDT Method</td><td class="val">${v(d.ndtMethod)}</td></tr>
    <tr><td class="lbl">Overall Result</td><td class="val ${d.result === 'Pass' ? 'result-pass' : 'result-fail'}">${v(d.result)}</td></tr>
  </table>

  <div class="photo-row">
    <div class="photo-box">
      <div class="photo-icon">&#128247;</div>
      <div class="photo-label">Test Photo</div>
    </div>
  </div>

  <div class="section-title">REMARKS</div>
  <table class="pqr">
    <tr><td class="val">${v(d.notes) || 'No additional notes'}</td></tr>
  </table>

  <div class="approval-row">
    <div class="approval-box">
      <h4>PREPARED BY</h4>
      <div class="approval-line"></div>
      <div class="approval-label">${v(d.preparedByName)}${d.preparedByTitle ? ' — ' + e(d.preparedByTitle) : ''}</div>
      <div class="approval-label">Date: ${v(d.preparedByDate)}</div>
    </div>
    <div class="approval-box">
      <h4>CHECKED BY</h4>
      <div class="approval-line"></div>
      <div class="approval-label">${v(d.checkedByName)}${d.checkedByTitle ? ' — ' + e(d.checkedByTitle) : ''}</div>
      <div class="approval-label">Date: ${v(d.checkedByDate)}</div>
    </div>
    <div class="approval-box">
      <h4>APPROVED BY</h4>
      <div class="approval-line"></div>
      <div class="approval-label">${v(d.approvedByName)}${d.approvedByTitle ? ' — ' + e(d.approvedByTitle) : ''}</div>
      <div class="approval-label">Date: ${v(d.approvedByDate)}</div>
    </div>
  </div>
</body>
</html>`;
}

interface WqtData {
  companyName: string;
  welderName: string;
  welderId: string;
  date: string;
  weldingProcess: string;
  position: string;
  pipeDiameter: string;
  wallThickness: string;
  material: string;
  fillerMetal: string;
  visualInspection: string;
  bendTest: string;
  radiography: string;
  testResult: string;
  notes: string;
  testConductedBy: string;
  witnessedBy: string;
  approvalDate: string;
}

export async function printWqt(data: WqtData) {
  const html = generateWqtHtml(data);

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
    await Print.printAsync({ html });
  }
}

function generateWqtHtml(d: WqtData): string {
  const e = escapeHtml;
  const v = (val: string) => val ? e(val) : '&nbsp;';
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>WQT ${e(d.welderName)}</title>
  <style>
    @page { size: A4; margin: 15mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Times New Roman', serif; font-size: 10pt; color: #000; }
    
    .header { text-align: center; border-bottom: 3px solid #16c79a; padding-bottom: 12px; margin-bottom: 20px; }
    .header h1 { font-size: 18pt; color: #16c79a; font-weight: bold; }
    .header .sub { font-size: 11pt; color: #666; margin-top: 4px; }
    
    table.wqt { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    table.wqt td { padding: 6px 8px; border: 1px solid #ddd; vertical-align: top; }
    table.wqt .lbl { background-color: #f5f5f5; font-weight: bold; width: 200px; }
    table.wqt .val { width: auto; }
    
    .section-title { background-color: #16c79a; color: white; padding: 8px 12px; font-weight: bold; margin-top: 16px; margin-bottom: 8px; font-size: 11pt; }
    
    .result-pass { color: #16c79a; font-weight: bold; }
    .result-fail { color: #e94560; font-weight: bold; }
    
    .approval-row { display: flex; gap: 20px; margin-top: 40px; }
    .approval-box { flex: 1; }
    .approval-line { border-bottom: 1px solid #000; height: 40px; }
    .approval-label { font-size: 9pt; color: #666; text-align: center; margin-top: 4px; }
    
    @media print {
      body { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>WELDER QUALIFICATION TEST (WQT)</h1>
    <div class="sub">Performance Qualification — ASME Section IX &mdash; ${today}</div>
  </div>

  <div class="section-title">WELDER INFORMATION</div>
  <table class="wqt">
    <tr><td class="lbl">Company Name</td><td class="val">${v(d.companyName)}</td></tr>
    <tr><td class="lbl">Welder Name</td><td class="val">${v(d.welderName)}</td></tr>
    <tr><td class="lbl">Welder ID / Stamp</td><td class="val">${v(d.welderId)}</td></tr>
    <tr><td class="lbl">Test Date</td><td class="val">${v(d.date)}</td></tr>
    <tr><td class="lbl">Welding Process</td><td class="val">${v(d.weldingProcess)}</td></tr>
  </table>

  <div class="section-title">TEST DETAILS</div>
  <table class="wqt">
    <tr><td class="lbl">Position Qualified</td><td class="val">${v(d.position)}</td></tr>
    <tr><td class="lbl">Pipe Diameter</td><td class="val">${v(d.pipeDiameter)}</td></tr>
    <tr><td class="lbl">Wall Thickness</td><td class="val">${v(d.wallThickness)}</td></tr>
    <tr><td class="lbl">Material Grade</td><td class="val">${v(d.material)}</td></tr>
    <tr><td class="lbl">Filler Metal</td><td class="val">${v(d.fillerMetal)}</td></tr>
  </table>

  <div class="section-title">TEST RESULTS</div>
  <table class="wqt">
    <tr><td class="lbl">Visual Inspection</td><td class="val ${d.visualInspection === 'Pass' ? 'result-pass' : 'result-fail'}">${v(d.visualInspection)}</td></tr>
    <tr><td class="lbl">Bend Test</td><td class="val ${d.bendTest === 'Pass' ? 'result-pass' : 'result-fail'}">${v(d.bendTest)}</td></tr>
    <tr><td class="lbl">Radiography</td><td class="val">${v(d.radiography)}</td></tr>
    <tr><td class="lbl">Overall Result</td><td class="val ${d.testResult === 'Pass' ? 'result-pass' : 'result-fail'}">${v(d.testResult)}</td></tr>
  </table>

  <div class="section-title">ADDITIONAL INFORMATION</div>
  <table class="wqt">
    <tr><td class="lbl">Notes / Remarks</td><td class="val">${v(d.notes) || 'No additional notes'}</td></tr>
  </table>

  <div class="approval-row">
    <div class="approval-box">
      <div class="approval-line"></div>
      <div class="approval-label">Test Conducted by: ${v(d.testConductedBy)}</div>
    </div>
    <div class="approval-box">
      <div class="approval-line"></div>
      <div class="approval-label">Witnessed by: ${v(d.witnessedBy)}</div>
    </div>
    <div class="approval-box">
      <div class="approval-line"></div>
      <div class="approval-label">Date: ${v(d.approvalDate)}</div>
    </div>
  </div>
</body>
</html>`;
}

// ─── EN WPS Print ─────────────────────────────────────────────────
export async function printEnWps(d: Record<string, any>) {
  const v = (val: string) => val ? escapeHtml(val) : '&nbsp;';
  const runs: Array<Record<string, string>> = d.runs || [];
  const runsHtml = runs.map((r: Record<string, string>) => `
    <tr>
      <td style="text-align:right;">${v(r.name)}</td>
      <td style="text-align:center;">${v(r.process)}</td>
      <td style="text-align:center;">${v(r.fillerClass)}</td>
      <td style="text-align:center;">${v(r.fillerDia)}</td>
      <td style="text-align:center;">${v(r.currentPolarity)}</td>
      <td>${v(r.amps)}</td>
      <td style="text-align:center;">${v(r.volts)}</td>
      <td>${v(r.travelSpeed)}</td>
      <td>${v(r.heatInput)}</td>
      <td style="text-align:center;">k=${v(r.kFactor)}</td>
    </tr>
  `).join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @page { size: A4 landscape; margin: 8mm; }
    body { font-family: Arial, sans-serif; font-size: 8px; color: #333; margin: 0; padding: 0; }
    * { box-sizing: border-box; }
    .header { text-align: center; border-bottom: 3px solid #003366; padding-bottom: 6px; margin-bottom: 8px; }
    .title { font-size: 17px; font-weight: bold; color: #003366; letter-spacing: 2px; }
    .subtitle { font-size: 9px; color: #666; }
    .section-title { background: #003366; color: white; padding: 3px 6px; font-size: 9px; font-weight: bold; margin-top: 7px; margin-bottom: 3px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
    td { border: 1px solid #999; padding: 2px 4px; font-size: 8px; vertical-align: top; }
    .label { background: #e8e8e8; font-weight: bold; width: 16%; }
    .value { background: #fff; }
    .bold { font-weight: bold; }
    .center { text-align: center; }
    .footer { margin-top: 15px; }
    .signature-box { display: inline-block; width: 24%; text-align: center; vertical-align: top; }
    .signature-line { border-top: 1px solid #333; margin: 0 12px; padding-top: 3px; font-size: 7px; }
    .photo-row { display: flex; gap: 10px; margin: 8px 0; }
    .photo-box { flex: 1; border: 1px dashed #999; height: 60px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #fafafa; }
    .photo-box .photo-icon { font-size: 16px; color: #999; }
    .photo-box .photo-label { font-size: 7px; color: #666; margin-top: 2px; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="title">WELDING PROCEDURE SPECIFICATION (WPS)</div>
    <div class="subtitle">(ISO 15609-1; BS EN ISO 15614-1)</div>
  </div>

  <div class="section-title">DESCRIPTION</div>
  <table>
    <tr><td class="label">WPS No.:</td><td class="value bold">${v(d.wpsNumber)} Rev. ${v(d.revision)}</td><td class="label">WPQR No.:</td><td class="value bold">${v(d.wpqrNumber)}</td></tr>
    <tr><td class="label">Manufacturer:</td><td class="value">${v(d.manufacturer)}</td><td class="label">Joint Type:</td><td class="value">${v(d.jointType)}</td></tr>
    <tr><td class="label">Weld Type:</td><td class="value">${v(d.weldType)}</td><td class="label">Weld Preparation:</td><td class="value">${v(d.weldPreparation)}</td></tr>
    <tr><td class="label">Prep/Cleaning:</td><td class="value">${v(d.preparationCleaning)}</td><td class="label">Parent Group:</td><td class="value">${v(d.parentMaterialGroup)}</td></tr>
    <tr><td class="label">Thickness:</td><td class="value">${v(d.materialThickness)} mm</td><td class="label">OD:</td><td class="value">${v(d.outsideDiameter)} mm</td></tr>
    <tr><td class="label">Position:</td><td class="value">${v(d.weldingPosition)}</td><td class="label">Other:</td><td class="value">${v(d.otherInfo)}</td></tr>
  </table>

  <div class="section-title">JOINT DESIGN</div>
  <table>
    <tr><td class="label">Root Gap:</td><td class="value">${v(d.rootGap)}</td><td class="label">Root Face:</td><td class="value">${v(d.rootFace)}</td></tr>
    <tr><td class="label">Groove Preparation:</td><td class="value">${v(d.groovePreparation)}</td><td class="label">Bevel Angle:</td><td class="value">${v(d.bevelAngle)}</td></tr>
  </table>

  <div class="photo-row">
    <div class="photo-box">
      <div class="photo-icon">&#128247;</div>
      <div class="photo-label">Joint Design Photo 1</div>
    </div>
    <div class="photo-box">
      <div class="photo-icon">&#128247;</div>
      <div class="photo-label">Joint Design Photo 2</div>
    </div>
  </div>

  <div class="section-title">WELDING DETAILS</div>
  <table>
    <tr style="background:#003366;color:white;"><th>Run</th><th>Process</th><th>Filler Class</th><th>Dia</th><th>Current/Polarity</th><th>Amps</th><th>Volts</th><th>Speed</th><th>Heat Input</th><th>K-Factor</th></tr>
    ${runsHtml}
  </table>

  <div class="section-title">FILLER METAL & GAS DETAILS</div>
  <table>
    <tr><td class="label">Filler Designation:</td><td class="value">${v(d.fillerDesignation)}</td></tr>
    <tr><td class="label">Special Baking/Drying:</td><td class="value">${v(d.specialBaking)}</td></tr>
    <tr><td class="label">Shielding Gas:</td><td class="value">${v(d.shieldingGas)}</td><td class="label">Flow Rate:</td><td class="value">${v(d.shieldingFlowRate)}</td></tr>
    <tr><td class="label">Backing Gas:</td><td class="value">${v(d.backingGas)}</td><td class="label">Flow Rate:</td><td class="value">${v(d.backingFlowRate)}</td></tr>
    <tr><td class="label">Tungsten Electrode:</td><td class="value">${v(d.tungstenElectrode)}</td><td class="label">Back Gouging:</td><td class="value">${v(d.backGouging)}</td></tr>
  </table>

  <div class="section-title">THERMAL TREATMENT</div>
  <table>
    <tr><td class="label">Preheat Temperature:</td><td class="value">${v(d.preheatTemp)}</td><td class="label">Interpass Temperature:</td><td class="value">${v(d.interpassTemp)}</td></tr>
    <tr><td class="label">Preheat Maintenance:</td><td class="value">${v(d.preheatMaintenance)}</td></tr>
    <tr><td class="label">PWHT:</td><td class="value">${v(d.pwht)}</td><td class="label">PWHT Time:</td><td class="value">${v(d.pwhtTime)}</td></tr>
    <tr><td class="label">PWHT Temperature:</td><td class="value">${v(d.pwhtTemperature)}</td><td class="label">PWHT Method:</td><td class="value">${v(d.pwhtMethod)}</td></tr>
    <tr><td class="label">Heating/Cooling Rate:</td><td class="value">${v(d.heatingCoolingRate)}</td></tr>
  </table>

  <div class="section-title">TECHNIQUE</div>
  <table>
    <tr><td class="label">Weaving:</td><td class="value">${v(d.weaving)}</td><td class="label">Oscillation Amplitude:</td><td class="value">${v(d.oscillationAmplitude)}</td></tr>
    <tr><td class="label">Oscillation Frequency:</td><td class="value">${v(d.oscillationFrequency)}</td><td class="label">Oscillation Method:</td><td class="value">${v(d.oscillationMethod)}</td></tr>
    <tr><td class="label">Pulse Welding:</td><td class="value">${v(d.pulseWelding)}</td><td class="label">Contact Tube Distance:</td><td class="value">${v(d.contactTubeDistance)}</td></tr>
    <tr><td class="label">Plasma Welding:</td><td class="value">${v(d.plasmaWelding)}</td><td class="label">Torch Angle:</td><td class="value">${v(d.torchAngle)}</td></tr>
    <tr><td class="label">Other Information:</td><td class="value" colspan="3">${v(d.otherInfo2)}</td></tr>
  </table>

  <div class="section-title">NOTES</div>
  <table>
    <tr><td class="value" style="height:30px;">${v(d.notes)}</td></tr>
  </table>

  <div class="footer">
    <div class="signature-box"><div class="signature-line">Prepared By: ${v(d.preparedByName)}<br/>${v(d.preparedByTitle)}<br/>${v(d.preparedByDate)}</div></div>
    <div class="signature-box"><div class="signature-line">Checked By: ${v(d.checkedByName)}<br/>${v(d.checkedByTitle)}<br/>${v(d.checkedByDate)}</div></div>
    <div class="signature-box"><div class="signature-line">Approved By: ${v(d.approvedByName)}<br/>${v(d.approvedByTitle)}<br/>${v(d.approvedByDate)}</div></div>
  </div>
</body>
</html>`;

  if (Platform.OS === 'web') {
    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); win.focus(); setTimeout(() => win.print(), 500); }
  } else {
    const Print = await import('expo-print');
    await Print.printAsync({ html });
  }
}

// ─── EN PQR Print ─────────────────────────────────────────────────
export async function printEnPqr(d: Record<string, any>) {
  const v = (val: string) => val ? escapeHtml(val) : '&nbsp;';
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @page { size: A4 portrait; margin: 8mm; }
    body { font-family: Arial, sans-serif; font-size: 8px; color: #333; margin: 0; padding: 0; }
    * { box-sizing: border-box; }
    .header { text-align: center; border-bottom: 3px solid #003366; padding-bottom: 6px; margin-bottom: 8px; }
    .title { font-size: 17px; font-weight: bold; color: #003366; }
    .subtitle { font-size: 9px; color: #666; }
    .section-title { background: #003366; color: white; padding: 3px 6px; font-size: 9px; font-weight: bold; margin-top: 7px; margin-bottom: 3px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
    td { border: 1px solid #999; padding: 2px 4px; font-size: 8px; }
    .label { background: #e8e8e8; font-weight: bold; width: 30%; }
    .value { background: #fff; }
    .footer { margin-top: 15px; }
    .signature-box { display: inline-block; width: 30%; text-align: center; vertical-align: top; }
    .signature-line { border-top: 1px solid #333; margin: 0 8px; padding-top: 3px; font-size: 7px; }
    .photo-row { display: flex; gap: 10px; margin: 8px 0; }
    .photo-box { flex: 1; border: 1px dashed #999; height: 80px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #fafafa; }
    .photo-box .photo-icon { font-size: 20px; color: #999; }
    .photo-box .photo-label { font-size: 8px; color: #666; margin-top: 4px; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="title">WELDING PROCEDURE QUALIFICATION RECORD (PQR)</div>
    <div class="subtitle">(ISO 15614-1; BS EN ISO 15614-1)</div>
  </div>

  <div class="section-title">HEADER</div>
  <table>
    <tr><td class="label">PQR Number</td><td class="value">${v(d.pqrNumber)} Rev. ${v(d.pqrRevision)}</td></tr>
    <tr><td class="label">Date</td><td class="value">${v(d.pqrDate)}</td></tr>
    <tr><td class="label">PWPS Number</td><td class="value">${v(d.pwpsNumber)} Rev. ${v(d.pwpsRevision)}</td></tr>
  </table>

  <div class="section-title">TEST PIECE MATERIAL</div>
  <table>
    <tr><td class="label">Welded To</td><td class="value">${v(d.weldedTo)}</td></tr>
    <tr><td class="label">Product Form</td><td class="value">${v(d.productForm)}</td></tr>
    <tr><td class="label">Specification</td><td class="value">${v(d.specification)}</td></tr>
    <tr><td class="label">Group No.</td><td class="value">${v(d.groupNo)}</td></tr>
    <tr><td class="label">Diameter</td><td class="value">${v(d.diameter)}</td></tr>
    <tr><td class="label">Thickness</td><td class="value">${v(d.thickness)}</td></tr>
    <tr><td class="label">Notes</td><td class="value">${v(d.notes)}</td></tr>
  </table>

  <div class="section-title">JOINT DESIGN</div>
  <table>
    <tr><td class="label">Joint Design</td><td class="value">${v(d.jointDesign)}</td></tr>
    <tr><td class="label">Backing</td><td class="value">${v(d.backing)}</td></tr>
    <tr><td class="label">Retainers</td><td class="value">${v(d.retainers)}</td></tr>
    <tr><td class="label">Groove Angle</td><td class="value">${v(d.grooveAngle)}</td></tr>
    <tr><td class="label">Root Opening</td><td class="value">${v(d.rootOpening)}</td></tr>
    <tr><td class="label">Root Face</td><td class="value">${v(d.rootFace)}</td></tr>
  </table>

  <div class="photo-row">
    <div class="photo-box">
      <div class="photo-icon">&#128247;</div>
      <div class="photo-label">Joint Design Photo</div>
    </div>
  </div>

  <div class="section-title">WELDING PROCESS</div>
  <table>
    <tr><td class="label">Process 1</td><td class="value">${v(d.process1)} (${v(d.type1)})</td></tr>
    <tr><td class="label">Process 2</td><td class="value">${v(d.process2)} (${v(d.type2)})</td></tr>
  </table>

  <div class="section-title">FILLER METALS</div>
  <table>
    <tr><td class="label">Manufacturer</td><td class="value">${v(d.fillerManufacturer)}</td></tr>
    <tr><td class="label">Designation Type</td><td class="value">${v(d.fillerDesignationType)}</td></tr>
    <tr><td class="label">Designation</td><td class="value">${v(d.fillerDesignation)}</td></tr>
    <tr><td class="label">Size</td><td class="value">${v(d.fillerSize)}</td></tr>
    <tr><td class="label">Deposited Thickness</td><td class="value">${v(d.depositedThickness)}</td></tr>
    <tr><td class="label">MMA Coating</td><td class="value">${v(d.mmaCoating)}</td></tr>
  </table>

  <div class="section-title">POSITION & PREHEAT</div>
  <table>
    <tr><td class="label">Position</td><td class="value">${v(d.position)}</td></tr>
    <tr><td class="label">Preheat Temperature</td><td class="value">${v(d.preheatTemp)}</td></tr>
    <tr><td class="label">Interpass Temperature</td><td class="value">${v(d.interpassTemp)}</td></tr>
  </table>

  <div class="section-title">GAS</div>
  <table>
    <tr><td class="label">Shielding Gas</td><td class="value">${v(d.shieldingGas)}</td></tr>
    <tr><td class="label">Shielding Flow</td><td class="value">${v(d.shieldingFlow)}</td></tr>
    <tr><td class="label">Shielding Composition</td><td class="value">${v(d.shieldingComposition)}</td></tr>
    <tr><td class="label">Backing Gas</td><td class="value">${v(d.backingGas)}</td></tr>
    <tr><td class="label">Backing Flow</td><td class="value">${v(d.backingFlow)}</td></tr>
    <tr><td class="label">Backing Composition</td><td class="value">${v(d.backingComposition)}</td></tr>
  </table>

  <div class="section-title">ELECTRICAL</div>
  <table>
    <tr><td class="label">Filler Size (Root)</td><td class="value">${v(d.fillerSizeRoot)}</td></tr>
    <tr><td class="label">Filler Size (Hot)</td><td class="value">${v(d.fillerSizeHot)}</td></tr>
    <tr><td class="label">Filler Size (Fill)</td><td class="value">${v(d.fillerSizeFill)}</td></tr>
    <tr><td class="label">Filler Size (Cap)</td><td class="value">${v(d.fillerSizeCap)}</td></tr>
    <tr><td class="label">Tungsten Size</td><td class="value">${v(d.tungstenSize)}</td></tr>
    <tr><td class="label">DC Pulsing</td><td class="value">${v(d.dcPulsing)}</td></tr>
  </table>

  <div class="section-title">TECHNIQUE</div>
  <table>
    <tr><td class="label">Weave Type</td><td class="value">${v(d.weaveType)}</td></tr>
    <tr><td class="label">Max Run Width</td><td class="value">${v(d.maxRunWidth)}</td></tr>
    <tr><td class="label">Multi/Single Pass</td><td class="value">${v(d.multiSinglePass)}</td></tr>
    <tr><td class="label">Closed Chamber</td><td class="value">${v(d.closedChamber)}</td></tr>
    <tr><td class="label">Surface Prep</td><td class="value">${v(d.surfacePrep)}</td></tr>
    <tr><td class="label">Interpass Cleaning</td><td class="value">${v(d.interpassCleaning)}</td></tr>
    <tr><td class="label">Back Gouging Method</td><td class="value">${v(d.backGougingMethod)}</td></tr>
  </table>

  <div class="section-title">EXTENT OF APPROVAL</div>
  <table>
    <tr><td class="label">Approved Joint Type</td><td class="value">${v(d.approvedJointType)}</td></tr>
    <tr><td class="label">Approved Parent Metal</td><td class="value">${v(d.approvedParentMetal)}</td></tr>
    <tr><td class="label">Approved Thickness</td><td class="value">${v(d.approvedThickness)}</td></tr>
    <tr><td class="label">Approved Diameter</td><td class="value">${v(d.approvedDiameter)}</td></tr>
    <tr><td class="label">Approved Position</td><td class="value">${v(d.approvedPosition)}</td></tr>
    <tr><td class="label">Approved Process</td><td class="value">${v(d.approvedProcess)}</td></tr>
    <tr><td class="label">Approved Heat Input</td><td class="value">${v(d.approvedHeatInput)}</td></tr>
  </table>

  <div class="section-title">TEST RESULTS</div>
  <table>
    <tr><td class="label">Visual Test</td><td class="value">${v(d.visualTest)}</td></tr>
    <tr><td class="label">PT/MPI</td><td class="value">${v(d.ptMpiTest)}</td></tr>
    <tr><td class="label">RT/UT</td><td class="value">${v(d.rtUtTest)}</td></tr>
    <tr><td class="label">Temperature</td><td class="value">${v(d.temperature)}</td></tr>
    <tr><td class="label">Examiner</td><td class="value">${v(d.examiner)}</td></tr>
    <tr><td class="label">Reference No.</td><td class="value">${v(d.referenceNo)}</td></tr>
  </table>

  <div class="section-title">TENSILE & BEND TESTS</div>
  <table>
    <tr><td class="label">Tensile Data</td><td class="value">${v(d.tensileData)}</td></tr>
    <tr><td class="label">Bend Data</td><td class="value">${v(d.bendData)}</td></tr>
  </table>

  <div class="section-title">IMPACT TEST</div>
  <table>
    <tr><td class="label">Impact Type</td><td class="value">${v(d.impactType)}</td></tr>
    <tr><td class="label">Impact Size</td><td class="value">${v(d.impactSize)}</td></tr>
    <tr><td class="label">Impact Requirement</td><td class="value">${v(d.impactRequirement)}</td></tr>
    <tr><td class="label">Weld Metal</td><td class="value">${v(d.impactWeldMetal)}</td></tr>
    <tr><td class="label">FL</td><td class="value">${v(d.impactFL)}</td></tr>
  </table>

  <div class="section-title">ADDITIONAL TESTS</div>
  <table>
    <tr><td class="label">Macro Examination</td><td class="value">${v(d.macroExamination)}</td></tr>
    <tr><td class="label">Hardness Test</td><td class="value">${v(d.hardnessTest)}</td></tr>
    <tr><td class="label">Additional Tests</td><td class="value">${v(d.additionalTests)}</td></tr>
    <tr><td class="label">Other Notes</td><td class="value">${v(d.otherNotes)}</td></tr>
  </table>

  <div class="footer">
    <div class="signature-box"><div class="signature-line">Prepared By: ${v(d.preparedByName)}</div></div>
    <div class="signature-box"><div class="signature-line">Checked By: ${v(d.checkedByName)}</div></div>
    <div class="signature-box"><div class="signature-line">Approved By: ${v(d.approvedByName)}</div></div>
  </div>
</body>
</html>`;

  if (Platform.OS === 'web') {
    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); win.focus(); setTimeout(() => win.print(), 500); }
  } else {
    const Print = await import('expo-print');
    await Print.printAsync({ html });
  }
}

// ─── EN WQT Print ─────────────────────────────────────────────────
export async function printEnWqt(d: Record<string, any>) {
  const v = (val: string) => val ? escapeHtml(val) : '&nbsp;';
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @page { size: A4 portrait; margin: 8mm; }
    body { font-family: Arial, sans-serif; font-size: 8px; color: #333; margin: 0; padding: 0; }
    * { box-sizing: border-box; }
    .header { text-align: center; border-bottom: 3px solid #003366; padding-bottom: 6px; margin-bottom: 8px; }
    .title { font-size: 17px; font-weight: bold; color: #003366; }
    .subtitle { font-size: 9px; color: #666; }
    .section-title { background: #003366; color: white; padding: 3px 6px; font-size: 9px; font-weight: bold; margin-top: 7px; margin-bottom: 3px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
    td { border: 1px solid #999; padding: 2px 4px; font-size: 8px; }
    .label { background: #e8e8e8; font-weight: bold; width: 30%; }
    .value { background: #fff; }
    .footer { margin-top: 15px; }
    .signature-box { display: inline-block; width: 30%; text-align: center; vertical-align: top; }
    .signature-line { border-top: 1px solid #333; margin: 0 8px; padding-top: 3px; font-size: 7px; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="title">WELDER QUALIFICATION TEST (WQT)</div>
    <div class="subtitle">(EN ISO 9606-1)</div>
  </div>

  <div class="section-title">CERTIFICATE INFO</div>
  <table>
    <tr><td class="label">Certificate No.</td><td class="value">${v(d.certificateNo)}</td></tr>
    <tr><td class="label">Date of Welding</td><td class="value">${v(d.dateOfWelding)}</td></tr>
    <tr><td class="label">Test Standard</td><td class="value">${v(d.testStandard)}</td></tr>
    <tr><td class="label">Test Level</td><td class="value">${v(d.testLevel)}</td></tr>
  </table>

  <div class="section-title">WELDER INFORMATION</div>
  <table>
    <tr><td class="label">Welder Name</td><td class="value">${v(d.welderName)}</td></tr>
    <tr><td class="label">Welder ID No.</td><td class="value">${v(d.welderIdNo)}</td></tr>
    <tr><td class="label">Date of Birth</td><td class="value">${v(d.dateOfBirth)}</td></tr>
    <tr><td class="label">Employer</td><td class="value">${v(d.employer)}</td></tr>
  </table>

  <div class="section-title">TEST PIECE DETAILS</div>
  <table>
    <tr><td class="label">Product Form</td><td class="value">${v(d.productForm)}</td></tr>
    <tr><td class="label">Material Type</td><td class="value">${v(d.materialType)}</td></tr>
    <tr><td class="label">Material Group</td><td class="value">${v(d.materialGroup)}</td></tr>
    <tr><td class="label">Material Spec</td><td class="value">${v(d.materialSpec)}</td></tr>
    <tr><td class="label">Test Piece Dimensions</td><td class="value">${v(d.testPieceDimensions)}</td></tr>
    <tr><td class="label">Joint Type</td><td class="value">${v(d.jointType)}</td></tr>
    <tr><td class="label">Weld Type</td><td class="value">${v(d.weldType)}</td></tr>
    <tr><td class="label">Welding Process</td><td class="value">${v(d.weldingProcess)}</td></tr>
  </table>

  <div class="section-title">JOINT DESIGN</div>
  <table>
    <tr><td class="label">Backing</td><td class="value">${v(d.backing)}</td></tr>
    <tr><td class="label">Groove Angle</td><td class="value">${v(d.grooveAngle)}</td></tr>
    <tr><td class="label">Root Opening</td><td class="value">${v(d.rootOpening)}</td></tr>
    <tr><td class="label">Root Face</td><td class="value">${v(d.rootFace)}</td></tr>
  </table>

  <div class="section-title">FILLER METALS</div>
  <table>
    <tr><td class="label">Filler Metal (Root)</td><td class="value">${v(d.fillerMetalRoot)}</td></tr>
    <tr><td class="label">Filler Metal (Fill)</td><td class="value">${v(d.fillerMetalFill)}</td></tr>
    <tr><td class="label">Filler Metal (Cap)</td><td class="value">${v(d.fillerMetalCap)}</td></tr>
    <tr><td class="label">Shielding Gas (Root)</td><td class="value">${v(d.shieldingGasRoot)}</td></tr>
    <tr><td class="label">Shielding Gas (Fill/Cap)</td><td class="value">${v(d.shieldingGasFillCap)}</td></tr>
  </table>

  <div class="section-title">WELDING POSITION</div>
  <table>
    <tr><td class="label">Welding Position</td><td class="value">${v(d.weldingPosition)}</td></tr>
  </table>

  <div class="section-title">WELDING PARAMETERS</div>
  <table>
    <tr style="background:#e8e8e8;"><th>Run</th><th>Process</th><th>Filler</th><th>Amps</th><th>Volts</th><th>Speed</th><th>Heat Input</th></tr>
    <tr><td>Root</td><td>${v(d.rootProcess)}</td><td>${v(d.rootFillerClass)}</td><td>${v(d.rootAmps)}</td><td>${v(d.rootVolts)}</td><td>${v(d.rootSpeed)}</td><td>${v(d.rootHeatInput)}</td></tr>
    <tr><td>Hot</td><td>${v(d.hotProcess)}</td><td>${v(d.hotFillerClass)}</td><td>${v(d.hotAmps)}</td><td>${v(d.hotVolts)}</td><td>${v(d.hotSpeed)}</td><td>${v(d.hotHeatInput)}</td></tr>
    <tr><td>Fill</td><td>${v(d.fillProcess)}</td><td>${v(d.fillFillerClass)}</td><td>${v(d.fillAmps)}</td><td>${v(d.fillVolts)}</td><td>${v(d.fillSpeed)}</td><td>${v(d.fillHeatInput)}</td></tr>
    <tr><td>Cap</td><td>${v(d.capProcess)}</td><td>${v(d.capFillerClass)}</td><td>${v(d.capAmps)}</td><td>${v(d.capVolts)}</td><td>${v(d.capSpeed)}</td><td>${v(d.capHeatInput)}</td></tr>
  </table>

  <div class="section-title">PREHEAT & INTERPASS</div>
  <table>
    <tr><td class="label">Preheat Temperature</td><td class="value">${v(d.preheatTemp)}</td></tr>
    <tr><td class="label">Interpass Temperature</td><td class="value">${v(d.interpassTemp)}</td></tr>
  </table>

  <div class="section-title">TUNGSTEN ELECTRODE</div>
  <table>
    <tr><td class="label">Tungsten Type</td><td class="value">${v(d.tungstenType)}</td></tr>
    <tr><td class="label">Tungsten Size</td><td class="value">${v(d.tungstenSize)}</td></tr>
  </table>

  <div class="section-title">TECHNIQUE</div>
  <table>
    <tr><td class="label">Welding Technique</td><td class="value">${v(d.weldingTechnique)}</td></tr>
    <tr><td class="label">Weave or Stringer</td><td class="value">${v(d.weaveOrStringer)}</td></tr>
    <tr><td class="label">Max Weave Width</td><td class="value">${v(d.maxWeaveWidth)}</td></tr>
    <tr><td class="label">Cleaning Method</td><td class="value">${v(d.cleaningMethod)}</td></tr>
    <tr><td class="label">Back Gouging</td><td class="value">${v(d.backGouging)}</td></tr>
    <tr><td class="label">Surface Prep</td><td class="value">${v(d.surfacePrep)}</td></tr>
    <tr><td class="label">Multi/Single Pass</td><td class="value">${v(d.multiSinglePass)}</td></tr>
    <tr><td class="label">Closed Chamber</td><td class="value">${v(d.closedChamber)}</td></tr>
  </table>

  <div class="section-title">TEST RESULTS - NDE</div>
  <table>
    <tr><td class="label">Visual Inspection</td><td class="value">${v(d.visualInspection)} - ${v(d.visualRemarks)}</td></tr>
    <tr><td class="label">PT / MPI Test</td><td class="value">${v(d.ptMpiTest)} - ${v(d.ptMpiRemarks)}</td></tr>
    <tr><td class="label">RT / UT Test</td><td class="value">${v(d.rtUtTest)} - ${v(d.rtUtRemarks)}</td></tr>
    <tr><td class="label">RT/UT Reference No.</td><td class="value">${v(d.rtUtReferenceNo)}</td></tr>
  </table>

  <div class="section-title">TEST RESULTS - BEND</div>
  <table>
    <tr><td class="label">Bend Test Type</td><td class="value">${v(d.bendTestType)}</td></tr>
    <tr><td class="label">Bend Test Result</td><td class="value">${v(d.bendTestResult)}</td></tr>
    <tr><td class="label">Former Diameter</td><td class="value">${v(d.bendTestFormerDiameter)}</td></tr>
    <tr><td class="label">Bend Angle</td><td class="value">${v(d.bendTestAngle)}</td></tr>
    <tr><td class="label">Specimen 1</td><td class="value">${v(d.bendSpecimen1)}</td></tr>
    <tr><td class="label">Specimen 2</td><td class="value">${v(d.bendSpecimen2)}</td></tr>
    <tr><td class="label">Specimen 3</td><td class="value">${v(d.bendSpecimen3)}</td></tr>
    <tr><td class="label">Specimen 4</td><td class="value">${v(d.bendSpecimen4)}</td></tr>
    <tr><td class="label">Bend Remarks</td><td class="value">${v(d.bendTestRemarks)}</td></tr>
  </table>

  <div class="section-title">TEST RESULTS - ADDITIONAL</div>
  <table>
    <tr><td class="label">Fracture Test</td><td class="value">${v(d.fractureTest)} - ${v(d.fractureRemarks)}</td></tr>
    <tr><td class="label">Macroscopic Exam</td><td class="value">${v(d.macroscopicExam)} - ${v(d.macroscopicRemarks)}</td></tr>
    <tr><td class="label">Hardness Test</td><td class="value">${v(d.hardnessTest)} - ${v(d.hardnessRemarks)}</td></tr>
    <tr><td class="label">Tensile Test</td><td class="value">${v(d.tensileTest)} - ${v(d.tensileRemarks)}</td></tr>
    <tr><td class="label">Other Tests</td><td class="value">${v(d.otherTests)} - ${v(d.otherRemarks)}</td></tr>
  </table>

  <div class="section-title">OVERALL RESULT</div>
  <table>
    <tr><td class="label">Overall Result</td><td class="value">${v(d.overallResult)}</td></tr>
    <tr><td class="label">Remarks</td><td class="value">${v(d.remarks)}</td></tr>
  </table>

  <div class="footer">
    <div class="signature-box"><div class="signature-line">Tested By: ${v(d.testedByName)}</div></div>
    <div class="signature-box"><div class="signature-line">Witnessed By: ${v(d.witnessedByName)}</div></div>
    <div class="signature-box"><div class="signature-line">Approved By: ${v(d.approvedByName)}</div></div>
  </div>
</body>
</html>`;

  if (Platform.OS === 'web') {
    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); win.focus(); setTimeout(() => win.print(), 500); }
  } else {
    const Print = await import('expo-print');
    await Print.printAsync({ html });
  }
}

// ─── Method Statement Print ────────────────────────────────────────

export async function printMethodStatement(d: Record<string, any>) {
  const e = escapeHtml;
  const v = (val: any) => val ? e(String(val)) : '&nbsp;';
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const parseJson = (val: any): any[] => {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') { try { return JSON.parse(val); } catch { return []; } }
    return [];
  };

  const nl2br = (val: any) => v(val).replace(/\n/g, '<br/>');

  const manpower = parseJson(d.manpower);
  const materials = parseJson(d.materials);
  const methodPreWork = parseJson(d.methodPreWork);
  const methodIsolation = parseJson(d.methodIsolation);
  const methodRemoval = parseJson(d.methodRemoval);
  const methodInstallation = parseJson(d.methodInstallation);
  const methodTesting = parseJson(d.methodTesting);
  const hazards = parseJson(d.hazards);
  const qualityActivities = parseJson(d.qualityActivities);
  const emergencyContacts = parseJson(d.emergencyContacts);

  const testingPreTest = d.testingPreTest || '';
  const testingPrep = d.testingPrep || '';
  const testingFilling = d.testingFilling || '';
  const testingPressurization = d.testingPressurization || '';
  const testingInspection = d.testingInspection || '';
  const testingAcceptance = d.testingAcceptance || '';
  const testingCompletion = d.testingCompletion || '';
  const testingRecom = d.testingRecom || '';

  const renderSteps = (steps: any[]) => steps.map((s: any) => `
    <li>
      <strong>${v(s.title)}</strong>
      <span>${v(s.description)}</span>
    </li>`).join('');

  const renderBullets = (text: any): string => {
    if (!text) return '';
    const str = typeof text === 'string' ? text : String(text);
    return str.split('\n').filter(Boolean).map((line: string) => `<li>${e(line)}</li>`).join('');
  };

  const renderOl = (text: any): string => {
    if (!text) return '';
    const str = typeof text === 'string' ? text : String(text);
    return str.split('\n').filter(Boolean).map((line: string) => `<li>${e(line)}</li>`).join('');
  };

  const manpowerHtml = manpower.length ? `
    <table class="data-table">
      <thead><tr><th>Designation</th><th>Qty</th><th>Responsibilities</th></tr></thead>
      <tbody>${manpower.map((r: any) => `<tr><td>${v(r.designation)}</td><td>${v(r.quantity)}</td><td>${v(r.responsibilities)}</td></tr>`).join('')}</tbody>
    </table>` : '';

  const materialsHtml = materials.length ? `
    <table class="data-table">
      <thead><tr><th>Material</th><th>Specification</th><th>Quantity</th></tr></thead>
      <tbody>${materials.map((r: any) => `<tr><td>${v(r.material)}</td><td>${v(r.specification)}</td><td>${v(r.quantity)}</td></tr>`).join('')}</tbody>
    </table>` : '';

  const hazardsHtml = hazards.length ? `
    <table class="data-table">
      <thead><tr><th>Activity</th><th>Hazard</th><th>Risk</th><th>Control Measures</th></tr></thead>
      <tbody>${hazards.map((r: any) => {
        const cls = r.risk === 'High' ? 'risk-high' : r.risk === 'Medium' ? 'risk-medium' : 'risk-low';
        return `<tr><td>${v(r.activity)}</td><td>${v(r.hazard)}</td><td><span class="${cls}">${v(r.risk)}</span></td><td>${v(r.controls)}</td></tr>`;
      }).join('')}</tbody>
    </table>` : '';

  const qualityHtml = qualityActivities.length ? `
    <table class="data-table">
      <thead><tr><th>Activity</th><th>Inspection Type</th><th>Acceptance Criteria</th><th>Documentation</th></tr></thead>
      <tbody>${qualityActivities.map((r: any) => `<tr><td>${v(r.activity)}</td><td>${v(r.type)}</td><td>${v(r.criteria)}</td><td>${v(r.doc)}</td></tr>`).join('')}</tbody>
    </table>` : '';

  const emergencyHtml = emergencyContacts.length ? `
    <table class="data-table">
      <thead><tr><th>Contact</th><th>Name</th><th>Phone Number</th></tr></thead>
      <tbody>${emergencyContacts.map((r: any) => `<tr><td>${v(r.contact)}</td><td>${v(r.name)}</td><td>${v(r.phone)}</td></tr>`).join('')}</tbody>
    </table>` : '';

  const holdPointsHtml = d.holdPoints ? d.holdPoints.split('\n').filter(Boolean).map((line: string) => `<div class="hold-point">${e(line)}</div>`).join('') : '';

  const testingStepsHtml = [
    { title: 'Pre-Test Inspection', desc: testingPreTest },
    { title: 'Test Preparation', desc: testingPrep },
    { title: 'Filling', desc: testingFilling },
    { title: 'Pressurization', desc: testingPressurization },
    { title: 'Inspection', desc: testingInspection },
    { title: 'Acceptance', desc: testingAcceptance },
    { title: 'Test Completion', desc: testingCompletion },
  ].filter(s => s.desc).map(s => `
    <li>
      <strong>${v(s.title)}</strong>
      <span>${v(s.desc)}</span>
    </li>`).join('');

  const testingRecomHtml = testingRecom ? testingRecom.split('\n').filter(Boolean).map((line: string) => `<li>${e(line)}</li>`).join('') : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Method Statement - ${e(d.scopeTitle || '')}</title>
  <style>
    @page { size: A4; margin: 15mm 18mm; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; font-size: 10px; color: #334155; line-height: 1.6; }
    .cover { page-break-after: always; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center; background: linear-gradient(160deg, #0f172a 0%, #1e293b 50%, #334155 100%); color: white; padding: 48px; text-align: center; position: relative; }
    .cover::before { content: ''; position: absolute; top: -50%; right: -20%; width: 500px; height: 500px; background: radial-gradient(circle, rgba(37,99,235,0.15) 0%, transparent 70%); border-radius: 50%; }
    .cover-label { font-size: 11px; font-weight: 600; letter-spacing: 3px; text-transform: uppercase; color: #3b82f6; margin-bottom: 14px; }
    .cover-title { font-size: 36px; font-weight: 800; margin-bottom: 12px; letter-spacing: -1px; line-height: 1.15; }
    .cover-divider { width: 56px; height: 3px; background: #2563eb; margin: 0 auto 32px; border-radius: 2px; }
    .cover-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; text-align: left; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 24px 28px; max-width: 560px; width: 100%; }
    .cover-meta-item { display: flex; justify-content: space-between; font-size: 12px; padding: 5px 0; }
    .cover-meta-label { color: #94a3b8; font-weight: 500; }
    .cover-meta-value { color: #e2e8f0; font-weight: 500; }
    .section { margin-bottom: 28px; }
    .section-title { font-size: 14px; font-weight: 700; color: #0f172a; margin-bottom: 6px; }
    .section-subline { width: 40px; height: 2.5px; background: #2563eb; border-radius: 2px; margin-bottom: 14px; }
    .subsection-title { font-size: 11px; font-weight: 600; color: #1e293b; margin: 18px 0 8px 0; padding-bottom: 5px; border-bottom: 1px solid #e2e8f0; }
    p { margin-bottom: 8px; font-size: 10px; line-height: 1.6; }
    .data-table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 9.5px; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden; }
    .data-table thead th { background: #0f172a; color: white; padding: 7px 8px; text-align: left; font-weight: 600; font-size: 8.5px; letter-spacing: 0.3px; text-transform: uppercase; }
    .data-table tbody td { padding: 6px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    .data-table tbody tr:last-child td { border-bottom: none; }
    .data-table tbody tr:nth-child(even) { background: #f8fafc; }
    .risk-high { color: #dc2626; font-weight: 700; font-size: 8.5px; text-transform: uppercase; background: #fef2f2; padding: 1px 5px; border-radius: 3px; }
    .risk-medium { color: #d97706; font-weight: 700; font-size: 8.5px; text-transform: uppercase; background: #fffbeb; padding: 1px 5px; border-radius: 3px; }
    .risk-low { color: #059669; font-weight: 700; font-size: 8.5px; text-transform: uppercase; background: #f0fdf4; padding: 1px 5px; border-radius: 3px; }
    .step-list { list-style: none; counter-reset: step-counter; padding: 0; }
    .step-list li { counter-increment: step-counter; margin-bottom: 8px; padding: 10px 12px 10px 44px; background: #fff; border-radius: 6px; border: 1px solid #e2e8f0; position: relative; }
    .step-list li::before { content: counter(step-counter); position: absolute; left: 10px; top: 50%; transform: translateY(-50%); width: 24px; height: 24px; background: #0f172a; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 10px; }
    .step-list li strong { color: #0f172a; font-weight: 600; font-size: 10px; display: block; margin-bottom: 2px; }
    .step-list li span { font-size: 9.5px; color: #334155; line-height: 1.5; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin: 10px 0; }
    .info-card { background: #fff; padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0; }
    .info-card h4 { color: #0f172a; margin-bottom: 6px; font-size: 10px; font-weight: 600; display: flex; align-items: center; gap: 6px; }
    .info-card h4::before { content: ''; width: 3px; height: 10px; background: #2563eb; border-radius: 2px; }
    .info-card ul { list-style: none; padding: 0; }
    .info-card ul li { padding: 2px 0; font-size: 9.5px; padding-left: 10px; position: relative; }
    .info-card ul li::before { content: '\\2022'; position: absolute; left: 0; color: #2563eb; font-weight: bold; }
    .checklist { list-style: none; padding: 0; }
    .checklist li { padding: 5px 8px; margin: 3px 0; padding-left: 26px; position: relative; background: #f8fafc; border-radius: 4px; font-size: 9.5px; }
    .checklist li::before { content: ''; position: absolute; left: 8px; top: 50%; transform: translateY(-50%); width: 11px; height: 11px; border: 1.5px solid #2563eb; border-radius: 3px; background: white; }
    .hold-point { background: #fff; border: 1px solid #e2e8f0; border-left: 3px solid #2563eb; border-radius: 0 6px 6px 0; padding: 8px 12px; margin: 6px 0; font-size: 9.5px; }
    .emergency-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; }
    .emergency-card h4 { font-size: 10px; font-weight: 700; color: #dc2626; margin-bottom: 6px; }
    .emergency-card ol { padding-left: 14px; font-size: 9.5px; line-height: 1.7; }
    .signature-block { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px; }
    .signature-item { border: 1.5px dashed #e2e8f0; padding: 14px; border-radius: 6px; text-align: center; background: #f8fafc; }
    .signature-item h4 { font-size: 9.5px; font-weight: 600; color: #0f172a; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
    .signature-line { border-bottom: 1.5px solid #334155; margin: 20px 0 6px 0; opacity: 0.4; }
    .signature-item p { font-size: 9px; margin: 2px 0; color: #64748b; }
    .signature-item p strong { color: #334155; font-weight: 500; }
    .doc-footer { text-align: center; margin-top: 28px; padding: 16px; border-top: 2px solid #0f172a; }
    .doc-footer p { color: #64748b; font-size: 9px; margin: 0; }
    .doc-footer strong { color: #0f172a; font-weight: 700; letter-spacing: 1px; }
    @media print {
      body { background: white; }
      .section { page-break-inside: auto; }
      .section-title { page-break-after: avoid; }
      .data-table, .step-list li, .info-card, .signature-item, .emergency-card { break-inside: avoid; }
    }
  </style>
</head>
<body>
<div class="cover">
  <div class="cover-label">METHOD STATEMENT</div>
  <div class="cover-title">${v(d.scopeTitle)}</div>
  <div class="cover-divider"></div>
  <div class="cover-meta">
    <div class="cover-meta-item"><span class="cover-meta-label">Project</span><span class="cover-meta-value">${v(d.project) || '[Project Name]'}</span></div>
    <div class="cover-meta-item"><span class="cover-meta-label">Location</span><span class="cover-meta-value">${v(d.location) || '[Mill Location]'}</span></div>
    <div class="cover-meta-item"><span class="cover-meta-label">Equipment</span><span class="cover-meta-value">${v(d.equipmentName) || '[Equipment]'}</span></div>
    <div class="cover-meta-item"><span class="cover-meta-label">Document No</span><span class="cover-meta-value">${v(d.docNo)}</span></div>
    <div class="cover-meta-item"><span class="cover-meta-label">Revision</span><span class="cover-meta-value">${v(d.revision)}</span></div>
    <div class="cover-meta-item"><span class="cover-meta-label">Date</span><span class="cover-meta-value">${v(d.date) || today}</span></div>
    <div class="cover-meta-item"><span class="cover-meta-label">Prepared by</span><span class="cover-meta-value">${v(d.preparedBy) || '[Name]'}</span></div>
    <div class="cover-meta-item"><span class="cover-meta-label">Approved by</span><span class="cover-meta-value">${v(d.approvedBy) || '[Name]'}</span></div>
  </div>
</div>

<div class="section">
  <div class="section-title">Table of Contents</div>
  <div class="section-subline"></div>
  <div class="info-grid" style="grid-template-columns: 1fr 1fr;">
    <div class="info-card">
      <h4>Sections</h4>
      <ul>
        <li>1. Scope and Purpose</li>
        <li>2. References and Applicable Documents</li>
        <li>3. Resources and Equipment</li>
        <li>4. Methodology and Work Sequence</li>
        <li>5. Health, Safety and Environment</li>
        <li>6. Quality Control and Inspection</li>
        <li>7. Testing and Commissioning</li>
        <li>8. Emergency Response Procedures</li>
        <li>9. Approvals and Sign-off</li>
      </ul>
    </div>
    <div class="info-card">
      <h4>Revision History</h4>
      <ul>
        <li><strong>Rev ${v(d.revision)}</strong> — ${v(d.date) || today}</li>
      </ul>
    </div>
  </div>
</div>

<div class="section">
  <div class="section-title">1. Scope and Purpose</div>
  <div class="section-subline"></div>
  <div class="subsection-title">1.1 Purpose</div>
  <p>${nl2br(d.scopePurpose)}</p>
  <div class="subsection-title">1.2 Scope of Work</div>
  <div class="info-grid" style="grid-template-columns: 1fr 1fr;">
    <div class="info-card">
      <h4>Included Activities</h4>
      <ul>${renderBullets(d.scopeIncluded)}</ul>
    </div>
    <div class="info-card">
      <h4>Excluded Activities</h4>
      <ul>${renderBullets(d.scopeExcluded)}</ul>
    </div>
  </div>
  <div class="subsection-title">1.3 Work Location</div>
  <p>${nl2br(d.scopeLocation)}</p>
</div>

<div class="section">
  <div class="section-title">2. References and Applicable Documents</div>
  <div class="section-subline"></div>
  <div class="info-grid" style="grid-template-columns: 1fr 1fr 1fr;">
    <div class="info-card">
      <h4>Industry Standards</h4>
      <ul>${renderBullets(d.refStandards)}</ul>
    </div>
    <div class="info-card">
      <h4>Project Documents</h4>
      <ul>${renderBullets(d.refProjectDocs)}</ul>
    </div>
    <div class="info-card">
      <h4>Drawings</h4>
      <ul>${renderBullets(d.refDrawings)}</ul>
    </div>
  </div>
</div>

<div class="section">
  <div class="section-title">3. Resources and Equipment</div>
  <div class="section-subline"></div>
  <div class="subsection-title">3.1 Manpower Requirements</div>
  ${manpowerHtml}
  <div class="subsection-title">3.2 Equipment and Tools</div>
  <div class="info-grid" style="grid-template-columns: 1fr 1fr 1fr;">
    <div class="info-card">
      <h4>Major Equipment</h4>
      <ul class="checklist">${renderBullets(d.majorEquipment)}</ul>
    </div>
    <div class="info-card">
      <h4>Hand Tools</h4>
      <ul class="checklist">${renderBullets(d.handTools)}</ul>
    </div>
    <div class="info-card">
      <h4>Safety Equipment</h4>
      <ul class="checklist">${renderBullets(d.safetyEquipment)}</ul>
    </div>
  </div>
  <div class="subsection-title">3.3 Materials</div>
  ${materialsHtml}
</div>

<div class="section">
  <div class="section-title">4. Methodology and Work Sequence</div>
  <div class="section-subline"></div>
  <div class="subsection-title">4.1 Pre-Work Preparation</div>
  <ol class="step-list">${renderSteps(methodPreWork)}</ol>
  <div class="subsection-title">4.2 Isolation and Lockout</div>
  <ol class="step-list">${renderSteps(methodIsolation)}</ol>
  <div class="subsection-title">4.3 Removal of Existing Liner Plates</div>
  <ol class="step-list">${renderSteps(methodRemoval)}</ol>
  <div class="subsection-title">4.4 Installation of New Liner Plates</div>
  <ol class="step-list">${renderSteps(methodInstallation)}</ol>
  <div class="subsection-title">4.5 Testing and Commissioning</div>
  <ol class="step-list">${renderSteps(methodTesting)}</ol>
</div>

<div class="section">
  <div class="section-title">5. Health, Safety and Environment</div>
  <div class="section-subline"></div>
  <div class="subsection-title">5.1 Hazard Identification and Risk Assessment</div>
  ${hazardsHtml}
  <div class="subsection-title">5.2 Personal Protective Equipment</div>
  <div class="info-grid" style="grid-template-columns: 1fr 1fr;">
    <div class="info-card">
      <h4>Mandatory PPE</h4>
      <ul>${renderBullets(d.mandatoryPPE)}</ul>
    </div>
    <div class="info-card">
      <h4>Task-Specific PPE</h4>
      <ul>${renderBullets(d.taskPPE)}</ul>
    </div>
  </div>
  <div class="subsection-title">5.3 Environmental Controls</div>
  <ul class="checklist">${renderBullets(d.envControls)}</ul>
</div>

<div class="section">
  <div class="section-title">6. Quality Control and Inspection</div>
  <div class="section-subline"></div>
  <div class="subsection-title">6.1 Inspection and Test Plan</div>
  ${qualityHtml}
  <div class="subsection-title">6.2 Hold Points</div>
  ${holdPointsHtml}
</div>

<div class="section">
  <div class="section-title">7. Testing and Commissioning</div>
  <div class="section-subline"></div>
  <div class="subsection-title">7.1 Hydrostatic Pressure Test</div>
  <ol class="step-list">${testingStepsHtml}</ol>
  <div class="subsection-title">7.2 Recommissioning Support</div>
  <ol class="step-list">${testingRecomHtml}</ol>
</div>

<div class="section">
  <div class="section-title">8. Emergency Response Procedures</div>
  <div class="section-subline"></div>
  <div class="subsection-title">8.1 Emergency Contacts</div>
  ${emergencyHtml}
  <div class="subsection-title">8.2 Emergency Procedures</div>
  <div class="info-grid">
    <div class="emergency-card">
      <h4>In Case of Fire</h4>
      <ol>${renderOl(d.fireProcedures)}</ol>
    </div>
    <div class="emergency-card">
      <h4>In Case of Injury</h4>
      <ol>${renderOl(d.injuryProcedures)}</ol>
    </div>
    <div class="emergency-card">
      <h4>Confined Space Rescue</h4>
      <ol>${renderOl(d.confinedSpaceRescue)}</ol>
    </div>
  </div>
</div>

<div class="section">
  <div class="section-title">9. Approvals and Sign-off</div>
  <div class="section-subline"></div>
  <p>By signing below, the signatories confirm that they have read, understood, and agree to comply with this Method Statement.</p>
  <div class="signature-block">
    <div class="signature-item">
      <h4>Prepared by</h4>
      <div class="signature-line"></div>
      <p><strong>Name:</strong> ${v(d.preparedName)}</p>
      <p><strong>Designation:</strong> ${v(d.preparedDesignation)}</p>
    </div>
    <div class="signature-item">
      <h4>Reviewed by</h4>
      <div class="signature-line"></div>
      <p><strong>Name:</strong> ${v(d.reviewedName)}</p>
      <p><strong>Designation:</strong> ${v(d.reviewedDesignation)}</p>
    </div>
    <div class="signature-item">
      <h4>Approved by</h4>
      <div class="signature-line"></div>
      <p><strong>Name:</strong> ${v(d.approvedName)}</p>
      <p><strong>Designation:</strong> ${v(d.approvedDesignation)}</p>
    </div>
    <div class="signature-item">
      <h4>Client Acceptance</h4>
      <div class="signature-line"></div>
      <p><strong>Name:</strong> ${v(d.clientName)}</p>
      <p><strong>Designation:</strong> ${v(d.clientDesignation)}</p>
    </div>
  </div>
  <div class="doc-footer">
    <p><strong>&mdash; END OF DOCUMENT &mdash;</strong></p>
    <p style="margin-top: 6px;">Document No: ${v(d.docNo)} | Revision: ${v(d.revision)}</p>
  </div>
</div>
</body>
</html>`;

  if (Platform.OS === 'web') {
    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); win.focus(); setTimeout(() => win.print(), 500); }
  } else {
    const Print = await import('expo-print');
    await Print.printAsync({ html });
  }
}
