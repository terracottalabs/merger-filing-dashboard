// India Merger Control Decision Tree
// Based on: data/Asia_Oceania/India_20250930.md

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
      label: 'India Merger Control Assessment',
      description: 'Determine if Indian merger control rules apply under the Competition Act, 2002.',
    },
  },

  // LEVEL 1: SMALL TARGET EXEMPTION
  {
    id: 'q1_small_target',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Does Small Target Exemption apply?',
      description: 'Target assets ≤INR 4.5B OR turnover ≤INR 12.50B.',
      details: `SMALL TARGET EXEMPTION (De Minimis):

Transaction is EXEMPT if:
- Target assets in India ≤ INR 4.5 billion, OR
- Target turnover in India ≤ INR 12.50 billion

If exemption applies, no notification required.`,
      thresholds: [
        { condition: 'Target assets in India', requirement: '≤ INR 4.5 billion' },
        { condition: 'Target turnover in India', requirement: '≤ INR 12.50 billion' },
      ],
    },
  },

  // EXEMPT OUTCOME
  {
    id: 'outcome_exempt',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP },
    data: {
      label: 'Exempt - No Filing Required',
      status: 'success',
      description: 'Small Target Exemption applies.',
      details: `The transaction is exempt from notification under the Small Target Exemption (De Minimis Rules).

No merger control filing required with CCI.`,
    },
  },

  // LEVEL 2: TRANSACTION VALUE THRESHOLD
  {
    id: 'q2_transaction_value',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does Transaction Value threshold apply?',
      description: 'Value >INR 20 billion with Substantial Business Operations in India.',
      details: `TRANSACTION VALUE TEST (both must be met):

1. Value of transaction > INR 20 billion
   (including all consideration, direct/indirect)

2. Target has Substantial Business Operations in India (SBOI):

For Digital Services:
- ≥10% global users in India, OR
- ≥10% GMV from India, OR
- ≥10% global turnover from India

For Other Sectors:
- ≥10% GMV from India AND >INR 5B in India, OR
- ≥10% global turnover from India AND >INR 5B in India`,
      thresholds: [
        { condition: 'Transaction value', requirement: '> INR 20 billion' },
        { condition: 'SBOI test', requirement: 'Must be satisfied' },
      ],
    },
  },

  // LEVEL 3: PARTIES TEST
  {
    id: 'q3_parties_test',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Do Parties Test thresholds apply?',
      description: 'Combined India assets/turnover OR worldwide assets/turnover.',
      details: `PARTIES TEST (parties to the transaction):

India-based (either):
- Combined India assets ≥ INR 25 billion, OR
- Combined India turnover ≥ INR 75 billion

Worldwide (either):
- Combined worldwide assets ≥ USD 1.25 billion
  (including India assets ≥ INR 12.50 billion), OR
- Combined worldwide turnover ≥ USD 3.75 billion
  (including India turnover ≥ INR 3.75 billion)`,
      thresholds: [
        { condition: 'Combined India assets', requirement: '≥ INR 25 billion' },
        { condition: 'Combined India turnover', requirement: '≥ INR 75 billion' },
        { condition: 'Worldwide assets (India portion)', requirement: '≥ USD 1.25B (≥ INR 12.5B India)' },
        { condition: 'Worldwide turnover (India portion)', requirement: '≥ USD 3.75B (≥ INR 3.75B India)' },
      ],
    },
  },

  // LEVEL 4: GROUP TEST
  {
    id: 'q4_group_test',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4 },
    data: {
      label: 'Do Group Test thresholds apply?',
      description: 'Group assets/turnover in India or worldwide.',
      details: `GROUP TEST (group including ultimate parents):

India-based (either):
- Group India assets ≥ INR 100 billion, OR
- Group India turnover ≥ INR 300 billion

Worldwide (either):
- Group worldwide assets ≥ USD 5 billion
  (including India assets ≥ INR 12.5 billion), OR
- Group worldwide turnover ≥ USD 15 billion
  (including India turnover ≥ INR 37.5 billion)`,
      thresholds: [
        { condition: 'Group India assets', requirement: '≥ INR 100 billion' },
        { condition: 'Group India turnover', requirement: '≥ INR 300 billion' },
        { condition: 'Group worldwide assets (India)', requirement: '≥ USD 5B (≥ INR 12.5B India)' },
        { condition: 'Group worldwide turnover (India)', requirement: '≥ USD 15B (≥ INR 37.5B India)' },
      ],
    },
  },

  // NO FILING
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 3.5 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Transaction does not meet Indian thresholds.',
      details: `The transaction is not subject to mandatory merger control filing in India.

Note: No voluntary filing system in India.`,
    },
  },

  // LEVEL 5: CHANGE OF CONTROL
  {
    id: 'q5_change_of_control',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5 },
    data: {
      label: 'Does transaction involve control?',
      description: 'Acquisition of control or minority with strategic rights.',
      details: `CONTROL DEFINITION:
- Ability to exercise material influence
- Over management, affairs, or strategic decisions

Control rights include:
- Appointment/removal of senior management
- Approval of budget/business plans
- Alteration of charter documents
- Veto rights on strategic matters
- Access to commercially sensitive information

Note: Minority stakes may be notifiable even without control if PE investor has portfolio investments creating horizontal/vertical links.`,
    },
  },

  // LEVEL 6: JV TYPE
  {
    id: 'q6_jv_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6 },
    data: {
      label: 'Is it a brownfield or greenfield JV?',
      description: 'Brownfield JVs may be notifiable; greenfield JVs are exempt.',
      details: `JOINT VENTURES:

Brownfield JV (transfer of assets):
- May be notifiable if thresholds met
- Consider assets/turnover of transferred business

Greenfield JV (new establishment):
- Generally EXEMPT from notification
- No existing assets/turnover to consider`,
      options: ['Brownfield JV', 'Greenfield JV', 'Not a JV'],
    },
  },

  // GREENFIELD OUTCOME
  {
    id: 'outcome_greenfield',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 6 },
    data: {
      label: 'Greenfield JV - Exempt',
      status: 'success',
      description: 'Greenfield joint ventures are generally exempt.',
      details: `Greenfield joint ventures (newly established) are generally exempt from merger control notification.

Note: Brownfield JVs (asset transfers) may be notifiable.`,
    },
  },

  // LEVEL 7: NOTIFICATION FORM
  {
    id: 'q7_notification_form',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Which notification form applies?',
      description: 'Form I (short) or Form II (long) based on market shares.',
      details: `NOTIFICATION FORMS:

Form I (Short Form):
- Standard filing
- Filing fee: INR 30 Lakhs

Form II (Long Form):
- Required if:
  * Competitors with >15% combined market share, OR
  * Vertically integrated with >25% individual/combined market share
- Filing fee: INR 90 Lakhs

GREEN CHANNEL:
- Deemed approval route
- Available if no horizontal/vertical/complementary overlaps`,
      thresholds: [
        { condition: 'Form I filing fee', requirement: 'INR 30 Lakhs' },
        { condition: 'Form II filing fee', requirement: 'INR 90 Lakhs' },
      ],
    },
  },

  // INFO: FORM I
  {
    id: 'info_form_i',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Form I Notification',
      description: 'Standard short-form notification.',
      details: `FORM I (Short Form):

FILING FEE: INR 30 Lakhs

Timeline:
- Prima facie opinion: 30 days
- Phase I: 30 days
- Phase II: Extended (if initiated)

Clock stops for RFIs

LANGUAGE: English (Hindi documents need translation)`,
      thresholds: [
        { condition: 'Filing fee', requirement: 'INR 30 Lakhs' },
        { condition: 'Prima facie', requirement: '30 days' },
        { condition: 'Phase I', requirement: '30 days' },
      ],
    },
  },

  // INFO: FORM II
  {
    id: 'info_form_ii',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Form II Notification',
      description: 'Long-form for complex transactions.',
      details: `FORM II (Long Form):

FILING FEE: INR 90 Lakhs

Required when:
- Competitors with >15% combined share, OR
- Vertical relationship with >25% share

Timeline:
- Prima facie opinion: 30 days
- Phase I: 30 days
- Phase II: Extended process with SCN

LANGUAGE: English`,
      thresholds: [
        { condition: 'Filing fee', requirement: 'INR 90 Lakhs' },
        { condition: 'Prima facie', requirement: '30 days' },
        { condition: 'Phase I', requirement: '30 days' },
      ],
    },
  },

  // INFO: GREEN CHANNEL
  {
    id: 'info_green_channel',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Green Channel Route',
      description: 'Deemed approval for non-problematic cases.',
      details: `GREEN CHANNEL:

Available if:
- No horizontal overlaps (competitors)
- No vertical linkages
- No complementary overlaps

Benefits:
- Deemed approval upon filing
- Streamlined process

File simplified Form I`,
    },
  },

  // INFO: GUN JUMPING
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 9 },
    data: {
      label: 'Gun-Jumping and Penalties',
      description: 'Implementation before approval is prohibited.',
      details: `STANDSTILL OBLIGATION:
- Implementation before approval prohibited
- Must run businesses separately

No carve-out permitted

PENALTIES:
- Up to 1% of total assets/turnover/transaction value
(whichever is higher)`,
      thresholds: [
        { condition: 'Gun-jumping penalty', requirement: 'Up to 1% of assets/turnover/value' },
      ],
    },
  },

  // OUTCOMES
  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 10 },
    data: {
      label: 'Transaction Cleared',
      status: 'success',
      description: 'CCI approves the transaction.',
      details: 'The Competition Commission of India has cleared the transaction.',
    },
  },

  {
    id: 'outcome_cleared_conditions',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 10 },
    data: {
      label: 'Cleared with Conditions',
      status: 'warning',
      description: 'Approved subject to commitments.',
      details: 'The CCI has approved the transaction subject to conditions/commitments.',
    },
  },

  {
    id: 'outcome_prohibited',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 10 },
    data: {
      label: 'Transaction Prohibited',
      status: 'error',
      description: 'CCI prohibits the merger.',
      details: `The CCI may prohibit mergers that cause AAEC (Appreciable Adverse Effect on Competition).

APPEAL:
- To NCLAT within 60 days`,
    },
  },
];

export const initialEdges = [
  // Start to small target
  { id: 'e1', source: 'start', target: 'q1_small_target', type: 'smoothstep' },

  // Small target exemption
  { id: 'e2', source: 'q1_small_target', target: 'outcome_exempt', label: 'Yes (Exempt)', type: 'smoothstep' },
  { id: 'e3', source: 'q1_small_target', target: 'q2_transaction_value', label: 'No', type: 'smoothstep' },

  // Transaction value
  { id: 'e4', source: 'q2_transaction_value', target: 'q5_change_of_control', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_transaction_value', target: 'q3_parties_test', label: 'No', type: 'smoothstep' },

  // Parties test
  { id: 'e6', source: 'q3_parties_test', target: 'q5_change_of_control', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q3_parties_test', target: 'q4_group_test', label: 'No', type: 'smoothstep' },

  // Group test
  { id: 'e8', source: 'q4_group_test', target: 'q5_change_of_control', label: 'Yes', type: 'smoothstep' },
  { id: 'e9', source: 'q4_group_test', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

  // Change of control
  { id: 'e10', source: 'q5_change_of_control', target: 'q6_jv_type', type: 'smoothstep' },

  // JV type
  { id: 'e11', source: 'q6_jv_type', target: 'outcome_greenfield', label: 'Greenfield', type: 'smoothstep' },
  { id: 'e12', source: 'q6_jv_type', target: 'q7_notification_form', label: 'Brownfield/Not JV', type: 'smoothstep' },

  // Notification form
  { id: 'e13', source: 'q7_notification_form', target: 'info_form_i', label: 'Form I', type: 'smoothstep' },
  { id: 'e14', source: 'q7_notification_form', target: 'info_form_ii', label: 'Form II', type: 'smoothstep' },
  { id: 'e15', source: 'q7_notification_form', target: 'info_green_channel', label: 'Green Channel', type: 'smoothstep' },

  // To outcomes
  { id: 'e16', source: 'info_form_i', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e17', source: 'info_form_i', target: 'outcome_cleared_conditions', label: 'Conditions', type: 'smoothstep' },

  { id: 'e18', source: 'info_form_ii', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e19', source: 'info_form_ii', target: 'outcome_cleared_conditions', label: 'Conditions', type: 'smoothstep' },
  { id: 'e20', source: 'info_form_ii', target: 'outcome_prohibited', label: 'Prohibited', type: 'smoothstep' },

  // Gun jumping
  { id: 'e21', source: 'info_form_ii', target: 'info_gun_jumping', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
