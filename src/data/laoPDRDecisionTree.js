// Lao PDR Merger Control Decision Tree
// Based on: data/Asia_Oceania/LaoPDR_20231128.md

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
      label: 'Lao PDR Merger Control Assessment',
      description: 'Determine if Lao PDR merger control rules apply under the Law on Business Competition.',
    },
  },

  // LEVEL 1: REGIME STATUS
  {
    id: 'q1_regime_status',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Is the merger control regime in effect?',
      description: 'Law passed in 2015 but implementing regulations are not yet completed.',
      details: `MERGER CONTROL STATUS:

Law on Business Competition (No. 60/NA) - July 2015:
- Section 3 introduced merger control regulation
- Lao Competition Commission (LCC) established October 2018

CURRENT STATUS:
- Implementing regulations NOT yet completed
- In practice, merger control regime is NOT in function yet
- No specific thresholds defined yet

Note: Monitor for future implementing regulations`,
    },
  },

  // REGIME NOT IN EFFECT
  {
    id: 'outcome_not_in_effect',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP },
    data: {
      label: 'Regime Not Yet Effective',
      status: 'success',
      description: 'Merger control not yet in practical effect.',
      details: `The Lao PDR merger control regime is not yet in function.

While the Law on Business Competition was passed in 2015, the implementing regulations have not been completed.

Parties should monitor for:
- Implementation of detailed regulations
- Definition of turnover/market share thresholds
- Filing procedures and forms`,
    },
  },

  // LEVEL 2: ENTERPRISE SIZE (if regime in effect)
  {
    id: 'q2_enterprise_size',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'What is the size of the enterprises involved?',
      description: 'Different requirements for large enterprises vs SMEs.',
      details: `ENTERPRISE CLASSIFICATION (under Law):

Large Enterprises:
- Must APPLY for approval of merger
- LCC must approve before implementation

SMEs (Small and Medium Enterprises):
- Must NOTIFY the LCC
- Merger does not require approval
- Notification requirement only

Note: Specific thresholds for classification not yet defined`,
      options: ['Large Enterprise', 'SME', 'Mixed (Large + SME)'],
    },
  },

  // LEVEL 3: TRANSACTION TYPE
  {
    id: 'q3_transaction_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'What type of transaction?',
      description: 'Types of combinations covered by the Law.',
      details: `COVERED TRANSACTIONS (Article 37):

- Merger of two or more enterprises
- Acquisition of control
- Transfer of enterprise
- Setting-up of a joint venture

Note: Detailed definitions of "control" not yet specified`,
      options: ['Merger', 'Acquisition', 'JV Formation', 'Asset Transfer'],
    },
  },

  // LEVEL 4: FOREIGN PRESENCE
  {
    id: 'q4_lao_presence',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4 },
    data: {
      label: 'Do the parties have business presence in Lao PDR?',
      description: 'Foreign-to-foreign transactions may be caught if entities have Lao presence.',
      details: `JURISDICTIONAL REACH:

Foreign-to-foreign transactions:
- NOT exempted from merger control
- Law applies to foreign businesses
- Requirement: Entities must have business presence in Lao PDR

Lao Presence includes:
- Registered entity in Laos
- Business operations in Laos
- Assets in Laos`,
    },
  },

  // NO LAO PRESENCE
  {
    id: 'outcome_no_lao_presence',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 4 },
    data: {
      label: 'No Lao PDR Presence',
      status: 'success',
      description: 'Jurisdiction not triggered without Lao presence.',
      details: `The Law on Business Competition applies only to entities with business presence in Lao PDR.

If no Lao presence:
- No filing required
- No jurisdiction`,
    },
  },

  // LEVEL 5: EXEMPTIONS
  {
    id: 'q5_exemptions',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5 },
    data: {
      label: 'Do any exemptions apply?',
      description: 'Article 47 exemptions under the Law.',
      details: `EXEMPTIONS (Article 47):

Merger may be exempted if:
1. Bankruptcy exemption:
   - One or more enterprises involved is under bankruptcy

2. Economic benefit exemption:
   - Merger will contribute to growth of exports, OR
   - Foster technological and technical development

Note: LCC or Government may also grant exemptions`,
    },
  },

  // EXEMPT
  {
    id: 'outcome_exempt',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 5 },
    data: {
      label: 'Exempt from Approval',
      status: 'success',
      description: 'Exemption may apply under Article 47.',
      details: `The merger may be exempted from approval requirements under Article 47 of the Law on Business Competition.

Parties should apply for exemption determination from LCC.`,
    },
  },

  // INFO: REQUIRED DOCUMENTS
  {
    id: 'info_documents',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 6 },
    data: {
      label: 'Required Documents',
      description: 'Documents for LCC application/notification.',
      details: `REQUIRED DOCUMENTS:

For Large Enterprises (Application):
- LCC Application Form
- Enterprise Registration Certificate (each party)
- Audited financial statements (last 2 years)
- Contract/agreement of combination

For SMEs (Notification):
- Simplified notification
- Exempt from submitting full documents
- But merger must still be notified

Note: Forms not yet finalized`,
    },
  },

  // INFO: TIMELINE
  {
    id: 'info_timeline',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Review Timeline',
      description: 'LCC review process and deadlines.',
      details: `TIMELINE:

Completeness Assessment:
- 7 working days to review documents
- Written request for additional information if incomplete

Merger Assessment:
- 30 working days from complete notification
- LCC must approve or disapprove
- Reasons provided if disapproved

Extension:
- May be extended by 30 days
- Requires Minister of Industry & Commerce approval`,
      thresholds: [
        { condition: 'Completeness check', requirement: '7 working days' },
        { condition: 'Merger assessment', requirement: '30 working days' },
        { condition: 'Extension possible', requirement: '+30 days (Minister approval)' },
      ],
    },
  },

  // INFO: SECTOR REGULATORS
  {
    id: 'info_sector_regulators',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.2, y: VERTICAL_GAP * 5 },
    data: {
      label: 'Sector-Specific Regulators',
      description: 'Additional approvals may be required.',
      details: `SECTOR REGULATORS (Article 82):

The following sectors have enforcement rights:
- Finance
- Public Works and Transport
- Public Health
- Education and Sports
- Agriculture and Forestry
- Posts and Telecommunications
- Science and Technology
- Energy and Mines
- Bank of Lao PDR

Note: Industry-specific legislation should always be considered`,
    },
  },

  // OUTCOMES
  {
    id: 'outcome_approved',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Merger Approved',
      status: 'success',
      description: 'LCC approves the merger.',
      details: 'The Lao Competition Commission has approved the merger.',
    },
  },

  {
    id: 'outcome_prohibited',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Merger Prohibited',
      status: 'error',
      description: 'LCC disapproves the merger.',
      details: `The Lao Competition Commission has disapproved the merger.

Reasons must be provided.

Appeal process not yet specified in implementing regulations.`,
    },
  },
];

export const initialEdges = [
  // Start to regime status
  { id: 'e1', source: 'start', target: 'q1_regime_status', type: 'smoothstep' },

  // Regime status
  { id: 'e2', source: 'q1_regime_status', target: 'outcome_not_in_effect', label: 'Not in effect', type: 'smoothstep' },
  { id: 'e3', source: 'q1_regime_status', target: 'q2_enterprise_size', label: 'In effect', type: 'smoothstep' },

  // Enterprise size
  { id: 'e4', source: 'q2_enterprise_size', target: 'q3_transaction_type', type: 'smoothstep' },

  // Transaction type
  { id: 'e5', source: 'q3_transaction_type', target: 'q4_lao_presence', type: 'smoothstep' },

  // Lao presence
  { id: 'e6', source: 'q4_lao_presence', target: 'outcome_no_lao_presence', label: 'No presence', type: 'smoothstep' },
  { id: 'e7', source: 'q4_lao_presence', target: 'q5_exemptions', label: 'Has presence', type: 'smoothstep' },

  // Exemptions
  { id: 'e8', source: 'q5_exemptions', target: 'outcome_exempt', label: 'Exempt', type: 'smoothstep' },
  { id: 'e9', source: 'q5_exemptions', target: 'info_documents', label: 'Not exempt', type: 'smoothstep' },

  // Documents to timeline
  { id: 'e10', source: 'info_documents', target: 'info_timeline', type: 'smoothstep' },

  // To outcomes
  { id: 'e11', source: 'info_timeline', target: 'outcome_approved', label: 'Approved', type: 'smoothstep' },
  { id: 'e12', source: 'info_timeline', target: 'outcome_prohibited', label: 'Prohibited', type: 'smoothstep' },

  // Sector regulators
  { id: 'e13', source: 'q4_lao_presence', target: 'info_sector_regulators', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
