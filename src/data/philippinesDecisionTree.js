// Philippines Merger Control Decision Tree
// Based on: Kimi_Agent/philippines_merger_control_report.md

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
      label: 'Philippines Merger Control Assessment',
      description: 'Determine if Philippines merger control rules apply under the Philippine Competition Act (Republic Act No. 10667).',
    },
  },

  // LEVEL 1: SIZE OF PARTY THRESHOLD
  {
    id: 'q1_sop',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Size of Party (SOP) Threshold',
      description: 'Does either party have aggregate assets or revenues ≥ ₱8.5 billion?',
      details: `SIZE OF PARTY TEST:

Aggregate value of assets OR revenues in the Philippines of the:
- Ultimate parent entity of at least one party, OR
- Entity(ies) directly/indirectly controlling at least one party

Current Threshold (effective March 1, 2025): ₱8.5 billion

Historical:
- 2024: ₱7.8 billion
- 2023: ₱7.0 billion`,
      thresholds: [
        { condition: 'Size of Party', requirement: '≥ ₱8.5 billion' },
        { condition: 'Applies to', requirement: 'Either party' },
      ],
    },
  },

  // LEVEL 2: SIZE OF TRANSACTION THRESHOLD
  {
    id: 'q2_sot',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Size of Transaction (SOT) Threshold',
      description: 'Is the acquired entity\'s value ≥ ₱3.5 billion?',
      details: `SIZE OF TRANSACTION TEST:

Value of assets OR revenues being acquired in the Philippines:

Current Threshold (effective March 1, 2025): ₱3.5 billion

Historical:
- 2024: ₱3.2 billion
- 2023: ₱2.9 billion`,
      thresholds: [
        { condition: 'Size of Transaction', requirement: '≥ ₱3.5 billion' },
        { condition: 'Measured by', requirement: 'Acquired entity value' },
      ],
    },
  },

  // OUTCOME: NO FILING REQUIRED (Below thresholds)
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Transaction is below PCC notification thresholds.',
      details: `The transaction does not meet BOTH notification thresholds:

- Size of Party: < ₱8.5 billion
- Size of Transaction: < ₱3.5 billion

No compulsory notification required.

Note: PCC may still review on its own initiative (motu proprio) if there are reasonable grounds to suspect the transaction could significantly harm competition.`,
    },
  },

  // LEVEL 3: NOTIFICATION DEADLINE
  {
    id: 'q3_timing',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Notification Timing',
      description: 'Has the definitive agreement been signed?',
      details: `NOTIFICATION DEADLINE:

Parties must notify within 30 days from:
- Signing of definitive agreement, OR
- Execution of binding term sheet, OR
- Announcement of tender/bid

SUSPENSORY EFFECT:
- Parties CANNOT close before clearance
- Gun-jumping prohibited
- Transaction is VOID if completed before clearance`,
    },
  },

  // OUTCOME: LATE FILING
  {
    id: 'outcome_late_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 3.5 },
    data: {
      label: 'Late Filing Risk',
      status: 'error',
      description: 'Filing deadline may have been missed.',
      details: `Notification was required within 30 days of signing definitive agreement.

PENALTIES FOR NON-COMPLIANCE:
- Transaction is VOID
- Administrative fine: 1%-5% of transaction value
- First offense: Up to ₱100 million
- Second offense: ₱100 million to ₱200 million

IMMEDIATE ACTION REQUIRED:
- File immediately with PCC
- Explain delay
- Seek legal advice on penalty mitigation`,
    },
  },

  // LEVEL 4: FILING FEE
  {
    id: 'info_filing_fee',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 3.8 },
    data: {
      label: 'Filing Fees',
      description: 'PCC filing fee structure.',
      details: `FILING FEES:

Phase 1 (Standard Review):
- ₱250,000 (fixed)

Phase 2 (Extended Review):
- 0.01% of transaction value
- Minimum: ₱1,000,000
- Maximum: ₱5,000,000

Payment due within 10 days from receipt of order of payment.`,
      thresholds: [
        { condition: 'Phase 1 Fee', requirement: '₱250,000' },
        { condition: 'Phase 2 Fee', requirement: '0.01% (₱1M-₱5M)' },
      ],
    },
  },

  // LEVEL 5: REVIEW PROCESS
  {
    id: 'q4_review_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'Review Process',
      description: 'Which review process applies?',
      details: `PCC offers two review tracks:

STANDARD REVIEW (Phase 1):
- 30 days from notification
- ₱250,000 filing fee

EXPEDITED REVIEW:
- 15 working days
- For qualifying transactions
- Same filing fee

EXTENDED REVIEW (Phase 2):
- Additional 60 days
- Triggered if further information required
- Higher filing fee applies`,
      options: ['Standard Review', 'Expedited Review'],
    },
  },

  // INFO: STANDARD REVIEW
  {
    id: 'info_standard_review',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 5.3 },
    data: {
      label: 'Standard Review (Phase 1)',
      description: '30-day standard review process.',
      details: `STANDARD REVIEW TIMELINE:

Day 0: Notification filed
↓
Days 1-30: PCC review
  - Market analysis
  - Competitive effects assessment
  - May request information
↓
Day 30: Decision
  - Clearance granted, OR
  - Proceed to Phase 2

If no decision by Day 30 → deemed approved.`,
      thresholds: [
        { condition: 'Review Period', requirement: '30 days' },
        { condition: 'Filing Fee', requirement: '₱250,000' },
        { condition: 'Silent Approval', requirement: 'Yes' },
      ],
    },
  },

  // INFO: EXPEDITED REVIEW
  {
    id: 'info_expedited',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 5.3 },
    data: {
      label: 'Expedited Review',
      description: '15 working days fast-track process.',
      details: `EXPEDITED REVIEW:

Available for qualifying transactions with:
- Limited competitive concerns
- Clear market definition
- Sufficient information provided

TIMELINE:
- 15 working days from notification
- Same filing fee: ₱250,000

BENEFITS:
- Faster clearance
- Reduced uncertainty
- Lower compliance costs`,
      thresholds: [
        { condition: 'Review Period', requirement: '15 working days' },
        { condition: 'Filing Fee', requirement: '₱250,000' },
        { condition: 'Eligibility', requirement: 'Qualifying transactions' },
      ],
    },
  },

  // LEVEL 6: PHASE 2 DECISION
  {
    id: 'q5_phase2',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6 },
    data: {
      label: 'Phase 2 Required?',
      description: 'Does PCC require extended review?',
      details: `PHASE 2 (EXTENDED REVIEW):

Triggered when PCC needs more time to assess:
- Complex market definition issues
- Significant competitive concerns
- Need for additional information
- High public interest

Additional 60 days
Filing fee: 0.01% of transaction (₱1M-₱5M)`,
    },
  },

  // OUTCOME: PHASE 2
  {
    id: 'outcome_phase2',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 6.8 },
    data: {
      label: 'Phase 2 Extended Review',
      status: 'warning',
      description: 'PCC has initiated Phase 2 review.',
      details: `PHASE 2 REVIEW INITIATED:

Additional 60 days for detailed assessment.

INCREASED FILING FEE:
- 0.01% of transaction value
- Minimum: ₱1,000,000
- Maximum: ₱5,000,000

EXPECT:
- Detailed information requests
- Possible third-party consultations
- Market studies
- Economic analysis

Total timeline: Up to 90 days (30 + 60)`,
    },
  },

  // OUTCOME: CLEARANCE
  {
    id: 'outcome_clearance',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 6.8 },
    data: {
      label: 'PCC Clearance Granted',
      status: 'success',
      description: 'Transaction approved by PCC.',
      details: `CLEARANCE GRANTED:

The PCC has determined that the transaction:
- Does NOT substantially prevent, restrict, or lessen competition
- Is compliant with Philippine Competition Act

PARTIES MAY NOW PROCEED to complete the transaction.

Note: Clearance may be conditional on undertakings if competition concerns were identified.`,
    },
  },

  // OUTCOME: PROHIBITION
  {
    id: 'outcome_prohibition',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7.5 },
    data: {
      label: 'Transaction Prohibited',
      status: 'error',
      description: 'PCC has prohibited the transaction.',
      details: `PROHIBITION DECISION:

The PCC has determined that the transaction would substantially prevent, restrict, or lessen competition in the relevant market.

OPTIONS:
1. Abandon the transaction
2. Modify transaction to address concerns
3. Seek reconsideration (administrative)
4. Appeal to courts

Efficiency Defense may be available if parties can prove:
- Gains in efficiencies > anti-competitive effects, OR
- Failing firm defense applies`,
    },
  },
];

export const initialEdges = [
  // Start to SOP
  { id: 'e-start-sop', source: 'start', target: 'q1_sop', label: 'Start' },

  // SOP threshold
  { id: 'e-sop-sot-yes', source: 'q1_sop', target: 'q2_sot', label: 'Yes (≥₱8.5B)' },
  { id: 'e-sop-nofiling', source: 'q1_sop', target: 'outcome_no_filing', label: 'No' },

  // SOT threshold
  { id: 'e-sot-timing-yes', source: 'q2_sot', target: 'q3_timing', label: 'Yes (≥₱3.5B)' },
  { id: 'e-sot-nofiling', source: 'q2_sot', target: 'outcome_no_filing', label: 'No' },

  // Timing
  { id: 'e-timing-fee', source: 'q3_timing', target: 'info_filing_fee', label: 'Within 30 days' },
  { id: 'e-timing-late', source: 'q3_timing', target: 'outcome_late_filing', label: 'Deadline passed' },

  // Filing fee to review type
  { id: 'e-fee-review', source: 'info_filing_fee', target: 'q4_review_type' },

  // Review type
  { id: 'e-review-standard', source: 'q4_review_type', target: 'info_standard_review', label: 'Standard' },
  { id: 'e-review-expedited', source: 'q4_review_type', target: 'info_expedited', label: 'Expedited' },

  // Review to Phase 2 decision
  { id: 'e-standard-phase2', source: 'info_standard_review', target: 'q5_phase2' },
  { id: 'e-expedited-phase2', source: 'info_expedited', target: 'q5_phase2' },

  // Phase 2 outcomes
  { id: 'e-phase2-yes', source: 'q5_phase2', target: 'outcome_phase2', label: 'Phase 2 Required' },
  { id: 'e-phase2-cleared', source: 'q5_phase2', target: 'outcome_clearance', label: 'Cleared Phase 1' },

  // Phase 2 can lead to clearance or prohibition
  { id: 'e-phase2-clearance', source: 'outcome_phase2', target: 'outcome_clearance', label: 'Cleared' },
  { id: 'e-phase2-prohibit', source: 'outcome_phase2', target: 'outcome_prohibition', label: 'Prohibited' },
];
