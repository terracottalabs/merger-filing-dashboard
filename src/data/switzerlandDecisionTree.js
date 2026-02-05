// Switzerland Merger Control Decision Tree
// Based on: data/Europe/Switzerland_20260127.md

// Spacing constants for better readability
const VERTICAL_GAP = 250;
const HORIZONTAL_GAP = 450;
const CENTER_X = 600;

export const initialNodes = [
  // LEVEL 0: START NODE
  {
    id: 'start',
    type: 'start',
    position: { x: CENTER_X, y: 0 },
    data: {
      label: 'Switzerland Merger Control Assessment',
      description: 'Determine if Swiss merger control rules apply under the Cartel Act.',
    },
  },

  // LEVEL 1: REGIME TYPE
  {
    id: 'q1_regime_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Understanding the Swiss merger control regime',
      description: 'Mandatory regime enforced by ComCo.',
      details: `SWITZERLAND MERGER CONTROL:

REGIME TYPE: Mandatory

Legal Basis:
- Federal Act on Cartels (Cartel Act, CA)
- Ordinance on Control of Concentrations (MCO)

Authorities:
- Competition Commission (ComCo)
- ComCo's Chamber for Concentrations
- ComCo's Secretariat

Key Principle:
- Mandatory filing if thresholds met
- No voluntary filing if thresholds not met`,
    },
  },

  // LEVEL 2: THRESHOLD TYPE
  {
    id: 'q2_threshold_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Which threshold applies?',
      description: 'Turnover or dominance threshold.',
      details: `SWISS THRESHOLDS:

Turnover Thresholds (ALL must be met):
1. Combined worldwide >CHF 2 billion OR combined Swiss >CHF 500 million
2. At least 2 parties each >CHF 100 million in Switzerland

Dominance Threshold (Alternative):
- One party is dominant in Swiss market (final ComCo decision)
- AND merger concerns that market, adjacent market, or upstream/downstream market`,
    },
  },

  // LEVEL 3: TURNOVER THRESHOLDS
  {
    id: 'q3_combined_worldwide',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Combined worldwide >CHF 2B OR Swiss >CHF 500M?',
      description: 'Combined turnover threshold.',
      details: `COMBINED TURNOVER TEST:

Worldwide:
- Combined total >CHF 2 billion

OR

Switzerland:
- Combined total >CHF 500 million in Switzerland

Calculation:
- Based on most recent financial year
- Net turnover after VAT and intra-group deductions
- Includes all controlled entities`,
    },
  },

  {
    id: 'q4_individual_swiss',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 4 },
    data: {
      label: 'At least 2 parties >CHF 100M each in Switzerland?',
      description: 'Individual Swiss turnover threshold.',
      details: `INDIVIDUAL SWISS TURNOVER TEST:

Each of at least 2 undertakings must have:
- >CHF 100 million turnover in Switzerland

Special Rules:
- Insurance: Gross premiums written
- Banks: Sum of specific income categories

Both tests must be met:
1. Combined worldwide >CHF 2B OR Swiss >CHF 500M
2. Individual Swiss >CHF 100M for at least 2 parties`,
    },
  },

  // LEVEL 3: DOMINANCE THRESHOLD
  {
    id: 'q5_dominance',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Is one party dominant in a Swiss market?',
      description: 'Dominance threshold test.',
      details: `DOMINANCE THRESHOLD:

Requirements:
1. One undertaking has been held to be DOMINANT in a Swiss market
   - By final and non-appealable ComCo decision
   - Civil court judgments do not trigger this threshold

2. The merger concerns:
   - That dominant market, OR
   - An adjacent market, OR
   - An upstream or downstream market

Note: Many notifications filed based on this threshold (particularly media and telecom sectors)`,
    },
  },

  // NO FILING OUTCOME
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 5 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Swiss thresholds not met.',
      details: `The transaction does not meet Swiss merger control thresholds.

No mandatory filing required.

Note: No voluntary filing option available in Switzerland. However, parties may request guidance from ComCo's Secretariat if unclear whether thresholds are met.`,
    },
  },

  // LEVEL 4: CHANGE OF CONTROL
  {
    id: 'q6_change_of_control',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5.5 },
    data: {
      label: 'Does the transaction result in change of control?',
      description: 'Control = ability to exercise decisive influence.',
      details: `CHANGE OF CONTROL TEST:

Control means:
- Ability to exercise decisive influence on activities
- Through participation rights or other means

Methods of control:
- Ownership or right to use assets
- Rights/contracts conferring decisive influence on composition, voting, or decisions

Full-Function JV:
- Must perform all functions of independent business entity
- On permanent basis
- Same test as EU Merger Control Regulation`,
    },
  },

  // LEVEL 5: PRE-NOTIFICATION
  {
    id: 'q7_prenotification',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Will you engage in pre-notification consultations?',
      description: 'Pre-notification is highly recommended.',
      details: `PRE-NOTIFICATION PROCESS:

Highly Recommended:
- Submit draft notification to Secretariat
- Secretariat reviews within 2-3 weeks
- Indicates additional information required
- Generally only one round of pre-notification

Consequences of No Pre-Notification:
- Filing without pre-notification will generally be deemed incomplete
- Delays the process significantly`,
    },
  },

  // INFO: FILING FEES
  {
    id: 'info_filing_fees',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 6 },
    data: {
      label: 'Filing Fees',
      description: 'ComCo filing fees (time-based).',
      details: `FILING FEES:

Fee Structure:
- Time-based (not lump sum)
- Hourly rates: CHF 100-400 (depending on urgency/staff level)

Estimated Costs:
- Phase I: CHF 20,000-25,000 (average)
- Phase II: CHF 100,000 or more

Note: Fees apply to both Phase I and Phase II`,
      thresholds: [
        { condition: 'Phase I (average)', requirement: 'CHF 20,000-25,000' },
        { condition: 'Phase II', requirement: 'CHF 100,000+' },
      ],
    },
  },

  // INFO: TIMELINE
  {
    id: 'info_timeline',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 7.5 },
    data: {
      label: 'Review Timeline',
      description: 'ComCo review process and phases.',
      details: `REVIEW TIMELINE:

Pre-Notification:
- No formal deadline
- Generally 2-4 weeks

Completeness Assessment:
- Secretariat has 10 calendar days to assess completeness
- If incomplete, must declare within 10 days

Phase I:
- 1 month from receipt of complete notification
- Decision by Chamber of ComCo
- May declare unproblematic, approve with commitments, or open Phase II

Phase II:
- 4 months from notice of Phase II initiation
- Decision by ComCo
- May extend if:
  * Parties fail to provide information
  * Parties request extension`,
      thresholds: [
        { condition: 'Completeness check', requirement: '10 calendar days' },
        { condition: 'Phase I', requirement: '1 month' },
        { condition: 'Phase II', requirement: '4 months' },
      ],
    },
  },

  // INFO: GUN JUMPING
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 7.5 },
    data: {
      label: 'Gun-Jumping Rules',
      description: 'Implementation restrictions.',
      details: `GUN-JUMPING PROHIBITION:

Standstill Obligation:
- Implementation before clearance is PROHIBITED
- This applies even to public takeover bids
- Unlike EU: mere acquisition of shares = implementation

Derogation Possible:
- ComCo may grant permission for early implementation
- Valid reasons required (e.g., financial difficulties for target, public bid)

Penalties for Non-Compliance:
- Undertakings: Up to CHF 1 million
- Individuals: Up to CHF 20,000
- Legal consequence: Implementation is VOID`,
    },
  },

  // INFO: LANGUAGE
  {
    id: 'info_language',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 8.5 },
    data: {
      label: 'Language Requirements',
      description: 'Filing language rules.',
      details: `LANGUAGE REQUIREMENTS:

Filing Language:
- German, French, or Italian
- English NOT accepted

Annexes:
- May be filed in English

Documents:
- Transaction documents (English ok)
- Annual reports (English ok)
- Market studies (English ok)

Note: Form CO from EU notification often expected if also filing with European Commission`,
    },
  },

  // INFO: SUBSTANTIVE TEST
  {
    id: 'info_substantive_test',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Substantive Test',
      description: 'Competition assessment criteria.',
      details: `SUBSTANTIVE TEST:

Current Test: "Dominance-Plus"
- Merger prohibited only if:
  1. Creates/strengthens dominant position that could eliminate effective competition
  2. AND does not improve competition in another market to outweigh harm

High bar for prohibition

Proposed Amendment (under discussion):
- Introduction of SIEC test (Significant Impediment to Effective Competition)
- Would lower threshold for intervention
- Would allow intervention in "gap cases" (unilateral effects below dominance)

Factors Considered:
- Market structure
- Position of undertakings
- Financial/economic strength
- Competition from inside/outside Switzerland
- Barriers to entry
- Efficiencies`,
    },
  },

  // OUTCOME: FILING REQUIRED
  {
    id: 'outcome_filing_required',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 9 },
    data: {
      label: 'Filing Required with ComCo',
      status: 'warning',
      description: 'Mandatory notification to Competition Commission.',
      details: `File notification with ComCo Secretariat.

Pre-Notification: Highly recommended (2-3 weeks)
Completeness Check: 10 calendar days
Phase I: 1 month

Language: German, French, or Italian

Estimated Fees:
- Phase I: CHF 20,000-25,000

Key documents:
- Notification form (Merkblatt)
- Transaction documents
- Annual reports
- Power of attorney
- Market analysis (if available)`,
    },
  },
];

export const initialEdges = [
  // Start to regime type
  { id: 'e1', source: 'start', target: 'q1_regime_type', type: 'smoothstep' },

  // Regime type to threshold type
  { id: 'e2', source: 'q1_regime_type', target: 'q2_threshold_type', type: 'smoothstep' },

  // Threshold type branches
  { id: 'e3', source: 'q2_threshold_type', target: 'q3_combined_worldwide', label: 'Turnover', type: 'smoothstep' },
  { id: 'e4', source: 'q2_threshold_type', target: 'q5_dominance', label: 'Dominance', type: 'smoothstep' },

  // Combined worldwide
  { id: 'e5', source: 'q3_combined_worldwide', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },
  { id: 'e6', source: 'q3_combined_worldwide', target: 'q4_individual_swiss', label: 'Yes', type: 'smoothstep' },

  // Individual Swiss
  { id: 'e7', source: 'q4_individual_swiss', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },
  { id: 'e8', source: 'q4_individual_swiss', target: 'q6_change_of_control', label: '≥2 parties >CHF 100M', type: 'smoothstep' },

  // Dominance
  { id: 'e9', source: 'q5_dominance', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },
  { id: 'e10', source: 'q5_dominance', target: 'q6_change_of_control', label: 'Yes', type: 'smoothstep' },

  // Change of control to pre-notification
  { id: 'e11', source: 'q6_change_of_control', target: 'q7_prenotification', label: 'Yes', type: 'smoothstep' },

  // Pre-notification to outcome
  { id: 'e12', source: 'q7_prenotification', target: 'outcome_filing_required', type: 'smoothstep' },

  // Timeline
  { id: 'e13', source: 'outcome_filing_required', target: 'info_timeline', type: 'smoothstep' },

  // Gun jumping
  { id: 'e14', source: 'info_timeline', target: 'info_gun_jumping', type: 'smoothstep' },

  // Language
  { id: 'e15', source: 'outcome_filing_required', target: 'info_language', type: 'smoothstep' },

  // Substantive test
  { id: 'e16', source: 'outcome_filing_required', target: 'info_substantive_test', type: 'smoothstep' },

  // Filing fees
  { id: 'e17', source: 'q7_prenotification', target: 'info_filing_fees', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
