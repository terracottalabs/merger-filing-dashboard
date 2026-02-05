// Serbia Merger Control Decision Tree
// Based on: data/Europe/Serbia_20260127.md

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
      label: 'Serbia Merger Control Assessment',
      description: 'Determine if Serbia merger control rules apply under the Serbian Competition Act.',
    },
  },

  // LEVEL 1: TURNOVER THRESHOLDS
  {
    id: 'q1_turnover_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Do turnover thresholds apply?',
      description: 'ALTERNATIVE thresholds - either can trigger filing.',
      details: `ALTERNATIVE thresholds (either can apply):

THRESHOLD A:
- Combined worldwide turnover ≥ EUR 100 million
- AND at least one participant ≥ EUR 10 million in Serbia

THRESHOLD B:
- Combined turnover in Serbia ≥ EUR 20 million
- AND at least two participants each ≥ EUR 1 million in Serbia

SPECIAL RULE:
- Public bid acquisitions ALWAYS require notification, regardless of thresholds`,
      thresholds: [
        { condition: 'Combined worldwide', requirement: '≥ EUR 100M' },
        { condition: 'At least one in Serbia', requirement: '≥ EUR 10M' },
        { condition: 'OR combined in Serbia', requirement: '≥ EUR 20M' },
        { condition: 'Two parties in Serbia', requirement: '≥ EUR 1M each' },
      ],
    },
  },

  // NO FILING - THRESHOLDS NOT MET
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 1.3 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Transaction does not meet Serbian thresholds.',
      details: `The transaction is not subject to mandatory merger control filing in Serbia.

Note: Serbian Competition Authority may investigate implemented mergers if combined market share exceeds 40% and merger may significantly limit competition (no known enforcement cases).

Voluntary filing possible - Authority will issue decision on rejection (not clearance) if thresholds not met.`,
    },
  },

  // LEVEL 2: CHANGE OF CONTROL
  {
    id: 'q2_change_of_control',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does transaction result in change of control?',
      description: 'Control means potential to exercise decisive influence.',
      details: `CONTROL is defined as potential to exercise decisive influence based on:
- Controlling shareholding per Companies Act
- Ownership or ownership rights over assets
- Contractual rights or rights arising from securities
- Business practice defined by controlling undertaking

May be established through veto rights on strategic decisions.

Types of transactions:
- Mergers
- Share acquisitions with control
- Asset acquisitions with control
- Creation of joint ventures`,
    },
  },

  // NO CONCENTRATION
  {
    id: 'outcome_no_concentration',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Not a Concentration',
      status: 'success',
      description: 'No change of control - not subject to merger control.',
      details: `The transaction does not result in a change of control and therefore does not constitute a concentration.

Note: Joint to sole control transactions are generally subject to merger control, except in series of transactions context.`,
    },
  },

  // LEVEL 3: FULL-FUNCTION JV TEST
  {
    id: 'q3_full_function',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Is the joint venture "full-function"?',
      description: 'Only full-function JVs performing as autonomous entities are concentrations.',
      details: `Full-function JV must operate as independent business entity on permanent basis:
- Performs all functions of autonomous economic entity
- Sufficient resources (staff, assets, funding)
- Not dependent on parents for supplies/sales

Non-full-function JVs (cooperative JVs) assessed under general prohibition on restrictive agreements if they coordinate market behavior of parents.

EU regulations used as reference for interpretation.`,
    },
  },

  // JV NOT CONCENTRATION
  {
    id: 'outcome_jv_not_concentration',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 3.5 },
    data: {
      label: 'JV Not a Concentration',
      status: 'success',
      description: 'Non-full-function JV not subject to merger control.',
      details: `Cooperative joint ventures that are not "full-function" are not concentrations under Serbian merger control.

However, the JV may be subject to general prohibition on anti-competitive agreements if it has coordination of market behavior as object or effect.`,
    },
  },

  // LEVEL 4: EXEMPTIONS
  {
    id: 'q4_exemptions',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4 },
    data: {
      label: 'Does an exemption apply?',
      description: 'Certain special industries and temporary holdings are exempt.',
      details: `EXEMPTIONS include:

1. FINANCIAL INSTITUTIONS:
- Temporarily holding securities for resale
- Do not exercise ownership rights for competitive conduct
- Dispose within 1 year (extendable by 6 months)

2. INVESTMENT FUNDS:
- Voting rights only to retain full value
- Not to determine competitive conduct

3. NON-FULL-FUNCTION JVs:
- Coordination between owners assessed under restrictive agreements rules

4. BANKRUPTCY ADMINISTRATORS:
- Control acquired by insolvency administrator`,
    },
  },

  // EXEMPT
  {
    id: 'outcome_exempt',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'Exempt from Filing',
      status: 'success',
      description: 'Transaction falls under exemption.',
      details: `The transaction is exempt from mandatory filing under Serbian Competition Act.

Note: Exempt transactions may still be subject to general competition rules.`,
    },
  },

  // LEVEL 5: NOTIFICATION TYPE
  {
    id: 'q5_notification_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5 },
    data: {
      label: 'Which notification form applies?',
      description: 'Determine if short-form or long-form notification.',
      details: `SHORT-FORM (simplified) notification possible when:
- Change from joint to sole control
- No horizontal overlap AND no vertical overlap
- Horizontal: Individual shares ≤ 20%
- Vertical: Individual shares ≤ 30% on vertically connected markets
- Combined share < 40% AND HHI delta < 150

LONG-FORM (standard) notification required for:
- Significant overlaps
- Complex market conditions
- Markets with competition problems

Authority may require long-form in any case.`,
      options: ['Short-form', 'Long-form'],
    },
  },

  // INFO: SHORT-FORM
  {
    id: 'info_short_form',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 5.8 },
    data: {
      label: 'Short-Form Notification',
      description: 'Streamlined process for non-problematic cases.',
      details: `FORM: Short-form notification

Timeline:
- Phase I: 1 month from complete notification
- No formal Phase II, but can extend via RFIs

Filing fee: 0.03% of combined global turnover
- Capped at EUR 25,000

Language: Serbian only

Note: Authority may request long-form at any time.`,
      thresholds: [
        { condition: 'Phase I', requirement: '1 month' },
        { condition: 'Filing fee', requirement: '0.03% (max EUR 25,000)' },
      ],
    },
  },

  // INFO: LONG-FORM
  {
    id: 'info_long_form',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 5.8 },
    data: {
      label: 'Long-Form Notification',
      description: 'Standard process for complex transactions.',
      details: `FORM: Long-form notification

Timeline:
- Phase I: 1 month from complete notification
- Phase II: 4 months (if initiated)

Suspensions: Clock resets with RFIs

Filing fees:
- Phase I: 0.03% (max EUR 25,000)
- Phase II: 0.07% (max EUR 50,000)

Language: Serbian only

No pre-notification consultations (rarely used).`,
      thresholds: [
        { condition: 'Phase I', requirement: '1 month' },
        { condition: 'Phase II', requirement: '4 months' },
        { condition: 'Filing fee', requirement: '0.03-0.07% (max EUR 50,000)' },
      ],
    },
  },

  // LEVEL 6: GUN JUMPING
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Gun-Jumping Prohibition',
      description: 'Implementation before approval is prohibited.',
      details: `STANDSTILL OBLIGATION:
- Transaction may not be implemented before approval
- Merging businesses must be run separately
- Normal preparatory reversible steps allowed

Timing: Must file within 15 days of:
- Conclusion of binding agreement
- Publication of takeover bid
- Acquisition of controlling interest

EXCEPTION for public bids:
- May implement before approval
- Must notify immediately
- Cannot exercise voting rights (or only to preserve value)
- Requires President of Authority approval

CARVE-OUTS: Grey zone - no specific rules

Penalties: Up to 10% of Serbian turnover + possible divestiture order`,
    },
  },

  // LEVEL 7: OUTCOMES
  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Transaction Cleared',
      status: 'success',
      description: 'Authority authorizes the transaction.',
      details: `The Serbian Competition Commission has authorized the transaction.

The merger can now proceed.`,
    },
  },

  {
    id: 'outcome_cleared_conditions',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Cleared with Conditions',
      status: 'warning',
      description: 'Approved subject to commitments/remedies.',
      details: `The Commission has approved the transaction subject to conditions.

Remedies may be:
- Structural (divestitures)
- Behavioral
- With or without time limitations

Commitments can be offered in both Phase I and Phase II.`,
    },
  },

  {
    id: 'outcome_prohibited',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Transaction Prohibited',
      status: 'error',
      description: 'Authority prohibits the transaction.',
      details: `The Commission may prohibit if merger significantly limits, impairs or prevents competition, especially if it creates/strengthens dominant position.

APPEAL:
- May challenge via administrative claim before Administrative Court

Note: Third party appeal rights unclear.`,
    },
  },

  // SERIES OF TRANSACTIONS NOTE
  {
    id: 'info_series',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 5.8 },
    data: {
      label: 'Series of Transactions',
      description: 'Multiple transactions treated as single merger.',
      details: `Two+ transactions between same undertakings within 2 years treated as single merger.

Time of occurrence: Day of last transaction.

SERI AL ACQUISITION:
- First sole, then joint control (if inter-conditional)
- Final result determines notification type

PARALLEL ACQUISITION:
- Acquire B and C simultaneously from different sellers
- If inter-conditional, single notification`,
    },
  },
];

export const initialEdges = [
  // Start to thresholds
  { id: 'e1', source: 'start', target: 'q1_turnover_thresholds', type: 'smoothstep' },

  // Thresholds
  { id: 'e2', source: 'q1_turnover_thresholds', target: 'q2_change_of_control', label: 'Yes', type: 'smoothstep' },
  { id: 'e3', source: 'q1_turnover_thresholds', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

  // Change of control
  { id: 'e4', source: 'q2_change_of_control', target: 'q3_full_function', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_change_of_control', target: 'outcome_no_concentration', label: 'No', type: 'smoothstep' },

  // Full function
  { id: 'e6', source: 'q3_full_function', target: 'q4_exemptions', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q3_full_function', target: 'outcome_jv_not_concentration', label: 'No', type: 'smoothstep' },

  // Exemptions
  { id: 'e8', source: 'q4_exemptions', target: 'outcome_exempt', label: 'Yes', type: 'smoothstep' },
  { id: 'e9', source: 'q4_exemptions', target: 'q5_notification_type', label: 'No', type: 'smoothstep' },

  // Notification type
  { id: 'e10', source: 'q5_notification_type', target: 'info_short_form', label: 'Short-form', type: 'smoothstep' },
  { id: 'e11', source: 'q5_notification_type', target: 'info_long_form', label: 'Long-form', type: 'smoothstep' },

  // To outcomes
  { id: 'e12', source: 'info_short_form', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e13', source: 'info_short_form', target: 'outcome_cleared_conditions', label: 'Conditions', type: 'smoothstep' },

  { id: 'e14', source: 'info_long_form', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e15', source: 'info_long_form', target: 'outcome_cleared_conditions', label: 'Conditions', type: 'smoothstep' },
  { id: 'e16', source: 'info_long_form', target: 'outcome_prohibited', label: 'Prohibited', type: 'smoothstep' },

  // To gun jumping
  { id: 'e17', source: 'info_long_form', target: 'info_gun_jumping', type: 'smoothstep' },

  // To series note
  { id: 'e18', source: 'info_short_form', target: 'info_series', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
