// Mongolia Merger Control Decision Tree
// Based on: Kimi_Agent/mongolia_merger_control_research.md

const VERTICAL_GAP = 250;
const HORIZONTAL_GAP = 450;
const CENTER_X = 600;

export const initialNodes = [
  {
    id: 'start',
    type: 'start',
    position: { x: CENTER_X, y: 0 },
    data: {
      label: 'Mongolia Merger Control Assessment',
      description: 'Mandatory pre-merger filing regime under Law on Competition (2010, amended 2024).',
    },
  },

  // LEVEL 1: Dominant Position Check
  {
    id: 'q1_dominant',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Is any party a dominant entity?',
      description: 'Mongolia merger control applies to dominant legal entities.',
      details: `DOMINANT POSITION DEFINITION:
- Holds 1/3 (33%) or more market share for manufacturing, sales, or purchases
- OR has ability to prevent other entities from entering the market
- OR has ability to drive other entities out of the market

Dominant entities must notify AFCCP for applicable transactions.`,
    },
  },

  {
    id: 'outcome_not_dominant',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Mongolia merger control only applies to dominant entities.',
      details: `No party holds a dominant position (33%+ market share).

Mongolia's competition law only requires notification from dominant entities. Non-dominant parties can proceed without merger control filing.`,
    },
  },

  // LEVEL 2: Transaction Type
  {
    id: 'q2_transaction_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2.2 },
    data: {
      label: 'What type of transaction is this?',
      description: 'Dominant entities must notify for specific transaction types (Article 8.1).',
      options: ['Merger/Consolidation', 'Share Acquisition', 'Related Entity Merger'],
      details: `NOTIFIABLE TRANSACTIONS:

1. MERGER/CONSOLIDATION: Restructuring through merger or consolidation with other entities

2. SHARE ACQUISITION (in competitor):
   - >20% of common shares, OR
   - >15% of preferred shares
   - Target must sell same type of goods/products

3. INTERDEPENDENT ENTITY MERGER: Merging with related/interdependent entities`
    },
  },

  {
    id: 'q3_competitor_shares',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.8, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'Is the target a competitor?',
      description: 'Share acquisition thresholds only apply to competitor companies.',
      details: `COMPETITOR DEFINITION:
Company selling the SAME TYPE of goods/products as the acquiring dominant entity.

If target is NOT a competitor, the share acquisition thresholds do not apply.`,
    },
  },

  {
    id: 'q4_share_percentage',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.8, y: VERTICAL_GAP * 4.2 },
    data: {
      label: 'What percentage of shares will be acquired?',
      description: 'Thresholds differ for common vs preferred shares.',
      options: ['>20% common shares', '>15% preferred shares', 'Below thresholds'],
      details: `SHARE ACQUISITION THRESHOLDS:

- Common shares: >20%
- Preferred shares: >15%

Must exceed threshold to trigger notification requirement.`,
    },
  },

  {
    id: 'outcome_not_notifiable',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.8, y: VERTICAL_GAP * 4.2 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Share acquisition does not exceed thresholds.',
      details: `Acquisition:
- <= 20% common shares
- <= 15% preferred shares

Notification not required under Article 8.1.`,
    },
  },

  {
    id: 'outcome_non_competitor',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.8, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Target is not a competitor.',
      details: `Share acquisition thresholds only apply to competitor companies selling the same type of goods/products.

No filing required for non-competitor acquisitions.`,
    },
  },

  {
    id: 'outcome_mandatory_filing',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5.3 },
    data: {
      label: 'AFCCP Filing Required',
      status: 'error',
      description: 'Mandatory notification to Authority for Fair Competition and Consumer Protection.',
      details: `PRIOR APPROVAL REQUIRED:
- Suspensory regime
- Approval must be obtained BEFORE transaction completion

REVIEW PERIOD:
- Initial: 30 days
- Extension: Additional 30 days if needed

FILING FEE: Free of charge

PENALTIES for non-compliance:
- Individual: MNT 4 million (~USD 1,183)
- Legal entity: MNT 40 million (~USD 11,831)`,
    },
  },

  // LEVEL 4: Filing Info
  {
    id: 'info_required_documents',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'Required Documents',
      description: 'Documents needed for AFCCP filing.',
      details: `REQUIRED DOCUMENTS:
1. Brief presentation of activities of each entity
2. Copy of state registration certificate for each entity
3. Reference from state registration body (highest authority, executive management)
4. Decisions/agreements regarding mergers/consolidation
5. Audited financial statements (last 2 years)
6. Information on field of activity`,
    },
  },

  {
    id: 'info_afccp_details',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'AFCCP Authority Details',
      description: 'Authority for Fair Competition and Consumer Protection.',
      details: `AFCCP (ШӨХТГ):
- Mongolian name: Шударга өрсөлдөөн, хэрэглэгчийн төлөө газар
- Website: https://www.afccp.gov.mn/
- Head: State Chief Inspector
- Decision-making: Board of the AFCCP

APPEALS:
- AFCCP decisions may be appealed to courts within 30 days`,
    },
  },

  {
    id: 'info_2024_amendments',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 5.3 },
    data: {
      label: '2024 Amendments',
      description: 'Recent changes to Competition Law (July 2024).',
      details: `LATEST AMENDMENTS (July 10, 2024):
- Article 8.1: Clarified notification requirements for dominant entities
- Article 8.2: 30-day review period with 30-day extension
- Article 8.3: Authority may reject if competition restriction likely
- Government will establish procedure for issuing final decisions`,
    },
  },

  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7.4 },
    data: {
      label: 'Transaction Cleared',
      status: 'success',
      description: 'AFCCP has authorized the transaction.',
      details: 'AFCCP will approve if the merger does not restrict competition.',
    },
  },
];

export const initialEdges = [
  { id: 'e1', source: 'start', target: 'q1_dominant', type: 'smoothstep' },
  { id: 'e2', source: 'q1_dominant', target: 'outcome_not_dominant', label: 'No', type: 'smoothstep' },
  { id: 'e3', source: 'q1_dominant', target: 'q2_transaction_type', label: 'Yes', type: 'smoothstep' },
  { id: 'e4', source: 'q2_transaction_type', target: 'q3_competitor_shares', label: 'Share Acquisition', type: 'smoothstep' },
  { id: 'e5', source: 'q2_transaction_type', target: 'outcome_mandatory_filing', label: 'Merger/Consolidation', type: 'smoothstep' },
  { id: 'e6', source: 'q2_transaction_type', target: 'outcome_mandatory_filing', label: 'Related Entity', type: 'smoothstep' },
  { id: 'e7', source: 'q3_competitor_shares', target: 'q4_share_percentage', label: 'Yes', type: 'smoothstep' },
  { id: 'e8', source: 'q3_competitor_shares', target: 'outcome_non_competitor', label: 'No', type: 'smoothstep' },
  { id: 'e9', source: 'q4_share_percentage', target: 'outcome_mandatory_filing', label: '>20% common or >15% preferred', type: 'smoothstep' },
  { id: 'e10', source: 'q4_share_percentage', target: 'outcome_not_notifiable', label: 'Below thresholds', type: 'smoothstep' },
  { id: 'e11', source: 'outcome_mandatory_filing', target: 'info_required_documents', type: 'smoothstep' },
  { id: 'e12', source: 'outcome_mandatory_filing', target: 'info_afccp_details', type: 'smoothstep' },
  { id: 'e13', source: 'outcome_mandatory_filing', target: 'info_2024_amendments', type: 'smoothstep' },
  { id: 'e14', source: 'info_required_documents', target: 'outcome_cleared', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
