// Zambia Merger Control Decision Tree
// Based on: Kimi_Agent/zambia_merger_control_report.md

const VERTICAL_GAP = 250;
const HORIZONTAL_GAP = 450;
const CENTER_X = 600;

export const initialNodes = [
  {
    id: 'start',
    type: 'start',
    position: { x: CENTER_X, y: 0 },
    data: {
      label: 'Zambia Merger Control Assessment',
      description: 'Dual regime: Domestic (CCPC) and COMESA regional (CCCC) may apply.',
    },
  },

  // LEVEL 1: Local Nexus Test
  {
    id: 'q1_local_nexus',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Does the transaction have a local nexus in Zambia?',
      description: 'Foreign-to-foreign mergers are caught if they have a local nexus.',
      details: 'LOCAL NEXUS TEST (Foreign-to-Foreign Mergers):\n\n1. SUBSIDIARY TEST:\n   - Target has a subsidiary domiciled in Zambia\n\n2. EXPORT SALES TEST:\n   - Export sales into Zambia constitute at least 10%\n     of the target\'s total sales over preceding 3 years\n\nDOMESTIC TRANSACTIONS:\n- Automatically have local nexus if parties/assets in Zambia',
    },
  },

  {
    id: 'outcome_no_jurisdiction',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP },
    data: {
      label: 'No CCPC Jurisdiction',
      status: 'success',
      description: 'No local nexus - Zambia domestic regime does not apply.',
      details: 'CCPC jurisdiction requires:\n- Local nexus in Zambia (subsidiary or 10% export sales)\n\nCheck COMESA regional regime next.',
    },
  },

  // LEVEL 2: Domestic Thresholds
  {
    id: 'q2_domestic_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Do CCPC domestic thresholds apply?',
      description: 'Mandatory notification if threshold met.',
      details: 'CURRENT THRESHOLD (as of April 2024):\n\nZMW 40 million\n(approximately USD 1.38 million / 100 million fee units)\n\nTEST: Combined Zambian turnover OR combined gross value\nof Zambian assets (whichever is higher) of acquirer and\ntarget in relevant markets.\n\nHISTORICAL THRESHOLDS:\n- Until 31 Dec 2022: ZMW 15 million (~USD 860,000)\n- Jan 2023 - April 2024: ZMW 30 million (~USD 1.72M)',
      thresholds: [
        { condition: 'Combined Zambian turnover/assets', requirement: '> ZMW 40 million (~USD 1.38M)' },
      ],
    },
  },

  {
    id: 'outcome_no_domestic_filing',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'No Domestic Filing Required',
      status: 'success',
      description: 'Below CCPC notification thresholds.',
      details: 'Combined Zambian turnover/assets < ZMW 40 million.\n\nNo mandatory filing to CCPC required.',
    },
  },

  {
    id: 'outcome_mandatory_domestic',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'CCPC Filing Required',
      status: 'error',
      description: 'Mandatory notification to Competition and Consumer Protection Commission (CCPC).',
      details: 'PRIOR AUTHORIZATION REQUIRED:\n- Suspensory regime\n- Cannot implement before approval\n\nREVIEW TIMELINE:\n- Standard: 90 days from application\n- Extension: Up to 30 additional days (with 14 days notice)\n- Interim approval: Possible within 45 days if no competition concerns\n- Deemed approval: If CCPC fails to decide within statutory period\n\nFILING FEE:\n- 0.1% of combined annual turnover or assets in Zambia\n- Subject to min/max caps per regulations\n\nFORMS:\n- Form I: Application for authorization\n- Form III: Negative clearance application',
    },
  },

  // LEVEL 3: COMESA Regional Regime
  {
    id: 'q3_comesa_dimension',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'Does COMESA regional dimension apply?',
      description: 'CCCC has jurisdiction if parties operate in 2+ COMESA Member States.',
      details: 'COMESA MEMBER STATES (21):\nBurundi, Comoros, DR Congo, Djibouti, Egypt, Eritrea, Eswatini, Ethiopia, Kenya, Libya, Madagascar, Malawi, Mauritius, Rwanda, Seychelles, Somalia, Sudan, Tunisia, Uganda, Zambia, Zimbabwe.\n\nJurisdiction test: At least one party must operate in 2+ Member States.\n\nCCPC has Cooperation Framework Agreement with CCC.',
    },
  },

  {
    id: 'q4_comesa_thresholds',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 4.3 },
    data: {
      label: 'Do COMESA thresholds apply?',
      description: 'CCCC mandatory notification thresholds (as of December 2025).',
      details: 'COMESA THRESHOLDS (either):\n\n1. GENERAL:\n   - Combined turnover/assets in Common Market >= COM$60M (USD 60M)\n   - AND 2+ parties each >= COM$10M (USD 10M)\n\n2. DIGITAL MARKET:\n   - Transaction value >= COM$250M (USD 250M)\n   - AND at least 1 party operates in 2+ Member States',
      thresholds: [
        { condition: 'Combined turnover/assets', requirement: '> USD 60M' },
        { condition: 'Individual (2+ parties)', requirement: '> USD 10M each' },
        { condition: 'Digital transactions', requirement: '> USD 250M value' },
      ],
    },
  },

  {
    id: 'outcome_no_comesa',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 2, y: VERTICAL_GAP * 4.3 },
    data: {
      label: 'No COMESA Filing Required',
      status: 'success',
      description: 'Below COMESA thresholds or no regional dimension.',
      details: 'CCCC notification not required.',
    },
  },

  {
    id: 'outcome_mandatory_comesa',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 5.4 },
    data: {
      label: 'COMESA Filing Required',
      status: 'error',
      description: 'Mandatory notification to CCCC (Lilongwe, Malawi).',
      details: 'PRIOR AUTHORIZATION REQUIRED:\n- Suspensory regime (as of Dec 2025)\n- Cannot implement before approval\n- Review period: 120 calendar days\n- "Stop the clock" applies for information requests\n\nFiling fee: 0.1% of combined turnover/assets (capped at USD 300,000)\nDigital mergers: 0.05% of transaction value (capped at USD 300,000)\n\nPenalty: Up to 10% of annual COMESA-wide revenue',
    },
  },

  // Info nodes
  {
    id: 'info_ccpc_contact',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'CCPC Contact Information',
      description: 'Competition and Consumer Protection Commission.',
      details: 'Address: Plot 3827 Parliament Road, Olympia Park, Lusaka\nPhone: +260 211 232 657 | +260 211 222 787\nToll Free: 5678\nEmail: zcomp@ccpc.org.zm\nWebsite: www.ccpc.org.zm\n\nRegional Offices: Lusaka, Kitwe, Chipata, Solwezi, Livingstone, Mongu, Chinsali, Mansa, Kabwe',
    },
  },

  {
    id: 'info_penalties',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 4.3 },
    data: {
      label: 'Penalties for Non-Compliance',
      description: 'Sanctions under Competition and Consumer Protection Act.',
      details: 'MAXIMUM PENALTIES:\n\n- Implementing merger without approval: Up to 10% of annual turnover\n- Implementing rejected merger: Up to 10% of annual turnover\n- Submitting incorrect information: Revocation + up to 10% fine\n- Failure to comply with conditions: Up to 10% fine + possible revocation\n\nAPPEALS:\n- Competition and Consumer Protection Tribunal (CCPT)\n- Court of Appeal (final appellate court)',
    },
  },

  {
    id: 'info_timelines',
    type: 'info',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6.2 },
    data: {
      label: 'Review Timelines Comparison',
      description: 'Comparison of review periods across regimes.',
      details: 'CCPC (Domestic):\n- Standard: 90 days\n- Extension: +30 days\n- Interim approval: Possible within 45 days\n- Deemed approval: Yes (if no decision)\n\nCOMESA (CCCC):\n- Standard: 120 calendar days\n- Stop-the-clock: Applies\n- Deemed approval: No explicit provision',
      thresholds: [
        { condition: 'CCPC Standard', requirement: '90-120 days' },
        { condition: 'CCPC Interim', requirement: '~45 days' },
        { condition: 'COMESA', requirement: '120 days' },
      ],
    },
  },

  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 7.2 },
    data: {
      label: 'Transaction Cleared',
      status: 'success',
      description: 'All required approvals obtained.',
    },
  },
];

export const initialEdges = [
  { id: 'e1', source: 'start', target: 'q1_local_nexus', type: 'smoothstep' },
  { id: 'e2', source: 'q1_local_nexus', target: 'outcome_no_jurisdiction', label: 'No', type: 'smoothstep' },
  { id: 'e3', source: 'q1_local_nexus', target: 'q2_domestic_thresholds', label: 'Yes', type: 'smoothstep' },
  { id: 'e4', source: 'q2_domestic_thresholds', target: 'outcome_no_domestic_filing', label: 'No', type: 'smoothstep' },
  { id: 'e5', source: 'q2_domestic_thresholds', target: 'outcome_mandatory_domestic', label: 'Yes', type: 'smoothstep' },
  { id: 'e6', source: 'q2_domestic_thresholds', target: 'info_ccpc_contact', type: 'smoothstep' },
  { id: 'e7', source: 'outcome_mandatory_domestic', target: 'q3_comesa_dimension', type: 'smoothstep' },
  { id: 'e8', source: 'outcome_no_domestic_filing', target: 'q3_comesa_dimension', type: 'smoothstep' },
  { id: 'e9', source: 'outcome_no_jurisdiction', target: 'q3_comesa_dimension', type: 'smoothstep' },
  { id: 'e10', source: 'q3_comesa_dimension', target: 'q4_comesa_thresholds', label: 'Yes', type: 'smoothstep' },
  { id: 'e11', source: 'q3_comesa_dimension', target: 'outcome_no_comesa', label: 'No', type: 'smoothstep' },
  { id: 'e12', source: 'q4_comesa_thresholds', target: 'outcome_mandatory_comesa', label: 'Yes', type: 'smoothstep' },
  { id: 'e13', source: 'q4_comesa_thresholds', target: 'outcome_no_comesa', label: 'No', type: 'smoothstep' },
  { id: 'e14', source: 'outcome_mandatory_comesa', target: 'info_penalties', type: 'smoothstep' },
  { id: 'e15', source: 'outcome_mandatory_domestic', target: 'info_penalties', type: 'smoothstep' },
  { id: 'e16', source: 'info_penalties', target: 'info_timelines', type: 'smoothstep' },
  { id: 'e17', source: 'outcome_no_comesa', target: 'info_timelines', type: 'smoothstep' },
  { id: 'e18', source: 'outcome_no_domestic_filing', target: 'info_timelines', type: 'smoothstep' },
  { id: 'e19', source: 'info_timelines', target: 'outcome_cleared', type: 'smoothstep' },
  { id: 'e20', source: 'outcome_mandatory_comesa', target: 'info_timelines', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
