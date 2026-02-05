// Spain Merger Control Decision Tree
// Based on: data/Europe/Spain_20260106.md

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
      label: 'Spain Merger Control Assessment',
      description: 'Determine if Spanish merger control rules apply under the LDC.',
    },
  },

  // LEVEL 1: REGIME TYPE
  {
    id: 'q1_regime_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Understanding the Spanish merger control regime',
      description: 'Mandatory regime enforced by CNMC.',
      details: `SPAIN MERGER CONTROL:

REGIME TYPE: Mandatory

Law for the Defense of Competition (LDC):
- Sets out merger control rules
- Enforced by National Commission for Markets and Competition (CNMC)

Key Principle:
- If thresholds met, filing is MANDATORY (no exceptions)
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
      description: 'Turnover or market share thresholds.',
      details: `SPANISH THRESHOLDS:

Turnover Thresholds:
- Combined >EUR 240 million in Spain
- AND each of at least 2 parties >EUR 60 million in Spain

Market Share Threshold:
- Acquisition/increase of 30%+ share in relevant market in Spain
- De minimis exemption: Target <EUR 10M AND combined/individual <50%`,
    },
  },

  // LEVEL 3: TURNOVER THRESHOLDS
  {
    id: 'q3_combined_turnover',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Combined turnover >EUR 240M in Spain?',
      description: 'Aggregate Spanish turnover of all participants.',
      details: `COMBINED TURNOVER TEST:

Combined aggregate turnover in Spain:
- Must be >EUR 240 million in last financial year
- Based on net revenue from ordinary activities
- After VAT and intra-group deductions

Includes:
- All participating undertakings
- Their controlled entities`,
    },
  },

  {
    id: 'q4_individual_turnover',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 4 },
    data: {
      label: 'At least 2 parties >EUR 60M each in Spain?',
      description: 'Individual Spanish turnover threshold.',
      details: `INDIVIDUAL TURNOVER TEST:

Each of at least 2 undertakings must have:
- >EUR 60 million turnover in Spain
- In the last financial year

Both tests must be met:
1. Combined >EUR 240M (YES)
2. Individual >EUR 60M for at least 2 parties`,
    },
  },

  // LEVEL 3: MARKET SHARE THRESHOLD
  {
    id: 'q5_market_share',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Will the transaction result in 30%+ market share in Spain?',
      description: 'Market share threshold test.',
      details: `MARKET SHARE THRESHOLD:

Trigger:
- Acquisition/increase of 30%+ share in relevant market in Spain

De Minimis Exemption:
- Target turnover in Spain <EUR 10 million
- AND combined/individual market share <50% in any affected market

Note: Can be triggered by target alone if target has 30%+ market share`,
    },
  },

  // NO FILING OUTCOMES
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Spanish thresholds not met.',
      details: `The transaction does not meet Spanish merger control thresholds.

No mandatory filing required.

Note: No voluntary filing option available in Spain.`,
    },
  },

  // LEVEL 4: CHANGE OF CONTROL
  {
    id: 'q6_change_of_control',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5 },
    data: {
      label: 'Does the transaction result in a change of control?',
      description: 'Control = ability to exercise decisive influence.',
      details: `CHANGE OF CONTROL TEST:

Control means:
- Rights or means conferring decisive influence
- Property rights or rights to use assets
- Rights affecting composition/voting of organs

Full-function JV Test:
- JV must perform functions of autonomous economic entity
- On a lasting basis
- Must have own management, resources, operations`,
    },
  },

  // LEVEL 5: FILING PROCEDURE
  {
    id: 'q7_procedure_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6 },
    data: {
      label: 'Which notification procedure applies?',
      description: 'Simplified vs normal procedure.',
      details: `FILING PROCEDURES:

Simplified Procedure:
- No same or vertically related markets
- Combined market share <15% (same market)
- Or combined 15-30% with increment <2%
- Vertical: Neither party >25% on connected markets
- Acquisition of sole control from joint control
- JV with no/marginal activities in Spain (<EUR 6M)

Normal Procedure:
- All other cases
- CNMC may request normal form even if simplified criteria met`,
    },
  },

  // INFO: FILING FEES
  {
    id: 'info_filing_fees',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 5.5 },
    data: {
      label: 'Filing Fees',
      description: 'CNMC filing fees.',
      details: `FILING FEES:

Simplified Procedure:
- Fixed: EUR 1,576.51

Normal Procedure (based on combined turnover):
- ≤EUR 240M: EUR 5,502.15
- EUR 240M-480M: EUR 11,004.31
- EUR 480M-3B: EUR 22,008.62
- >EUR 3B: EUR 43,944 + EUR 11,004.31 per additional EUR 3B
- Maximum: EUR 109,806`,
      thresholds: [
        { condition: 'Simplified', requirement: 'EUR 1,576.51' },
        { condition: '≤EUR 240M combined', requirement: 'EUR 5,502.15' },
        { condition: '>EUR 3B combined', requirement: 'EUR 43,944+' },
      ],
    },
  },

  // INFO: TIMELINE
  {
    id: 'info_timeline',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Review Timeline',
      description: 'CNMC review process and phases.',
      details: `REVIEW TIMELINE:

Phase I:
- Standard: 1 month from complete notification
- Simplified: 15 working days (if pre-notification submitted)
- Silent approval if no decision by deadline

Phase II (if competition concerns):
- 3 months from initiation
- Extensions possible for information requests
- +10 working days if remedies offered in Phase I
- +15 working days if remedies offered in Phase II

Phase III (Ministry/Council of Ministers):
- 15 working days for Ministry to request review
- 1 month for Council of Ministers to decide`,
      thresholds: [
        { condition: 'Phase I (simplified)', requirement: '15 working days' },
        { condition: 'Phase I (standard)', requirement: '1 month' },
        { condition: 'Phase II', requirement: '3 months' },
      ],
    },
  },

  // INFO: GUN JUMPING
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Gun-Jumping Rules',
      description: 'Implementation restrictions.',
      details: `GUN-JUMPING PROHIBITION:

Standstill Obligation:
- Implementation before approval is PROHIBITED
- No "carve-out" of Spain permitted

Public Takeover Bids Exception:
- May implement before approval IF:
  * Notify within 5 days of announcing bid
  * Do not exercise voting rights OR
  * Exercise only based on dispensation or to safeguard value

Penalties:
- Up to 5% of worldwide turnover
- CNMC may order break-up or other measures`,
    },
  },

  // INFO: FDI SCREENING
  {
    id: 'info_fdi',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Foreign Investment Screening',
      description: 'Additional FDI authorization may be required.',
      details: `FOREIGN DIRECT INVESTMENT SCREENING:

General FDI Screening:
- Required for investments in strategic sectors
- 10%+ stake or decisive influence
- Non-EU/EFTA investors (or EU with non-EU beneficial owner)
- Value >EUR 1M (EUR 5M for simplified procedure)

Strategic Sectors:
- Critical infrastructure
- Critical technologies
- Energy supply
- Sensitive data
- Media

Defence Screening:
- Activities related to Spanish National Defence
- Lower thresholds apply

Timeline: 3 months (from 1 Sept 2023)`,
    },
  },

  // OUTCOMES
  {
    id: 'outcome_simplified',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 8.5 },
    data: {
      label: 'Simplified Procedure Filing Required',
      status: 'warning',
      description: 'File using simplified notification form.',
      details: `File simplified notification with CNMC.

Fee: EUR 1,576.51
Timeline: 15 working days (if pre-notified)

Language: Spanish

Key documents:
- Transaction agreements
- Annual reports
- Proof of payment`,
    },
  },

  {
    id: 'outcome_normal',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 8.5 },
    data: {
      label: 'Normal Procedure Filing Required',
      status: 'warning',
      description: 'File using ordinary notification form.',
      details: `File ordinary notification with CNMC.

Fee: EUR 5,502.15 to EUR 109,806 (based on turnover)
Timeline: 1 month (Phase I)

Language: Spanish

Key documents:
- Detailed notification form
- Transaction agreements
- Market analysis
- Annual reports
- Powers of attorney`,
    },
  },
];

export const initialEdges = [
  // Start to regime type
  { id: 'e1', source: 'start', target: 'q1_regime_type', type: 'smoothstep' },

  // Regime type to threshold type
  { id: 'e2', source: 'q1_regime_type', target: 'q2_threshold_type', type: 'smoothstep' },

  // Threshold type branches
  { id: 'e3', source: 'q2_threshold_type', target: 'q3_combined_turnover', label: 'Turnover', type: 'smoothstep' },
  { id: 'e4', source: 'q2_threshold_type', target: 'q5_market_share', label: 'Market Share', type: 'smoothstep' },

  // Combined turnover
  { id: 'e5', source: 'q3_combined_turnover', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },
  { id: 'e6', source: 'q3_combined_turnover', target: 'q4_individual_turnover', label: '>EUR 240M', type: 'smoothstep' },

  // Individual turnover
  { id: 'e7', source: 'q4_individual_turnover', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },
  { id: 'e8', source: 'q4_individual_turnover', target: 'q6_change_of_control', label: '≥2 parties >EUR 60M', type: 'smoothstep' },

  // Market share
  { id: 'e9', source: 'q5_market_share', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },
  { id: 'e10', source: 'q5_market_share', target: 'q6_change_of_control', label: 'Yes', type: 'smoothstep' },

  // Change of control to procedure type
  { id: 'e11', source: 'q6_change_of_control', target: 'q7_procedure_type', label: 'Yes', type: 'smoothstep' },

  // Procedure type to outcomes
  { id: 'e12', source: 'q7_procedure_type', target: 'outcome_simplified', label: 'Simplified', type: 'smoothstep' },
  { id: 'e13', source: 'q7_procedure_type', target: 'outcome_normal', label: 'Normal', type: 'smoothstep' },

  // Timeline connections
  { id: 'e14', source: 'outcome_simplified', target: 'info_timeline', type: 'smoothstep' },
  { id: 'e15', source: 'outcome_normal', target: 'info_timeline', type: 'smoothstep' },

  // Gun jumping
  { id: 'e16', source: 'info_timeline', target: 'info_gun_jumping', type: 'smoothstep' },

  // Filing fees
  { id: 'e17', source: 'q7_procedure_type', target: 'info_filing_fees', type: 'smoothstep' },

  // FDI
  { id: 'e18', source: 'q6_change_of_control', target: 'info_fdi', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
