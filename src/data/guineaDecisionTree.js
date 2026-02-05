// Guinea Merger Control Decision Tree
// Based on: Kimi_Agent/guinea_merger_control_research.md

const VERTICAL_GAP = 250;
const HORIZONTAL_GAP = 450;
const CENTER_X = 600;

export const initialNodes = [
  {
    id: 'start',
    type: 'start',
    position: { x: CENTER_X, y: 0 },
    data: {
      label: 'Guinea Merger Control Assessment',
      description: 'Guinea has NO domestic merger control, but ERCA (ECOWAS) regional rules may apply.',
    },
  },

  {
    id: 'q1_domestic',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Is this a purely domestic Guinea transaction?',
      description: 'Guinea has NO domestic merger control regime.',
      details: 'NO DOMESTIC REGIME:\n- Guinea lacks dedicated competition authority\n- No domestic merger control filings required\n- National Consultative Committee is advisory only\n\nOHADA corporate law applies for procedures, not competition review.',
    },
  },

  {
    id: 'outcome_no_domestic',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 1.5 },
    data: {
      label: 'No Domestic Filing Required',
      status: 'success',
      description: 'Guinea has no domestic merger control.',
      details: 'Purely domestic Guinea transactions:\n- No competition authority notification\n- Follow OHADA corporate procedures\n- Sector approvals may still apply (banking, telecom, mining)',
    },
  },

  {
    id: 'q2_regional',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2.2 },
    data: {
      label: 'Does the transaction have ECOWAS regional dimension?',
      description: 'ERCA applies to cross-border transactions affecting multiple ECOWAS states.',
      details: 'ERCA JURISDICTION:\n- Parties operate in 2+ ECOWAS Member States\n- Regional dimension required\n- One-stop shop for ECOWAS\n\nECOWAS members: Benin, Burkina Faso, Cape Verde, Côte d\'Ivoire, Gambia, Ghana, Guinea, Guinea-Bissau, Liberia, Mali, Niger, Nigeria, Senegal, Sierra Leone, Togo.',
    },
  },

  {
    id: 'outcome_no_regional',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2.2 },
    data: {
      label: 'No ERCA Filing Required',
      status: 'success',
      description: 'No regional dimension - ERCA does not apply.',
      details: 'Transaction lacks ECOWAS cross-border element.\n\nNote: Check sector-specific requirements (banking, telecom, mining).',
    },
  },

  {
    id: 'q3_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'Do ERCA thresholds apply?',
      description: 'ERCA mandatory notification thresholds (as of October 2024).',
      details: 'ERCA THRESHOLDS (one must be met):\n\n1. Combined aggregate turnover in ECOWAS > UA 20 million (~USD 26.5M)\n\n2. Individual turnover of at least 2 parties > UA 5 million each (~USD 6.56M)\n\nUA = Unit of Account (ECOWAS currency unit)',
      thresholds: [
        { condition: 'Combined ECOWAS turnover', requirement: '> UA 20 million (~USD 26.5M)' },
        { condition: 'Individual ECOWAS (2+ parties)', requirement: '> UA 5 million each (~USD 6.56M)' },
      ],
    },
  },

  {
    id: 'outcome_no_threshold',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'No ERCA Filing Required',
      status: 'success',
      description: 'Below ERCA thresholds.',
      details: 'Transaction does not meet ERCA notification thresholds.',
    },
  },

  {
    id: 'outcome_mandatory_ercta',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.3 },
    data: {
      label: 'ERCA Filing Required',
      status: 'error',
      description: 'Mandatory notification to ECOWAS Regional Competition Authority.',
      details: 'PRIOR AUTHORIZATION REQUIRED:\n- Suspensory regime\n- Cannot implement before approval\n\nFiling fee: 0.1% of combined ECOWAS turnover/assets (no cap)\nLanguages: English, French, or Portuguese',
    },
  },

  {
    id: 'info_ercta_timeline',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 5.1 },
    data: {
      label: 'ERCA Review Timeline',
      description: 'ERCA merger review process.',
      details: 'Phase 1: 30 working days\nPhase 2: Additional time if required\nMaximum: 60 working days + 30-day extension\n\nSuspensory: Cannot close before approval',
      thresholds: [
        { condition: 'Phase 1', requirement: '30 working days' },
        { condition: 'Maximum', requirement: '90 working days' },
      ],
    },
  },

  {
    id: 'info_sector_approvals',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 5.1 },
    data: {
      label: 'Sector-Specific Approvals',
      description: 'Additional approvals may be required.',
      details: 'BANKING:\n- Banque Centrale de la République de Guinée (BCRG)\n\nTELECOM:\n- Autorité de Régulation des Postes et Télécommunications (ARPT)\n\nMINING:\n- Ministry of Mines and Geology',
    },
  },

  {
    id: 'info_ohada',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 3.8 },
    data: {
      label: 'OHADA Corporate Framework',
      description: 'OHADA law governs corporate merger procedures.',
      details: 'AUSCGIE (Uniform Act on Commercial Companies):\n- Governs corporate merger procedures\n- Shareholder protections\n- Creditor rights\n\nNote: OHADA does NOT include competition review.',
    },
  },

  {
    id: 'outcome_ercta_cleared',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6.2 },
    data: {
      label: 'ERCA Clearance',
      status: 'success',
      description: 'Transaction authorized by ERCA.',
    },
  },
];

export const initialEdges = [
  { id: 'e1', source: 'start', target: 'q1_domestic', type: 'smoothstep' },
  { id: 'e2', source: 'q1_domestic', target: 'outcome_no_domestic', label: 'Yes (Guinea only)', type: 'smoothstep' },
  { id: 'e3', source: 'q1_domestic', target: 'q2_regional', label: 'Cross-border', type: 'smoothstep' },
  { id: 'e4', source: 'q2_regional', target: 'outcome_no_regional', label: 'No', type: 'smoothstep' },
  { id: 'e5', source: 'q2_regional', target: 'q3_thresholds', label: 'Yes', type: 'smoothstep' },
  { id: 'e6', source: 'q3_thresholds', target: 'outcome_no_threshold', label: 'No', type: 'smoothstep' },
  { id: 'e7', source: 'q3_thresholds', target: 'outcome_mandatory_ercta', label: 'Yes', type: 'smoothstep' },
  { id: 'e8', source: 'outcome_mandatory_ercta', target: 'info_ercta_timeline', type: 'smoothstep' },
  { id: 'e9', source: 'outcome_mandatory_ercta', target: 'info_sector_approvals', type: 'smoothstep' },
  { id: 'e10', source: 'info_ercta_timeline', target: 'outcome_ercta_cleared', type: 'smoothstep' },
  { id: 'e11', source: 'q1_domestic', target: 'info_ohada', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
