// Japan Merger Control Decision Tree
// Based on: data/Asia_Oceania/Japan_20250902.md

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
      label: 'Japan Merger Control Assessment',
      description: 'Determine if Japanese merger control rules apply under the Antimonopoly Act.',
    },
  },

  // LEVEL 1: TRANSACTION TYPE
  {
    id: 'q1_transaction_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'What type of transaction?',
      description: 'Different thresholds apply to different transaction types.',
      details: `TRANSACTION TYPES:

1. SHARE ACQUISITION
   - Acquisition of shares/voting rights
   - Different thresholds at 20% and 50%

2. MERGER
   - Company merger/absorption

3. COMPANY SPLIT
   - Joint incorporation-type or absorption-type

4. JOINT SHARE TRANSFER
   - Transfer to newly incorporated company

5. BUSINESS/ASSET ACQUISITION
   - Acquisition of business or fixed assets`,
      options: ['Share Acquisition', 'Merger', 'Company Split', 'Joint Share Transfer', 'Business/Asset Acquisition'],
    },
  },

  // LEVEL 2: SHARE ACQUISITION THRESHOLDS
  {
    id: 'q2_share_thresholds',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Do share acquisition thresholds apply?',
      description: 'Domestic turnover and voting rights thresholds.',
      details: `SHARE ACQUISITION THRESHOLDS (ALL must be met):

1. Acquirer domestic turnover > JPY 20 billion

2. Target domestic turnover > JPY 5 billion

3. Voting rights ratio AFTER acquisition:
   - Exceeds 20%, OR
   - Exceeds 50%

Note: Special rules apply for banking/insurance acquisitions (5% and 10% thresholds)`,
      thresholds: [
        { condition: 'Acquirer domestic turnover', requirement: '> JPY 20 billion' },
        { condition: 'Target domestic turnover', requirement: '> JPY 5 billion' },
        { condition: 'Voting rights acquired', requirement: '> 20% or > 50%' },
      ],
    },
  },

  // LEVEL 2: MERGER THRESHOLDS
  {
    id: 'q2_merger_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Do merger thresholds apply?',
      description: 'Domestic turnover of merging parties.',
      details: `MERGER THRESHOLDS (ALL must be met):

1. One party domestic turnover > JPY 20 billion

2. Another party domestic turnover > JPY 5 billion`,
      thresholds: [
        { condition: 'One party domestic turnover', requirement: '> JPY 20 billion' },
        { condition: 'Another party domestic turnover', requirement: '> JPY 5 billion' },
      ],
    },
  },

  // LEVEL 2: COMPANY SPLIT THRESHOLDS
  {
    id: 'q2_split_thresholds',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Do company split thresholds apply?',
      description: 'Different rules for joint incorporation and absorption types.',
      details: `COMPANY SPLIT THRESHOLDS:

JOINT INCORPORATION-TYPE:
- All business split: One party >JPY 20B AND another >JPY 5B
- Substantial part split: Various combinations of JPY 20B/10B/5B/3B

ABSORPTION-TYPE:
- All business split: Splitting party >JPY 20B AND absorbing party >JPY 5B (or vice versa)
- Substantial part split: Various combinations

See detailed thresholds in documentation.`,
      thresholds: [
        { condition: 'Domestic turnover (various)', requirement: 'JPY 3B - 20B depending on type' },
      ],
    },
  },

  // NO FILING
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 3 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Transaction does not meet Japanese thresholds.',
      details: `The transaction is not subject to mandatory merger control filing.

Note: JFTC may still request information or initiate review if competition concerns exist.`,
    },
  },

  // LEVEL 3: INTRA-GROUP EXEMPTION
  {
    id: 'q3_intra_group',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3.5 },
    data: {
      label: 'Is this an intra-group transaction?',
      description: 'Transactions within same company group are exempt.',
      details: `INTRA-GROUP EXEMPTION:

The following are exempt:
- Mergers within same company group
- Company splits within same group
- Joint share transfers within same group
- Business/asset transfers within same group

Must not result in change in control structure.`,
    },
  },

  // EXEMPT OUTCOME
  {
    id: 'outcome_exempt',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 3.5 },
    data: {
      label: 'Intra-Group Exemption',
      status: 'success',
      description: 'Intra-group transactions are exempt.',
      details: 'Transactions within the same company group are exempt from merger notification.',
    },
  },

  // LEVEL 4: VOLUNTARY FILING
  {
    id: 'q4_voluntary',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'Consider voluntary consultation?',
      description: 'JFTC recommends voluntary filing for large transactions.',
      details: `VOLUNTARY CONSULTATION:

JFTC recommends voluntary consultation if:

1. Transaction value > JPY 40 billion, AND
2. Expected to affect consumers in Japan:
   - Business/R&D site in Japan, OR
   - Activities addressing Japanese consumers, OR
   - Target Japan turnover > JPY 100 million

Note: JFTC can review and oppose transactions even below thresholds.`,
      thresholds: [
        { condition: 'Transaction value', requirement: '> JPY 40 billion' },
        { condition: 'Japan nexus', requirement: 'Affects Japanese consumers' },
      ],
    },
  },

  // LEVEL 5: TIMING
  {
    id: 'q5_timing',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5.5 },
    data: {
      label: 'When to file notification?',
      description: 'At least 30 days prior to implementation.',
      details: `FILING TIMING:

MANDATORY:
- At least 30 days BEFORE implementation

Waiting period:
- 30 days from formal acceptance
- JFTC can shorten upon request
- JFTC can extend to 120 days (Phase II)

PRE-NOTIFICATION:
- Highly recommended
- Common practice in Japan
- Extensive pre-notification consultation expected`,
      thresholds: [
        { condition: 'Pre-implementation filing', requirement: 'At least 30 days before' },
        { condition: 'Waiting period', requirement: '30 days (can be shortened)' },
        { condition: 'Phase II', requirement: 'Up to 120 days' },
      ],
    },
  },

  // INFO: FILING DETAILS
  {
    id: 'info_filing',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.8, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Filing Requirements',
      description: 'Forms, language, and documents.',
      details: `FILING REQUIREMENTS:

FORMS:
- Type-specific notification forms
- Available from JFTC website

LANGUAGE:
- Japanese only
- Foreign documents need translation

DOCUMENTS REQUIRED:
- Articles of association
- Annual reports (latest audited)
- Transaction agreements
- Shareholder lists
- Board resolutions
- Ultimate parent annual reports
- Power of attorney

NO FILING FEES`,
      thresholds: [
        { condition: 'Filing fee', requirement: 'None' },
        { condition: 'Language', requirement: 'Japanese' },
      ],
    },
  },

  // INFO: FOREIGN INVESTMENT CONTROL
  {
    id: 'info_fefta',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.8, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Foreign Investment Control (FEFTA)',
      description: 'Additional screening for foreign investors.',
      details: `FOREIGN EXCHANGE AND FOREIGN TRADE ACT (FEFTA):

Prior notification required for:
- Acquisition of shares in listed company (≥1%)
- Acquisition of non-listed company shares
- Business transfer/acquisition

Designated Business Sectors include:
- Cybersecurity, electricity, gas
- Telecommunications, water supply
- Railways, oil, semiconductors

Core Business Sectors (stricter):
- Weapons, aircraft, nuclear
- Space, dual-use technologies
- Critical minerals, batteries

Review period: 30 days (can extend 4 months)

Exemption rules available for certain investors.`,
    },
  },

  // INFO: GUN JUMPING
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Gun-Jumping and Penalties',
      description: 'Implementation before approval is prohibited.',
      details: `STANDSTILL OBLIGATION:
- Implementation before approval prohibited
- 30-day waiting period applies
- JFTC can shorten period

CARVE-OUT:
- Generally not recommended
- JFTC not comfortable with carve-out strategies

PENALTIES:
- Fine: Up to JPY 2 million
- JFTC can file lawsuit to invalidate merger
- Criminal penalties possible`,
      thresholds: [
        { condition: 'Fine for implementation without filing', requirement: 'Up to JPY 2 million' },
      ],
    },
  },

  // LEVEL 6: REVIEW OUTCOMES
  {
    id: 'q6_outcome',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 8 },
    data: {
      label: 'What is the review outcome?',
      description: 'JFTC decision on merger clearance.',
      details: `REVIEW OUTCOMES:

Phase I (30 days):
- Cleared: No cease-and-desist order
- Phase II initiated: Additional review

Phase II (up to 120 days):
- Cleared: Notice of no order
- Cease-and-desist order: Prohibition

REMEDIES:
- Structural (divestiture)
- Behavioral (licensing, supply commitments)
- Must be completed before implementation`,
    },
  },

  // OUTCOMES
  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 9.5 },
    data: {
      label: 'Transaction Cleared',
      status: 'success',
      description: 'JFTC clears the transaction.',
      details: `The JFTC has cleared the transaction.

Phase I: Cleared within 30 days
OR
Phase II: Cleared with/without remedies`,
    },
  },

  {
    id: 'outcome_cleared_remedies',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 9.5 },
    data: {
      label: 'Cleared with Remedies',
      status: 'warning',
      description: 'Approved subject to conditions.',
      details: 'The JFTC has approved the transaction subject to remedies.\n\nStructural or behavioral remedies must be implemented.',
    },
  },

  {
    id: 'outcome_prohibited',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 9.5 },
    data: {
      label: 'Transaction Prohibited',
      status: 'error',
      description: 'JFTC issues cease-and-desist order.',
      details: `The JFTC has determined the merger substantially restrains competition.

Cease-and-desist order issued.

APPEAL:
- To Tokyo District Court
- Rare in practice (parties usually abandon)`,
    },
  },
];

export const initialEdges = [
  // Start to transaction type
  { id: 'e1', source: 'start', target: 'q1_transaction_type', type: 'smoothstep' },

  // Transaction type branches
  { id: 'e2', source: 'q1_transaction_type', target: 'q2_share_thresholds', label: 'Share Acquisition', type: 'smoothstep' },
  { id: 'e3', source: 'q1_transaction_type', target: 'q2_merger_thresholds', label: 'Merger', type: 'smoothstep' },
  { id: 'e4', source: 'q1_transaction_type', target: 'q2_split_thresholds', label: 'Company Split', type: 'smoothstep' },
  { id: 'e5', source: 'q1_transaction_type', target: 'q2_merger_thresholds', label: 'Joint Share Transfer', type: 'smoothstep' },
  { id: 'e6', source: 'q1_transaction_type', target: 'q2_share_thresholds', label: 'Business/Asset', type: 'smoothstep' },

  // Share thresholds
  { id: 'e7', source: 'q2_share_thresholds', target: 'q3_intra_group', label: 'Yes', type: 'smoothstep' },
  { id: 'e8', source: 'q2_share_thresholds', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

  // Merger thresholds
  { id: 'e9', source: 'q2_merger_thresholds', target: 'q3_intra_group', label: 'Yes', type: 'smoothstep' },
  { id: 'e10', source: 'q2_merger_thresholds', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

  // Split thresholds
  { id: 'e11', source: 'q2_split_thresholds', target: 'q3_intra_group', label: 'Yes', type: 'smoothstep' },
  { id: 'e12', source: 'q2_split_thresholds', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

  // Intra-group
  { id: 'e13', source: 'q3_intra_group', target: 'outcome_exempt', label: 'Yes', type: 'smoothstep' },
  { id: 'e14', source: 'q3_intra_group', target: 'q4_voluntary', label: 'No', type: 'smoothstep' },

  // Voluntary
  { id: 'e15', source: 'q4_voluntary', target: 'q5_timing', label: 'File Voluntarily', type: 'smoothstep' },
  { id: 'e16', source: 'q4_voluntary', target: 'q5_timing', label: 'Mandatory Filing', type: 'smoothstep' },

  // Timing to filing info
  { id: 'e17', source: 'q5_timing', target: 'info_filing', type: 'smoothstep' },

  // Filing to outcome
  { id: 'e18', source: 'info_filing', target: 'q6_outcome', type: 'smoothstep' },

  // To FEFTA
  { id: 'e19', source: 'q5_timing', target: 'info_fefta', type: 'smoothstep' },

  // Outcomes
  { id: 'e20', source: 'q6_outcome', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e21', source: 'q6_outcome', target: 'outcome_cleared_remedies', label: 'With Remedies', type: 'smoothstep' },
  { id: 'e22', source: 'q6_outcome', target: 'outcome_prohibited', label: 'Prohibited', type: 'smoothstep' },

  // Gun jumping
  { id: 'e23', source: 'q6_outcome', target: 'info_gun_jumping', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
