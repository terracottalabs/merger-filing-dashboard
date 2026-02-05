// New Zealand Merger Control Decision Tree
// Based on: data/Asia_Oceania/NewZealand_20260127.md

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
      label: 'New Zealand Merger Control Assessment',
      description: 'Determine if NZ merger control rules apply under the Commerce Act 1986.',
    },
  },

  // LEVEL 1: REGIME TYPE
  {
    id: 'q1_regime_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Understanding the NZ merger control regime',
      description: 'Voluntary regime with substantial lessening of competition test.',
      details: `NEW ZEALAND MERGER CONTROL:

REGIME TYPE: Voluntary

Key Principle:
- It is ILLEGAL to complete an acquisition that results, or is likely to result, in a substantial lessening of competition (SLC) in a NZ market WITHOUT first obtaining approval

No Mandatory Thresholds:
- No turnover, market share, or asset thresholds
- Parties decide whether to file

Options:
1. Notify and seek clearance
2. "Courtesy letter" for informal indication
3. Proceed without notification (risk-based)`,
    },
  },

  // LEVEL 2: NZ MARKET IMPACT
  {
    id: 'q2_nz_market_impact',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Will the transaction affect a market in New Zealand?',
      description: 'NZ Commerce Commission jurisdiction requires NZ market impact.',
      details: `JURISDICTIONAL REACH:

Pure foreign-to-foreign mergers:
- Outside NZ Commerce Commission jurisdiction
- If NO impact on NZ market

Jurisdiction triggered if:
- Acquisition affects a market in New Zealand
- Parties operate in NZ market
- Transaction has competitive effect in NZ

Note: For overseas acquisitions of NZ companies, special rules apply (Section 47A-D)`,
    },
  },

  // NO NZ IMPACT
  {
    id: 'outcome_no_nz_impact',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'No NZ Market Impact',
      status: 'success',
      description: 'Jurisdiction not triggered without NZ market impact.',
      details: `The New Zealand Commerce Commission's jurisdiction is limited to transactions that affect markets in New Zealand.

Pure foreign-to-foreign mergers with no NZ nexus are outside jurisdiction.`,
    },
  },

  // LEVEL 3: COMPETITION ASSESSMENT
  {
    id: 'q3_competition_assessment',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Is the merger likely to substantially lessen competition?',
      description: 'Substantial lessening of competition (SLC) test.',
      details: `SUBSTANTIAL LESSENING OF COMPETITION (SLC) TEST:

Section 66(3)(a) Commerce Act:
Clearance granted if:
"Satisfied that the acquisition will not have, or would not be likely to have, the effect of substantially lessening competition in a market"

Factors considered:
- Market concentration
- Barriers to entry
- Countervailing power
- Failing firm defense
- Efficiencies (rare in clearance)

Proposed amendment:
- Includes "creating, strengthening or entrenching" market power`,
    },
  },

  // LEVEL 4: FILING DECISION
  {
    id: 'q4_filing_decision',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4 },
    data: {
      label: 'What is the filing approach?',
      description: 'Options for notifying the NZ Commerce Commission.',
      details: `FILING OPTIONS:

1. FORMAL CLEARANCE APPLICATION
   - Binding decision from NZCC
   - Fee: NZD $3,680
   - Timeline: 40 working days (often extended)

2. "COURTESY LETTER" (Informal)
   - Informal notification of anticipated merger
   - NZCC indicates whether formal clearance advisable
   - No statutory deadline
   - NZCC reserves right to investigate if circumstances change

3. AUTHORIZATION (for public benefits)
   - If merger has anti-competitive effects but public benefits outweigh
   - Fee: NZD $36,800
   - Considers efficiency/economic benefits

4. PROCEED WITHOUT NOTIFICATION
   - Risk-based approach
   - NZCC can investigate pre or post-closing`,
      options: ['Formal Clearance', 'Courtesy Letter', 'Authorization', 'Proceed Without Filing'],
    },
  },

  // LEVEL 5: MARKET SHARE SAFE HARBOR
  {
    id: 'q5_safe_harbor',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'Do market share safe harbors apply?',
      description: 'Indicative thresholds for competition concerns.',
      details: `MARKET SHARE INDICATORS (Not formal safe harbors):

Scenario A:
- Post-merger: 3 largest firms < 70% combined
- AND merged firm < 40% share
→ Less likely to raise concerns

Scenario B:
- Post-merger: 3 largest firms ≥ 70% combined
- AND merged firm < 20% share
→ Less likely to raise concerns

Note: These are guidance only, NOT formal safe harbors

Other factors:
- Market concentration (HHI)
- Competitive constraints
- Entry barriers`,
    },
  },

  // INFO: TIMELINE
  {
    id: 'info_timeline',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 5.5 },
    data: {
      label: 'Clearance Timeline',
      description: 'NZCC review process and phases.',
      details: `TIMELINE:

Pre-notification:
- Highly recommended
- Draft application provided 1 week before
- Informal discussions with case team

Phase I (Initial Investigation):
- 40 working days statutory
- Statement of Preliminary Issues by day 5
- Submissions due 10 working days later
- Extension typical for complex cases

Statement of Issues (if concerns):
- Additional ~40 working days
- Further information requests
- SOI published around day 50

Statement of Unresolved Issues (if still concerns):
- Additional time (130+ days total)
- Final determination

Proposed amendments:
- Clearance: 140 working days
- Authorization: 160 working days`,
      thresholds: [
        { condition: 'Statutory deadline', requirement: '40 working days' },
        { condition: 'With SOI', requirement: '~90 working days' },
        { condition: 'With SOUI', requirement: '130+ working days' },
      ],
    },
  },

  // INFO: FILING FEES
  {
    id: 'info_filing_fees',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 5.5 },
    data: {
      label: 'Filing Fees',
      description: 'NZCC application fees.',
      details: `FILING FEES (including GST):

Merger Clearance:
- NZD $3,680

Merger Authorization:
- NZD $36,800

Note:
- Fees must accompany application
- Proof of payment required
- Non-refundable`,
      thresholds: [
        { condition: 'Clearance', requirement: 'NZD $3,680' },
        { condition: 'Authorization', requirement: 'NZD $36,800' },
      ],
    },
  },

  // INFO: FOREIGN INVESTMENT
  {
    id: 'info_oio',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 4 },
    data: {
      label: 'Overseas Investment Office (OIO)',
      description: 'Foreign investment control for sensitive NZ assets.',
      details: `OVERSEAS INVESTMENT ACT 2005:

Overseas Person definition:
- Not NZ citizen AND not ordinarily resident, OR
- Entity incorporated overseas/>25% owned by overseas persons

MANDATORY APPROVAL for:
- Significant business assets > NZD $100m
- Sensitive land (various categories)
- Fishing quota
- Forestry
- Strategically Important Businesses (SIBs)

Tests applied:
- Investor Test (character/capability)
- Benefit to NZ Test
- National Interest Test (for SIBs)

Timeline:
- Investor: 35 working days
- National Interest: 55 working days
- Fishing quota: 200 working days

Fees:
- Significant business: NZD $38,800
- Business + land: NZD $68,200 - $146,500`,
    },
  },

  // INFO: GUN JUMPING
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Implementation and Gun-Jumping',
      description: 'Rules on merger implementation.',
      details: `IMPLEMENTATION RULES:

Voluntary regime:
- Implementation NOT prohibited before approval
- Parties can proceed without clearance

BUT:
- If implemented without clearance:
  * NZCC considers application withdrawn
  * NZCC can still investigate
  * Risk of divestment/penalties if SLC found

Proposed amendments:
- NZCC power to suspend completion
- 40 working days to investigate
- Power to compel clearance application

Penalties:
- Divestment orders
- Pecuniary penalties
- 2 years to bring divestment proceedings
- 3 years to bring penalty proceedings`,
    },
  },

  // INFO: CARVE OUT
  {
    id: 'info_carve_out',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Carve-Out Strategy',
      description: 'Structuring to isolate NZ assets.',
      details: `CARVE-OUT POSSIBILITIES:

NZCC position:
- Only has jurisdiction over mergers that:
  * Have not been completed, AND
  * Remain conditional upon NZCC approval

Carve-out structure:
- May be possible to "carve out" NZ business
- Pending NZCC approval
- Depends on nature of merger and operations

Recommendation:
- Discuss with NZ counsel early
- Structure transaction appropriately
- Technical area requiring specialist advice`,
    },
  },

  // OUTCOMES
  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 8.5 },
    data: {
      label: 'Clearance Granted',
      status: 'success',
      description: 'NZCC grants clearance.',
      details: `The New Zealand Commerce Commission has granted clearance.

The acquisition will not have, or would not be likely to have, the effect of substantially lessening competition in a market.`,
    },
  },

  {
    id: 'outcome_cleared_divestments',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 8.5 },
    data: {
      label: 'Cleared with Divestments',
      status: 'warning',
      description: 'Approved subject to structural remedies.',
      details: `The NZCC has approved the transaction subject to divestment undertakings.

- Structural remedies only (currently)
- 6-12 months typically to complete divestments
- Undertaking void if not complied with

Note: Proposed amendment would allow behavioral undertakings`,
    },
  },

  {
    id: 'outcome_declined',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 8.5 },
    data: {
      label: 'Clearance Declined',
      status: 'error',
      description: 'NZCC declines clearance.',
      details: `The NZCC has declined to grant clearance.

Because regime is voluntary:
- Parties can still proceed
- BUT substantial risk of NZCC seeking injunction
- Or post-completion investigation and penalties

APPEAL:
- Appeal to High Court within 20 working days
- Rehearing of substance
- Further appeal to Court of Appeal/Supreme Court with leave`,
    },
  },
];

export const initialEdges = [
  // Start to regime type
  { id: 'e1', source: 'start', target: 'q1_regime_type', type: 'smoothstep' },

  // Regime type to NZ impact
  { id: 'e2', source: 'q1_regime_type', target: 'q2_nz_market_impact', type: 'smoothstep' },

  // NZ impact
  { id: 'e3', source: 'q2_nz_market_impact', target: 'outcome_no_nz_impact', label: 'No impact', type: 'smoothstep' },
  { id: 'e4', source: 'q2_nz_market_impact', target: 'q3_competition_assessment', label: 'NZ impact', type: 'smoothstep' },

  // Competition assessment to filing decision
  { id: 'e5', source: 'q3_competition_assessment', target: 'q4_filing_decision', type: 'smoothstep' },

  // Filing decision branches
  { id: 'e6', source: 'q4_filing_decision', target: 'info_timeline', label: 'Formal Clearance', type: 'smoothstep' },
  { id: 'e7', source: 'q4_filing_decision', target: 'info_timeline', label: 'Courtesy Letter', type: 'smoothstep' },
  { id: 'e8', source: 'q4_filing_decision', target: 'info_timeline', label: 'Authorization', type: 'smoothstep' },
  { id: 'e9', source: 'q4_filing_decision', target: 'q5_safe_harbor', label: 'Proceed Without Filing', type: 'smoothstep' },

  // Safe harbor
  { id: 'e10', source: 'q5_safe_harbor', target: 'info_timeline', type: 'smoothstep' },

  // Timeline to outcomes
  { id: 'e11', source: 'info_timeline', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e12', source: 'info_timeline', target: 'outcome_cleared_divestments', label: 'With Divestments', type: 'smoothstep' },
  { id: 'e13', source: 'info_timeline', target: 'outcome_declined', label: 'Declined', type: 'smoothstep' },

  // Filing fees
  { id: 'e14', source: 'info_timeline', target: 'info_filing_fees', type: 'smoothstep' },

  // OIO
  { id: 'e15', source: 'q2_nz_market_impact', target: 'info_oio', type: 'smoothstep' },

  // Gun jumping
  { id: 'e16', source: 'info_timeline', target: 'info_gun_jumping', type: 'smoothstep' },

  // Carve out
  { id: 'e17', source: 'info_timeline', target: 'info_carve_out', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
