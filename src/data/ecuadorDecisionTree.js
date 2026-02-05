// Ecuador Merger Control Decision Tree
// Based on: data/South_America/Ecuador_20220921_new.md

const VERTICAL_GAP = 250;
const HORIZONTAL_GAP = 450;
const CENTER_X = 600;

export const initialNodes = [
  {
    id: 'start',
    type: 'start',
    position: { x: CENTER_X, y: 0 },
    data: {
      label: 'Ecuador Merger Control Assessment',
      description: 'Mandatory pre-merger filing under Ley Orgánica de Regulación y Control del Poder de Mercado (LORCPM), last amended May 2023.',
    },
  },

  // LEVEL 1: Turnover Threshold
  {
    id: 'q1_turnover',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Do the turnover thresholds apply?',
      description: 'Combined annual turnover in Ecuador exceeds the threshold set by the Regulatory Board.',
      details: `TURNOVER THRESHOLDS (either party meets):

General undertakings:
- 2024: Combined > USD 95 million
- 2023: Combined > USD 90 million
- Based on preceding fiscal year

Financial institutions/stock exchange:
- > USD 1.28 billion

Insurance/reinsurance:
- > USD 85.6 million

Note: Calculated based on turnover in Ecuador only.`,
      thresholds: [
        { condition: 'General (2024)', requirement: '> USD 95 million combined' },
        { condition: 'Financial institutions', requirement: '> USD 1.28 billion' },
        { condition: 'Insurance', requirement: '> USD 85.6 million' },
      ],
    },
  },

  {
    id: 'outcome_turnover_met',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.8, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Mandatory Filing Required',
      status: 'error',
      description: 'Turnover threshold met - notification mandatory.',
      details: `FILING OBLIGATION:
- Must notify within 8 calendar days of agreement conclusion
- Standstill obligation applies (cannot close before approval)
- Filing fee based on combined turnover (see fee schedule)`,
    },
  },

  // LEVEL 2: Market Share Threshold
  {
    id: 'q2_market_share',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does the market share threshold apply?',
      description: '30% market share test for concentrations involving same activity.',
      details: `MARKET SHARE THRESHOLD:

Applies when:
- Concentration involves operators in SAME economic activity
- Resulting market share >= 30% in Ecuador
- Regardless of whether transaction reinforces market share

Measured in relevant product market and geographic market (Ecuador).`,
    },
  },

  {
    id: 'outcome_market_share_met',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'Mandatory Filing Required',
      status: 'error',
      description: 'Market share threshold met (>=30%) - notification mandatory.',
      details: `FILING OBLIGATION:
- Must notify within 8 calendar days of agreement conclusion
- Standstill obligation applies (cannot close before approval)
- Applies even if turnover threshold not met`,
    },
  },

  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 2, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Transaction does not meet Ecuadorian merger control thresholds.',
      details: `Thresholds not met:
- Combined turnover below threshold
- Market share below 30%

No notification required to Superintendencia de Competencia Económica (SCE).`,
    },
  },

  // LEVEL 3: Timing and Procedure
  {
    id: 'info_timing',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.8, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'Filing Timeline',
      description: 'Strict deadlines apply.',
      details: `NOTIFICATION DEADLINE:
- Within 8 calendar days of agreement conclusion
- "Agreement conclusion" = when governing bodies accept terms
- No pre-notification consultation delays the deadline

STANDSTILL OBLIGATION:
- Transaction CANNOT be implemented before approval
- Gun-jumping is a serious offence (up to 12% turnover fine)`,
    },
  },

  // LEVEL 4: Filing Fee
  {
    id: 'info_filing_fee',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 4.2 },
    data: {
      label: 'Filing Fees',
      description: 'Fee based on combined turnover of participating undertakings.',
      details: `FILING FEE SCHEDULE (2021 base rate: USD 23,024.56):

| Combined Turnover | Fee |
|-------------------|-----|
| < USD 5 million | Half base rate (~USD 11,512) |
| USD 5M - 106M | Base rate (USD 23,024.56) |
| > USD 106 million | Double base rate (~USD 46,049) |`,
    },
  },

  // LEVEL 5: Review Process
  {
    id: 'info_review_process',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.2, y: VERTICAL_GAP * 4.2 },
    data: {
      label: 'Review Process',
      description: 'Two-phase investigation with possible extensions.',
      details: `REVIEW TIMELINE:

Phase I:
- Investigation: Up to 15 business days
- Commission resolution: 10 business days
- Total: Up to 25 business days

Phase II (if required):
- Investigation: Days 16-55
- Total: Up to 60 business days
- Possible extension: Additional 60 business days
- Possible suspension: 45 calendar days

Completeness check:
- Authority verifies notification within 5 business days
- May request additional information (10 business days to respond)`,
    },
  },

  // LEVEL 6: Gun-jumping
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 4.2 },
    data: {
      label: 'Gun-Jumping Sanctions',
      description: 'Severe penalties for early implementation or late filing.',
      details: `SANCTIONS (Article 79):

- Minor offence (late notification): Up to 8% of annual turnover
- Serious offence (closing without approval): Up to 10% of turnover
- Very serious offence (operating without authorization): Up to 12% of turnover

Additional measures:
- Divestment orders
- Corrective measures
- Cessation of control`,
    },
  },

  // LEVEL 7: Outcomes
  {
    id: 'outcome_approved',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.8, y: VERTICAL_GAP * 5.4 },
    data: {
      label: 'Transaction Approved',
      status: 'success',
      description: 'SCE approves the concentration.',
      details: `APPROVAL TYPES:
- Unconditional approval
- Approval with conditions/commitments
- Prohibition (if affects competition)

Commitments may be structural or behavioral.`,
    },
  },

  // Info: Foreign-to-foreign
  {
    id: 'info_foreign',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.8, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Foreign-to-Foreign Transactions',
      description: 'No exemption for foreign transactions.',
      details: `FOREIGN-TO-FOREIGN:
- No exemption applies
- All transactions meeting thresholds must file
- Applies regardless of where undertakings are registered
- Carve-out of Ecuadorian business may be accepted to allow closing elsewhere`,
    },
  },

  // Info: Regulated sectors
  {
    id: 'info_regulated_sectors',
    type: 'info',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Regulated Sectors',
      description: 'Additional approvals may be required.',
      details: `SECTORS REQUIRING ADDITIONAL CLEARANCE:
- Energy (all forms)
- Telecommunications
- Non-renewable natural resources
- Transport
- Hydrocarbons
- Biodiversity
- Genetic patrimony
- Radioelectric spectrum
- Water`,
    },
  },
];

export const initialEdges = [
  { id: 'e1', source: 'start', target: 'q1_turnover', type: 'smoothstep' },
  { id: 'e2', source: 'q1_turnover', target: 'outcome_turnover_met', label: 'Yes', type: 'smoothstep' },
  { id: 'e3', source: 'q1_turnover', target: 'q2_market_share', label: 'No', type: 'smoothstep' },
  { id: 'e4', source: 'q2_market_share', target: 'outcome_market_share_met', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_market_share', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },
  { id: 'e6', source: 'outcome_turnover_met', target: 'info_timing', type: 'smoothstep' },
  { id: 'e7', source: 'info_timing', target: 'info_filing_fee', type: 'smoothstep' },
  { id: 'e8', source: 'info_timing', target: 'info_review_process', type: 'smoothstep' },
  { id: 'e9', source: 'info_timing', target: 'info_gun_jumping', type: 'smoothstep' },
  { id: 'e10', source: 'info_filing_fee', target: 'outcome_approved', type: 'smoothstep' },
  { id: 'e11', source: 'info_review_process', target: 'outcome_approved', type: 'smoothstep' },
  { id: 'e12', source: 'outcome_market_share_met', target: 'info_timing', type: 'smoothstep' },
  { id: 'e13', source: 'q1_turnover', target: 'info_foreign', type: 'smoothstep' },
  { id: 'e14', source: 'outcome_approved', target: 'info_regulated_sectors', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
