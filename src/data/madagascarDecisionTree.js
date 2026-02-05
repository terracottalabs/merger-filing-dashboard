// Madagascar Merger Control Decision Tree
// Based on: Kimi_Agent/madagascar_merger_control_research.md

const VERTICAL_GAP = 250;
const HORIZONTAL_GAP = 450;
const CENTER_X = 600;

export const initialNodes = [
  {
    id: 'start',
    type: 'start',
    position: { x: CENTER_X, y: 0 },
    data: {
      label: 'Madagascar Merger Control Assessment',
      description: 'Dual regime: Domestic (Conseil de la Concurrence) and COMESA regional (CCCC) may apply.',
    },
  },

  // LEVEL 1: Madagascar Domestic Regime
  {
    id: 'q1_domestic_turnover',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Do Madagascar domestic thresholds apply?',
      description: 'A merger is notifiable in Madagascar if either threshold is met.',
      details: `DOMESTIC THRESHOLDS (either):

1. MARKET SHARE: Combined >30% of sales/purchases on national market

2. TURNOVER:
   - Combined annual turnover > MGA 10 billion (~USD 2.5M)
   - AND at least 2 parties each > MGA 2.5 billion

Note: Turnover = global turnover minus direct exports abroad.`,
      thresholds: [
        { condition: 'Market share', requirement: '> 30% combined' },
        { condition: 'Combined turnover', requirement: '> MGA 10 billion (~USD 2.5M)' },
        { condition: 'Individual turnover', requirement: '> MGA 2.5 billion each (2+ parties)' },
      ],
    },
  },

  {
    id: 'outcome_no_domestic',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP },
    data: {
      label: 'No Domestic Filing Required',
      status: 'success',
      description: 'Transaction does not meet Madagascar domestic thresholds.',
      details: `Domestic thresholds not met:
- Market share <= 30%
- Combined turnover <= MGA 10 billion

Check COMESA regional thresholds next.`,
    },
  },

  {
    id: 'outcome_mandatory_domestic',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Madagascar Filing Required',
      status: 'error',
      description: 'Mandatory notification to Conseil de la Concurrence.',
      details: `PRIOR AUTHORIZATION REQUIRED:
- Suspensory regime
- Cannot implement before approval
- Review period: 6 months (deemed approval if no decision)

Filing fee: 0.05% of annual turnover (no cap)
Penalty for non-compliance: 1% of annual turnover`,
    },
  },

  // LEVEL 2: COMESA Regional Regime
  {
    id: 'q2_comesa_dimension',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does COMESA regional dimension apply?',
      description: 'CCCC has jurisdiction if parties operate in 2+ COMESA Member States.',
      details: `COMESA MEMBER STATES (21):
Burundi, Comoros, DR Congo, Djibouti, Egypt, Eritrea, Eswatini, Ethiopia, Kenya, Libya, Madagascar, Malawi, Mauritius, Rwanda, Seychelles, Somalia, Sudan, Tunisia, Uganda, Zambia, Zimbabwe.

Jurisdiction test: At least one party must operate in 2+ Member States.`,
    },
  },

  {
    id: 'q3_comesa_thresholds',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'Do COMESA thresholds apply?',
      description: 'CCCC mandatory notification thresholds (as of December 2025).',
      details: `COMESA THRESHOLDS (either):

1. GENERAL:
   - Combined turnover/assets in Common Market >= COM$60M (USD 60M)
   - AND 2+ parties each >= COM$10M (USD 10M)

2. DIGITAL MARKET:
   - Transaction value >= COM$250M (USD 250M)
   - AND at least 1 party operates in 2+ Member States`,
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
    position: { x: CENTER_X + HORIZONTAL_GAP * 2, y: VERTICAL_GAP * 3.2 },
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
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 4.3 },
    data: {
      label: 'COMESA Filing Required',
      status: 'error',
      description: 'Mandatory notification to CCCC (Lilongwe, Malawi).',
      details: `PRIOR AUTHORIZATION REQUIRED:
- Suspensory regime (as of Dec 2025)
- Cannot implement before approval
- Review period: 120 calendar days
- "Stop the clock" applies for information requests

Filing fee: 0.1% of combined turnover/assets (capped at USD 300,000)
Digital mergers: 0.05% of transaction value (capped at USD 300,000)

Penalty: Up to 10% of annual COMESA-wide revenue`,
    },
  },

  // LEVEL 3: Dual Filing Info
  {
    id: 'info_dual_notification',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'Dual Notification Possible',
      description: 'Both domestic and COMESA filings may be required.',
      details: `The Conseil de la Concurrence has confirmed:
- Domestic notification does NOT preclude COMESA jurisdiction
- Both authorities may need to be notified if thresholds are met
- No formal cooperation agreement prevents parallel review

CCCC often seeks advice from Conseil de la Concurrence on Madagascar matters.`,
    },
  },

  {
    id: 'info_timelines',
    type: 'info',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5.1 },
    data: {
      label: 'Review Timelines',
      description: 'Comparison of review periods.',
      details: `MADAGASCAR DOMESTIC:
- Standard: 6 months from complete notification
- Deemed approval: Yes (if no decision issued)

COMESA (CCCC):
- Standard: 120 calendar days
- Stop the clock: Applies for information requests
- Deemed approval: No explicit provision`,
      thresholds: [
        { condition: 'Madagascar', requirement: '6 months' },
        { condition: 'COMESA', requirement: '120 days' },
      ],
    },
  },

  {
    id: 'info_ohada',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'OHADA Membership',
      description: 'Madagascar is an OHADA member state.',
      details: `OHADA (Organisation pour l'Harmonisation en Afrique du Droit des Affaires):
- Uniform Act on Competition focuses on anti-competitive practices
- Does NOT include comprehensive merger control provisions
- Madagascar domestic regime operates independently of OHADA`,
    },
  },

  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 6.2 },
    data: {
      label: 'Transaction Cleared',
      status: 'success',
      description: 'All required approvals obtained.',
    },
  },
];

export const initialEdges = [
  { id: 'e1', source: 'start', target: 'q1_domestic_turnover', type: 'smoothstep' },
  { id: 'e2', source: 'q1_domestic_turnover', target: 'outcome_no_domestic', label: 'No', type: 'smoothstep' },
  { id: 'e3', source: 'q1_domestic_turnover', target: 'outcome_mandatory_domestic', label: 'Yes', type: 'smoothstep' },
  { id: 'e4', source: 'outcome_no_domestic', target: 'q2_comesa_dimension', type: 'smoothstep' },
  { id: 'e5', source: 'q2_comesa_dimension', target: 'q3_comesa_thresholds', label: 'Yes', type: 'smoothstep' },
  { id: 'e6', source: 'q2_comesa_dimension', target: 'outcome_no_comesa', label: 'No', type: 'smoothstep' },
  { id: 'e7', source: 'q3_comesa_thresholds', target: 'outcome_mandatory_comesa', label: 'Yes', type: 'smoothstep' },
  { id: 'e8', source: 'q3_comesa_thresholds', target: 'outcome_no_comesa', label: 'No', type: 'smoothstep' },
  { id: 'e9', source: 'outcome_mandatory_domestic', target: 'info_dual_notification', type: 'smoothstep' },
  { id: 'e10', source: 'outcome_mandatory_comesa', target: 'info_timelines', type: 'smoothstep' },
  { id: 'e11', source: 'outcome_mandatory_domestic', target: 'info_timelines', type: 'smoothstep' },
  { id: 'e12', source: 'info_timelines', target: 'outcome_cleared', type: 'smoothstep' },
  { id: 'e13', source: 'q1_domestic_turnover', target: 'info_ohada', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
