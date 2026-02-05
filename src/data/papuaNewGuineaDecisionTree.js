// Papua New Guinea Merger Control Decision Tree
// Based on: Kimi_Agent/png_merger_control_research.md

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
      label: 'Papua New Guinea Merger Control Assessment',
      description: 'Determine if PNG merger control rules apply under the ICCC Act 2002 (as amended 2018).',
    },
  },

  // LEVEL 1: REGIME TYPE (Pre vs Post 2018)
  {
    id: 'q1_regime',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Transaction Timing',
      description: 'When will the transaction complete?',
      details: `REGIME TYPE:

PRE-2018 (Voluntary):
- Voluntary notification only
- No mandatory thresholds
- Post-merger notification common

POST-2018 (Mandatory):
- Effective: 29 May 2019
- Mandatory pre-merger notification
- Suspensory effect applies
- Thresholds: PGK 50M OR 50% market share`,
      options: ['Before 29 May 2019', 'After 29 May 2019'],
    },
  },

  // OUTCOME: VOLUNTARY REGIME
  {
    id: 'outcome_voluntary',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.2, y: VERTICAL_GAP * 1.8 },
    data: {
      label: 'Voluntary Regime',
      status: 'success',
      description: 'Pre-2018 voluntary notification regime.',
      details: `VOLUNTARY NOTIFICATION REGIME:

Under the original ICCC Act 2002:
- Notification was voluntary
- No mandatory thresholds
- Parties could close before notification
- Low compliance rate

For this historical transaction:
- No mandatory filing required
- Voluntary clearance available if desired
- ICCC could investigate post-merger`,
    },
  },

  // LEVEL 2: THRESHOLD TEST (for post-2018)
  {
    id: 'q2_threshold',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Notification Thresholds',
      description: 'Does the transaction meet either threshold?',
      details: `MANDATORY NOTIFICATION THRESHOLDS (Post-2018):

EITHER of the following triggers notification:

1. TRANSACTION VALUE:
   - Purchase price > PGK 50 million
   - (~USD 12-13 million)

2. MARKET SHARE:
   - Likely to result in acquirer's market share increasing by 50% or more

Note: Only ONE threshold needs to be met.`,
      thresholds: [
        { condition: 'Transaction Value', requirement: '> PGK 50 million' },
        { condition: 'Market Share Increase', requirement: '≥ 50%' },
      ],
    },
  },

  // OUTCOME: NO FILING REQUIRED
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.2, y: VERTICAL_GAP * 2.8 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Transaction is below notification thresholds.',
      details: `NO MANDATORY NOTIFICATION REQUIRED:

The transaction does not meet either threshold:

- Transaction value ≤ PGK 50 million
- AND market share increase < 50%

However, ICCC can still review transactions below thresholds if they substantially lessen competition (SLC).

Recommendation: Document the analysis supporting the conclusion that thresholds are not met.`,
    },
  },

  // LEVEL 3: APPLICATION TYPE
  {
    id: 'q3_application_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Application Type',
      description: 'Which process should be used?',
      details: `TWO APPLICATION PROCESSES:

CLEARANCE (Section 81):
- Competition test only
- Would the acquisition substantially lessen competition?
- Burden on applicant to satisfy ICCC
- Timeline: 20 days

AUTHORIZATION (Section 82):
- Public benefit test
- Would benefit to public justify permitting?
- Net public benefit assessment
- Timeline: 72 days

Note: If Clearance denied, may apply for Authorization.`,
      options: ['Clearance (Section 81)', 'Authorization (Section 82)'],
    },
  },

  // INFO: CLEARANCE PROCESS
  {
    id: 'info_clearance',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 3.8 },
    data: {
      label: 'Clearance Process (Section 81)',
      description: 'Competition-based assessment.',
      details: `CLEARANCE APPLICATION:

TEST: Would the acquisition have, or be likely to have, the effect of substantially lessening competition in a market?

TIMELINE:
- Initial decision: 20 days from registration
- May be extended for further information
- Or by mutual consent

BURDEN OF PROOF: On applicant to satisfy ICCC

OUTCOMES:
- Cleared: No SLC concerns
- Not Cleared: May direct to seek Authorization`,
      thresholds: [
        { condition: 'Timeline', requirement: '20 days' },
        { condition: 'Test', requirement: 'Substantial Lessening of Competition' },
        { condition: 'Fee', requirement: 'As prescribed' },
      ],
    },
  },

  // INFO: AUTHORIZATION PROCESS
  {
    id: 'info_authorization',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 3.8 },
    data: {
      label: 'Authorization Process (Section 82)',
      description: 'Public benefit assessment.',
      details: `AUTHORIZATION APPLICATION:

TEST: Would the acquisition result, or be likely to result, in such benefit to the public that it should be permitted?

NET PUBLIC BENEFIT ANALYSIS:
- Economic benefits vs competition detriment
- Employment effects
- Environmental impacts
- Regional development
- Consumer benefits

TIMELINE:
- Initial decision: 72 days from registration
- May be extended for further information

BURDEN OF PROOF: On applicant to satisfy ICCC`,
      thresholds: [
        { condition: 'Timeline', requirement: '72 days' },
        { condition: 'Test', requirement: 'Net Public Benefit' },
        { condition: 'Fee', requirement: 'As prescribed' },
      ],
    },
  },

  // LEVEL 4: SUBSTANTIVE ASSESSMENT
  {
    id: 'q4_substantive',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'Substantive Assessment',
      description: 'Will the transaction substantially lessen competition?',
      details: `SUBSTANTIVE TEST (Section 69 Prohibition):

Section 69 prohibits business acquisitions that would have the effect, or be likely to have the effect, of substantially lessening competition in a market.

FACTORS TO CONSIDER:
- Market concentration
- Barriers to entry
- Countervailing power
- Competition from imports
- Dynamic efficiency
- Likely price increases
- Removal of vigorous competitor

Note: This applies regardless of whether notification thresholds are met.`,
    },
  },

  // OUTCOME: NO SLC
  {
    id: 'outcome_no_slc',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 5.3 },
    data: {
      label: 'No Competition Concerns',
      status: 'success',
      description: 'Transaction unlikely to lessen competition.',
      details: `NO SUBSTANTIAL LESSENING OF COMPETITION:

The transaction is unlikely to have the effect of substantially lessening competition in any relevant market in PNG.

Factors supporting this conclusion:
- Low market concentration post-merger
- Remaining competitive constraints
- Barriers to entry are not significant
- Import competition remains strong

Transaction may proceed (subject to clearance).`,
    },
  },

  // OUTCOME: SLC CONCERNS
  {
    id: 'outcome_slc',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5.8 },
    data: {
      label: 'Competition Concerns Identified',
      status: 'warning',
      description: 'Transaction may substantially lessen competition.',
      details: `SUBSTANTIAL LESSENING OF COMPETITION LIKELY:

The transaction may have the effect of substantially lessening competition.

OPTIONS:

1. SEEK AUTHORIZATION (Section 82):
   - Demonstrate net public benefit
   - 72-day review process
   - May include undertakings

2. MODIFY TRANSACTION:
   - Divest assets
   - License IP/technology
   - Behavioral commitments
   - Structural remedies

3. ABANDON TRANSACTION`,
    },
  },

  // LEVEL 5: PENALTY WARNING
  {
    id: 'info_penalty',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 5.3 },
    data: {
      label: 'Non-Compliance Penalty',
      description: 'Penalties for failure to notify.',
      details: `PENALTIES FOR NON-COMPLIANCE:

Failure to notify a notifiable acquisition:
- Default fine: PGK 750,000

In addition:
- ICCC may investigate for SLC
- May order divestiture
- Civil penalties for SLC violations
- Reputational damage

NOTE: Penalty applies per contravention.`,
    },
  },

  // OUTCOME: CLEARED
  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Clearance Granted',
      status: 'success',
      description: 'ICCC has cleared the transaction.',
      details: `CLEARANCE GRANTED (Section 81):

The ICCC is satisfied that the acquisition would not have the effect, or be likely to have the effect, of substantially lessening competition.

PARTIES MAY PROCEED to complete the transaction.

Note: Clearance may be subject to conditions or undertakings in some cases.`,
    },
  },

  // OUTCOME: AUTHORIZED
  {
    id: 'outcome_authorized',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Authorization Granted',
      status: 'success',
      description: 'ICCC has authorized the transaction.',
      details: `AUTHORIZATION GRANTED (Section 82):

The ICCC is satisfied that the acquisition would result in such benefit to the public that the acquisition should be permitted.

This determination considers:
- Economic benefits
- Social benefits
- Environmental impacts
- Against competition detriments

PARTIES MAY PROCEED, subject to any conditions.`,
    },
  },

  // OUTCOME: REFUSED
  {
    id: 'outcome_refused',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7.2 },
    data: {
      label: 'Application Refused',
      status: 'error',
      description: 'ICCC has refused the application.',
      details: `APPLICATION REFUSED:

For Clearance:
- ICCC not satisfied no SLC would occur
- May direct applicant to seek Authorization

For Authorization:
- Public benefit does not justify permitting
- Competition detriments outweigh benefits

OPTIONS:
1. Modify and reapply
2. Seek judicial review
3. Abandon transaction`,
    },
  },
];

export const initialEdges = [
  // Start to regime
  { id: 'e-start-regime', source: 'start', target: 'q1_regime', label: 'Start' },

  // Regime split
  { id: 'e-regime-voluntary', source: 'q1_regime', target: 'outcome_voluntary', label: 'Pre-2018' },
  { id: 'e-regime-mandatory', source: 'q1_regime', target: 'q2_threshold', label: 'Post-2018' },

  // Threshold test
  { id: 'e-threshold-yes', source: 'q2_threshold', target: 'q3_application_type', label: 'Threshold Met' },
  { id: 'e-threshold-no', source: 'q2_threshold', target: 'outcome_no_filing', label: 'Below Thresholds' },

  // Application type
  { id: 'e-app-clearance', source: 'q3_application_type', target: 'info_clearance', label: 'Clearance' },
  { id: 'e-app-auth', source: 'q3_application_type', target: 'info_authorization', label: 'Authorization' },

  // To substantive assessment
  { id: 'e-clearance-sub', source: 'info_clearance', target: 'q4_substantive' },
  { id: 'e-auth-sub', source: 'info_authorization', target: 'q4_substantive' },

  // Substantive outcomes
  { id: 'e-sub-no', source: 'q4_substantive', target: 'outcome_no_slc', label: 'No SLC' },
  { id: 'e-sub-yes', source: 'q4_substantive', target: 'outcome_slc', label: 'SLC Concerns' },

  // Penalty info
  { id: 'e-sub-penalty', source: 'q4_substantive', target: 'info_penalty', label: 'Non-compliance' },

  // Final outcomes from SLC
  { id: 'e-slc-cleared', source: 'outcome_slc', target: 'outcome_cleared', label: 'Cleared' },
  { id: 'e-slc-auth', source: 'outcome_slc', target: 'outcome_authorized', label: 'Authorized' },
  { id: 'e-slc-refuse', source: 'outcome_slc', target: 'outcome_refused', label: 'Refused' },

  // From no SLC to cleared
  { id: 'e-noslc-cleared', source: 'outcome_no_slc', target: 'outcome_cleared' },
];
