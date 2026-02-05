// Indonesia Merger Control Decision Tree
// Based on: data/Asia_Oceania/Indonesia_20231121_new.md
// Primary Legislation: Law No. 5 of 1999 (as amended by Law No. 6 of 2023)
// Filing Fees: Government Regulation No. 20/2023 (effective April 5, 2023)
// KPPU Regulation: No. 3/2023 (assessment of mergers)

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
      label: 'Indonesia Merger Control Assessment',
      description: `Determine if Indonesian merger control rules apply under Law No. 5 of 1999 (as amended by Law No. 6 of 2023).

PRIMARY LEGISLATION:
- Law No. 5 of 1999 on Prohibition of Monopolistic Practices (as amended by Law No. 6 of 2023, March 31, 2023)
- Government Regulation No. 57/2010 on Mergers/Acquisitions
- Government Regulation No. 20/2023 on Filing Fees (effective April 5, 2023)
- KPPU Regulation No. 3/2023 on Assessment of Mergers

REGULATORY AUTHORITY: KPPU (Komisi Pengawas Persaingan Usaha)

THRESHOLDS (Alternative - meet ONE):
- Combined Indonesia turnover > IDR 5 trillion, OR
- Worldwide assets > IDR 2.5 trillion with local nexus

FILING FEES (since April 2023):
- 0.004% of excess value, maximum IDR 150 million`,
    },
  },

  // LEVEL 1: TURNOVER THRESHOLD
  {
    id: 'q1_turnover',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Does turnover threshold apply?',
      description: 'Combined Indonesia turnover > IDR 5 trillion.',
      details: `TURNOVER THRESHOLD:

Combined Indonesia turnover of merged entity:
> IDR 5 trillion (~USD 320 million)

Calculated on nationwide basis including:
- Purchaser and its group (parent, subsidiary, sister companies)
- Target and its subsidiaries`,
      thresholds: [
        { condition: 'Combined Indonesia turnover', requirement: '> IDR 5 trillion' },
      ],
    },
  },

  // LEVEL 2: ASSETS THRESHOLD
  {
    id: 'q2_assets',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does assets threshold apply?',
      description: 'Worldwide assets > IDR 2.5 trillion with local nexus.',
      details: `ASSETS THRESHOLD:

Worldwide assets of merged entity:
> IDR 2.5 trillion (~USD 160 million)

PLUS local nexus test:
- At least one party has business activities in OR
- Sales to Indonesia

BANKING SECTOR:
- Special threshold: Worldwide assets > IDR 20 trillion`,
      thresholds: [
        { condition: 'Worldwide assets (general)', requirement: '> IDR 2.5 trillion' },
        { condition: 'Worldwide assets (banking)', requirement: '> IDR 20 trillion' },
        { condition: 'Local nexus', requirement: 'Business/sales to Indonesia' },
      ],
    },
  },

  // NO FILING
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Transaction does not meet Indonesian thresholds.',
      details: `The transaction is not subject to mandatory post-closing notification.

Note: KPPU may still assess if competition concerns exist under general provisions.`,
    },
  },

  // LEVEL 3: CHANGE OF CONTROL
  {
    id: 'q3_change_of_control',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3.5 },
    data: {
      label: 'Does transaction result in change of control?',
      description: 'Control through share acquisition or asset acquisition.',
      details: `CHANGE OF CONTROL:

Control exists when:
- Ownership > 50% of shares/voting rights, OR
- Ability to influence/determine management and policy (≤50% but with decisive influence)

Applies to:
- Share acquisitions
- Asset acquisitions
- Mergers/consolidations

Transaction must be between non-affiliates.`,
    },
  },

  // NO CONCENTRATION
  {
    id: 'outcome_no_concentration',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 3.5 },
    data: {
      label: 'Not a Concentration',
      status: 'success',
      description: 'No change of control - not subject to notification.',
      details: 'The transaction does not result in a change of control.\n\nNot subject to mandatory notification.',
    },
  },

  // LEVEL 4: JV TYPE
  {
    id: 'q4_jv_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'Is it a greenfield or brownfield JV?',
      description: 'Greenfield JVs do not trigger notification.',
      details: `JOINT VENTURES:

Brownfield JV:
- Created through share/asset transfer
- May trigger notification if thresholds met

Greenfield JV:
- Newly established company
- Does NOT trigger notification

Note: If greenfield JV later acquires assets, that acquisition may trigger notification.`,
      options: ['Greenfield JV', 'Brownfield JV', 'Not a JV'],
    },
  },

  // GREENFIELD OUTCOME
  {
    id: 'outcome_greenfield',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'Greenfield JV - No Filing',
      status: 'success',
      description: 'Greenfield JVs are not notifiable.',
      details: `Establishment of a greenfield joint venture does not trigger notification obligation.

Note: Subsequent asset acquisitions by the JV may be notifiable.`,
    },
  },

  // LEVEL 5: NOTIFICATION TYPE
  {
    id: 'q5_notification_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5.5 },
    data: {
      label: 'Which notification type applies?',
      description: 'Pre-merger Consultation or Post-closing Notification.',
      details: `TWO-STAGE SYSTEM:

1. CONSULTATION (Pre-merger):
- Voluntary pre-merger consultation
- Recommended for problematic transactions
- Same form as notification

2. NOTIFICATION (Post-closing):
- MANDATORY within 30 business days
- From effective closing date

FILING FEES (Government Regulation No. 20/2023, effective April 5, 2023):
- 0.004% × value of assets or sales in excess of threshold
- Maximum: IDR 150 million (~USD 10,000)
- Payment required before filing
- Excess refunded if transaction not notifiable

LATE NOTIFICATION PENALTIES:
- IDR 1 billion per day of delay
- Maximum: IDR 25 billion`,
      options: ['Consultation', 'Post-closing Notification'],
    },
  },

  // INFO: CONSULTATION
  {
    id: 'info_consultation',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Pre-Merger Consultation',
      description: 'Voluntary consultation for complex cases.',
      details: `CONSULTATION:

Voluntary pre-merger consultation

Recommended when:
- Transaction may raise competition concerns
- Complex market structure
- Unclear threshold application

Note: Even after Consultation, parties must still file post-closing Notification.`,
    },
  },

  // INFO: POST-CLOSING
  {
    id: 'info_post_closing',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Post-Closing Notification',
      description: 'Mandatory filing within 30 business days.',
      details: `POST-CLOSING NOTIFICATION:

DEADLINE: 30 business days from effective closing date

Effective closing date:
- Limited company: MOLHR approval/receipt date
- Public company: Letter of disclosure date
- Asset transaction: Agreement date

FILING FEES (Government Regulation No. 20/2023, effective April 2023):
- 0.004% × value in excess of threshold
- Maximum: IDR 150 million (~USD 10,000)
- Payment before filing; excess refunded if not notifiable

LATE NOTIFICATION PENALTIES:
- IDR 1 billion per day of delay (max IDR 25 billion)

LANGUAGE: Indonesian only`,
      thresholds: [
        { condition: 'Filing deadline', requirement: '30 business days post-closing' },
        { condition: 'Filing fee', requirement: '0.004% (max IDR 150M)' },
        { condition: 'Late penalty', requirement: 'IDR 1B/day (max IDR 25B)' },
      ],
    },
  },

  // LEVEL 6: REVIEW PROCESS
  {
    id: 'q6_review_process',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7.5 },
    data: {
      label: 'What is the review outcome?',
      description: 'KPPU Stipulation on competition assessment.',
      details: `REVIEW PROCESS (KPPU Regulation No. 3/2023):

Initial Completeness Check:
- 3 business days for initial completeness check

Clarification Phase:
- Max 60 business days from submission
- KPPU may request additional information

Substantive Assessment:
- Max 90 business days
- KPPU issues Stipulation

OUTCOMES:
- No monopolistic practices found
- Alleged monopolistic practices found (Conditional Approval or investigation)

SANCTIONS:
- Administrative fines: IDR 1B - IDR 25B per violation
- Late notification: IDR 1B/day (max IDR 25B)
- Criminal: Up to IDR 100B fine or 6 months imprisonment (serious violations)`,
      thresholds: [
        { condition: 'Clarification phase', requirement: 'Max 60 business days' },
        { condition: 'Substantive review', requirement: 'Max 90 business days' },
      ],
    },
  },

  // INFO: ASSESSMENT CRITERIA
  {
    id: 'info_assessment',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Assessment Criteria',
      description: 'Factors KPPU considers in review.',
      details: `ASSESSMENT CRITERIA:

1. Market concentration
2. Barriers to entry
3. Potential anti-competitive effects
4. Efficiencies
5. Failing firm defense

Additional factors:
- Domestic competitive advantage
- Technology and innovation
- SME protection
- Impact on labor`,
    },
  },

  // OUTCOMES
  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 9 },
    data: {
      label: 'No Competition Concerns',
      status: 'success',
      description: 'KPPU Stipulation - no monopolistic practices.',
      details: 'KPPU has issued a Stipulation finding no monopolistic practices or unfair business competition.',
    },
  },

  {
    id: 'outcome_conditional',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 9 },
    data: {
      label: 'Conditional Approval',
      status: 'warning',
      description: 'Approved with remedies.',
      details: `KPPU issues Conditional Approval with structural or behavioral remedies.

Structural remedies:
- Divestment of assets/shares

Behavioral remedies:
- IP licensing
- Eliminating barriers
- Price/output commitments

Parties must respond within 14 business days.`,
    },
  },

  {
    id: 'outcome_investigation',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 9 },
    data: {
      label: 'Investigation Initiated',
      status: 'error',
      description: 'KPPU initiates formal investigation.',
      details: `If parties disregard Conditional Approval, KPPU initiates investigation under Article 28 of Competition Law.

Potential outcomes:
- Fines
- Prohibition orders
- Divestment orders`,
    },
  },
];

export const initialEdges = [
  // Start to turnover
  { id: 'e1', source: 'start', target: 'q1_turnover', type: 'smoothstep' },

  // Turnover
  { id: 'e2', source: 'q1_turnover', target: 'q3_change_of_control', label: 'Yes', type: 'smoothstep' },
  { id: 'e3', source: 'q1_turnover', target: 'q2_assets', label: 'No', type: 'smoothstep' },

  // Assets
  { id: 'e4', source: 'q2_assets', target: 'q3_change_of_control', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_assets', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

  // Change of control
  { id: 'e6', source: 'q3_change_of_control', target: 'q4_jv_type', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q3_change_of_control', target: 'outcome_no_concentration', label: 'No', type: 'smoothstep' },

  // JV type
  { id: 'e8', source: 'q4_jv_type', target: 'outcome_greenfield', label: 'Greenfield', type: 'smoothstep' },
  { id: 'e9', source: 'q4_jv_type', target: 'q5_notification_type', label: 'Brownfield/Not JV', type: 'smoothstep' },

  // Notification type
  { id: 'e10', source: 'q5_notification_type', target: 'info_consultation', label: 'Consultation', type: 'smoothstep' },
  { id: 'e11', source: 'q5_notification_type', target: 'info_post_closing', label: 'Post-closing', type: 'smoothstep' },

  // To review process
  { id: 'e12', source: 'info_consultation', target: 'q6_review_process', type: 'smoothstep' },
  { id: 'e13', source: 'info_post_closing', target: 'q6_review_process', type: 'smoothstep' },

  // To outcomes
  { id: 'e14', source: 'q6_review_process', target: 'outcome_cleared', label: 'No concerns', type: 'smoothstep' },
  { id: 'e15', source: 'q6_review_process', target: 'outcome_conditional', label: 'Conditional', type: 'smoothstep' },
  { id: 'e16', source: 'q6_review_process', target: 'outcome_investigation', label: 'Investigation', type: 'smoothstep' },

  // Assessment
  { id: 'e17', source: 'info_post_closing', target: 'info_assessment', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
