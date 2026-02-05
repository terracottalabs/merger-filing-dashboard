// South Africa Merger Control Decision Tree
// Based on: data/Africa/South_Africa_20260127.md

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
      label: 'South Africa Merger Control Assessment',
      description: 'Determine if South Africa merger control rules apply under the Competition Act 89 of 1998.',
    },
  },

  // LEVEL 1: MERGER SIZE THRESHOLDS
  {
    id: 'q1_merger_size',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'What size is the merger?',
      description: 'Intermediate and Large mergers require mandatory notification.',
      details: `INTERMEDIATE MERGER (all must be met):
- Target assets OR turnover ≥ ZAR 100 million
- Combined target + acquirer assets/turnover ≥ ZAR 600 million

LARGE MERGER (all must be met):
- Target assets OR turnover ≥ ZAR 190 million
- Combined target + acquirer assets/turnover ≥ ZAR 6.6 billion

SMALL MERGER:
- Below Intermediate thresholds
- Generally no notification required

Note: Acquiring firm = entire group; Target firm = actual business being acquired`,
      thresholds: [
        { condition: 'Intermediate target', requirement: '≥ ZAR 100M' },
        { condition: 'Intermediate combined', requirement: '≥ ZAR 600M' },
        { condition: 'Large target', requirement: '≥ ZAR 190M' },
        { condition: 'Large combined', requirement: '≥ ZAR 6.6B' },
      ],
    },
  },

  // SMALL MERGER - NO FILING
  {
    id: 'outcome_small_merger',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 1.3 },
    data: {
      label: 'Small Merger - No Filing Required',
      status: 'success',
      description: 'Transaction is a small merger.',
      details: `Small mergers generally do not require notification.

HOWEVER, small mergers may require notification if:
1. Commission requests notification (within 6 months of implementation)
2. Firm is under investigation for prohibited conduct
3. Firm is respondent to pending Tribunal proceedings
4. Digital space + acquirer > ZAR 6.6B + consideration > ZAR 190M

Voluntary filing always possible.`,
    },
  },

  // LEVEL 2: CHANGE OF CONTROL
  {
    id: 'q2_change_of_control',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does transaction result in change of control?',
      description: 'Control has broad definition under South African law.',
      details: `CONTROL includes ability to:
- Own >50% of issued share capital
- Vote majority of votes at general meeting
- Appoint/veto majority of directors
- Be holding company (subsidiary relationship)
- Control majority of trust votes/appointments
- Own majority of close corporation members interest
- MATERIAL INFLUENCE policy in manner comparable to above

Transactions include:
- Share acquisitions
- Asset acquisitions
- Amalgamations
- Any combination thereof`,
    },
  },

  // NO CONCENTRATION
  {
    id: 'outcome_no_concentration',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Not a Merger',
      status: 'success',
      description: 'No change of control - not subject to merger control.',
      details: `The transaction does not result in a change of control and therefore does not constitute a merger.

Note: Minority interests with material influence may trigger filing.`,
    },
  },

  // LEVEL 3: JOINT VENTURE
  {
    id: 'q3_jv',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Is this a joint venture transaction?',
      description: 'JVs are assessed under merger control if they constitute a merger.',
      details: `Joint ventures not specifically defined in Act.

JV constitutes merger if:
- Acquisition of control over whole or part of business
- Transfer of assets to JV vehicle

Greenfield JVs generally NOT caught (no existing business to control).

Non-merger JVs may be assessed under prohibited practices provisions.`,
    },
  },

  // JV INFO
  {
    id: 'info_jv',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 3.5 },
    data: {
      label: 'Joint Venture Guidance',
      description: 'Commission has published non-binding practitioners guide.',
      details: `Combination of existing operations into JV = merger.

Greenfield JV (new operations) = generally not merger.

If not a merger, JV may be assessed under:
- Prohibited practices provisions (Section 4/5)
- Coordination concerns between parents`,
    },
  },

  // LEVEL 4: INDIVISIBLE TRANSACTIONS
  {
    id: 'q4_indivisible',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'Is this part of indivisible transactions?',
      description: 'Multiple interdependent transactions treated as single merger.',
      details: `Transactions are indivisible if:
- Linked by conditions (interdependent)
- Same acquiring firm(s)
- Same target firm(s)
- Simultaneous implementation
- Same rationale
- Similar competitive assessment

Factors considered:
- Manner of structuring
- Interdependence
- Rationale
- Common shareholders
- Single agreement`,
    },
  },

  // INDIVISIBLE INFO
  {
    id: 'info_indivisible',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 5.3 },
    data: {
      label: 'Indivisible Transaction Rules',
      description: 'Multiple transactions may require single notification.',
      details: `Commission assesses indivisibility holistically.

If indivisible: Single notification, aggregated thresholds.

If not indivisible: Commission may require separate filings.

Assessment not based on convenience to parties.`,
    },
  },

  // LEVEL 5: TIMELINE INFO
  {
    id: 'info_timeline',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 5.3 },
    data: {
      label: 'Review Timelines',
      description: 'Different timelines for Intermediate and Large mergers.',
      details: `INTERMEDIATE MERGERS:
- Initial: 20 business days
- Extension: +40 business days (once)
- Maximum: 60 business days
- Commission decides

LARGE MERGERS:
- Initial: 40 business days
- Extension: +15 business days (multiple possible)
- No statutory maximum
- Commission recommends, Tribunal decides
- Hearing within 10 business days of recommendation
- Decision within 10 business days of hearing`,
      thresholds: [
        { condition: 'Intermediate', requirement: '20-60 business days' },
        { condition: 'Large', requirement: '40+ business days' },
      ],
    },
  },

  // LEVEL 6: FILING FEES
  {
    id: 'info_filing_fees',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'Filing Fees',
      description: 'Fees must be paid before filing.',
      details: `FILING FEES:
- Large merger: ZAR 550,000
- Intermediate merger: ZAR 165,000
- Small merger: N/A

Payment responsible party: Commercial negotiation between parties.

Proof of payment required with notification.`,
      thresholds: [
        { condition: 'Large merger', requirement: 'ZAR 550,000' },
        { condition: 'Intermediate merger', requirement: 'ZAR 165,000' },
      ],
    },
  },

  // LEVEL 7: OUTCOMES
  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Transaction Approved',
      status: 'success',
      description: 'Commission/Tribunal approves the transaction.',
      details: `The merger has been approved.

For Intermediate: Commission approves.
For Large: Tribunal approves.`,
    },
  },

  {
    id: 'outcome_cleared_conditions',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Approved with Conditions',
      status: 'warning',
      description: 'Approved subject to commitments/remedies.',
      details: `The merger is approved subject to conditions.

Remedies may address:
- Competition concerns
- Public interest factors (employment, SMMEs, HDP ownership)

Structural or behavioral remedies.

Public interest conditions very common in South Africa (employment, local content, BEE).`,
    },
  },

  {
    id: 'outcome_prohibited',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Transaction Prohibited',
      status: 'error',
      description: 'Commission/Tribunal prohibits the transaction.',
      details: `The merger is prohibited if it:
- Substantially prevents or lessens competition
- No efficiency gains to offset harm
- Not justified on public interest grounds

APPEAL:
- Commission decisions: Appeal to Tribunal
- Tribunal decisions: Appeal to Competition Appeal Court`,
    },
  },

  // GUN JUMPING INFO
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'Gun-Jumping Prohibition',
      description: 'Implementation before approval is prohibited.',
      details: `STANDSTILL OBLIGATION:
- Cannot implement notifiable merger without approval
- Operations must remain separate

CARVE-OUTS/HOLD SEPARATE:
- Possible to structure to avoid delay
- Must maintain status quo in South Africa
- Inform Commission of arrangement

DUE DILIGENCE:
- Clean team protocols recommended
- Limit exchange of competitively sensitive information

Penalties: Filing fee-based methodology (not turnover-based)`,
    },
  },
];

export const initialEdges = [
  // Start to merger size
  { id: 'e1', source: 'start', target: 'q1_merger_size', type: 'smoothstep' },

  // Merger size
  { id: 'e2', source: 'q1_merger_size', target: 'q2_change_of_control', label: 'Intermediate/Large', type: 'smoothstep' },
  { id: 'e3', source: 'q1_merger_size', target: 'outcome_small_merger', label: 'Small', type: 'smoothstep' },

  // Change of control
  { id: 'e4', source: 'q2_change_of_control', target: 'q3_jv', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_change_of_control', target: 'outcome_no_concentration', label: 'No', type: 'smoothstep' },

  // JV
  { id: 'e6', source: 'q3_jv', target: 'info_jv', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q3_jv', target: 'q4_indivisible', label: 'No', type: 'smoothstep' },
  { id: 'e8', source: 'info_jv', target: 'q4_indivisible', type: 'smoothstep' },

  // Indivisible
  { id: 'e9', source: 'q4_indivisible', target: 'info_indivisible', label: 'Yes', type: 'smoothstep' },
  { id: 'e10', source: 'q4_indivisible', target: 'info_timeline', label: 'No', type: 'smoothstep' },
  { id: 'e11', source: 'info_indivisible', target: 'info_timeline', type: 'smoothstep' },

  // To filing fees
  { id: 'e12', source: 'info_timeline', target: 'info_filing_fees', type: 'smoothstep' },

  // To gun jumping
  { id: 'e13', source: 'info_timeline', target: 'info_gun_jumping', type: 'smoothstep' },

  // Outcomes
  { id: 'e14', source: 'info_filing_fees', target: 'outcome_cleared', label: 'Approved', type: 'smoothstep' },
  { id: 'e15', source: 'info_filing_fees', target: 'outcome_cleared_conditions', label: 'Conditions', type: 'smoothstep' },
  { id: 'e16', source: 'info_filing_fees', target: 'outcome_prohibited', label: 'Prohibited', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
