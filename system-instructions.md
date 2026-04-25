# System Instructions: weave — Cross-Minitia Yield Optimizer

## Project Overview

Build **weave**, a cross-Minitia yield vault on the Initia ecosystem that solves the esINIT vesting complexity problem. Users deposit INIT once. weave automatically bridges funds to the highest-yielding Minitia positions, maintains the minimum on-chain activity needed to keep esINIT vesting across each Minitia, and auto-compounds all rewards back into the vault. Users receive `flINIT` — a liquid receipt token representing their growing share of the vault.

The core insight: Initia's esINIT reward token is non-transferable and only vests if the user stays active in each app. With 9+ Minitias live and growing, no individual user can realistically manage activity across all of them. weave does it for them, automatically, using auto-signing.

**Native feature: `auto-signing`** — users approve a session once, weave maintains all positions and activity in the background indefinitely.

**VM: EVM (Solidity)** — deploy on an EVM-based Minitia appchain for the hackathon. Alternatively Move if the team is comfortable with MoveVM.

---

## The Problem weave Solves

| User Pain Point | What Happens Without weave |
|---|---|
| esINIT vesting | Earned esINIT stops vesting if the user goes inactive on a Minitia |
| Multi-Minitia management | Users must manually bridge to and interact with each Minitia |
| Compounding | Rewards sit idle unless manually claimed and redeployed |
| Capital allocation | No visibility into which Minitia offers the best risk-adjusted yield |
| Bridging friction | The 7-day L1→Minitia bridging UX is complex for non-technical users |

---

## Navigation Structure

### Top-Level Routes

| Route | Screen | Purpose |
|---|---|---|
| `/` | Landing / Vault Overview | APY, TVL, deposit CTA |
| `/deposit` | Deposit Flow | Enter INIT amount, approve auto-signing, receive flINIT |
| `/dashboard` | User Dashboard | Position, earned rewards, active Minitias, vesting status |
| `/vaults` | Vault Breakdown | Per-Minitia allocation, individual APYs, activity status |
| `/admin` | (Dev only) | Manual trigger for compounding, rebalancing |

### Header Elements
- weave logo
- Wallet connect button (InterwovenKit)
- flINIT balance display (once connected)
- Link to docs / GitHub

---

## Landing Page `/`

### Hero Section
- Headline: *"Deposit INIT. Earn everywhere."*
- Subheadline: *"weave automatically manages your positions across every Minitia — so your esINIT never stops vesting."*
- Primary CTA: "Deposit INIT" → routes to `/deposit`

### Key Metrics Bar (4 cards)
- Total Value Locked (USD)
- Current blended APY (weighted average across all active vaults)
- Total esINIT harvested lifetime
- Number of active Minitias

### How It Works Section (3 steps)
1. Deposit INIT → receive flINIT receipt token
2. weave bridges and deploys across Minitias, maintains activity
3. Rewards auto-compound — flINIT value grows over time

---

## Deposit Flow `/deposit`

### Step 1 — Amount Entry
- Input: INIT amount
- Display: estimated flINIT received, current exchange rate (flINIT/INIT)
- Display: estimated blended APY
- Minimum deposit: 1 INIT

### Step 2 — Auto-signing Approval
- Explain what auto-signing means in plain language: *"You approve weave once. After that, weave can compound your rewards and maintain your activity on Minitias without asking for approval every time."*
- Show exactly what permissions are being granted (display scope clearly)
- InterwovenKit auto-signing integration here

### Step 3 — Confirmation
- Summary: INIT deposited, flINIT received, auto-signing status
- Link to `/dashboard`

---

## User Dashboard `/dashboard`

### Position Overview (top section)
- flINIT balance
- Equivalent INIT value (flINIT × current exchange rate)
- Unrealized gain since deposit (%)
- Total esINIT earned (lifetime)

### Active Minitia Positions Table
Display one row per Minitia where the user has allocated funds:

| Column | Description |
|---|---|
| Minitia name + chain badge | e.g. Echelon, Tucana |
| Allocated INIT | User's share of vault allocation to this Minitia |
| Current APY | Live yield for this position |
| esINIT vesting status | Active / At risk / Paused |
| Last activity | Timestamp of last auto-signed activity tx |

### esINIT Vesting Timeline
- Visual timeline per Minitia showing vesting progress
- Flag any position where activity has lapsed and vesting is at risk
- Show estimated INIT value of fully vested esINIT

### Actions
- Withdraw (initiates 21-day unbonding — display this clearly)
- Claim vested esINIT (when available)

---

## Vault Breakdown `/vaults`

### Per-Minitia Vault Cards
One card per active Minitia showing:
- Minitia name, chain ID, VM type
- Strategy description (e.g. "Lending on Echelon", "LP provision on Tucana")
- Total vault allocation (INIT)
- Current APY (base yield + esINIT component)
- Activity requirement (what weave does to maintain esINIT vesting)
- Risk level: Low / Medium / High

### Allocation Donut Chart
- Visual breakdown of vault TVL across Minitias
- Interactive: click a segment to expand that vault's card

---

## Smart Contract Architecture

### Vault Contract (L1 or primary Minitia)

**Core storage:**
```solidity
mapping(address => uint256) public shares;       // user → flINIT shares
uint256 public totalShares;                      // total flINIT supply
uint256 public totalAssets;                      // total INIT under management
mapping(bytes32 => VaultPosition) public positions; // minitiaId → position data
```

**Key functions:**
```solidity
// Deposit INIT, receive flINIT shares
function deposit(uint256 initAmount) external returns (uint256 shares);

// Withdraw — initiates 21-day unbonding
function withdraw(uint256 shares) external;

// Claim unbonded INIT after 21-day period
function claimWithdrawal() external;

// Auto-signing entry point — called by keeper on schedule
function compound() external onlyKeeper;

// Rebalance allocation across Minitias
function rebalance(bytes32[] calldata minitiaIds, uint256[] calldata weights) external onlyKeeper;
```

**Share price formula:**
```solidity
// flINIT/INIT exchange rate increases as rewards compound
function sharePrice() public view returns (uint256) {
    if (totalShares == 0) return 1e18;
    return (totalAssets * 1e18) / totalShares;
}
```

### flINIT Token Contract
- Standard ERC-20 (or Move fungible asset)
- Minted on deposit, burned on withdrawal
- Non-rebasing: value accrues through rising share price, not balance changes
- Fully transferable and composable — can be used in other DeFi protocols

### Keeper / Auto-signing Module
- Triggered on a schedule (every epoch or every N blocks)
- Performs: claim rewards → convert esINIT → bridge to optimal Minitia → re-deploy
- Uses InterwovenKit auto-signing session — user approves scope once at deposit time
- Keeper operations are permissioned (only the registered keeper address)

---

## Data Model

### VaultPosition
```json
{
  "minitiaId": "string (chain ID)",
  "minitiaName": "string",
  "strategy": "lending | lp | staking",
  "allocatedInit": "uint256",
  "currentApy": "number (basis points)",
  "lastActivityAt": "timestamp",
  "esInitPending": "uint256",
  "esInitVesting": "boolean",
  "riskLevel": "low | medium | high"
}
```

### UserPosition
```json
{
  "address": "string",
  "flInitBalance": "uint256",
  "initEquivalent": "uint256",
  "depositedAt": "timestamp",
  "totalEsInitEarned": "uint256",
  "autoSigningActive": "boolean"
}
```

### CompoundEvent (emitted on each compound cycle)
```json
{
  "timestamp": "timestamp",
  "totalRewardsClaimed": "uint256",
  "esInitConverted": "uint256",
  "newSharePrice": "uint256",
  "gasSpent": "uint256"
}
```

---

## Minitia Strategy Integrations (MVP scope)

For the hackathon, implement ONE strategy on ONE Minitia, then stub the others in the UI.

### Priority 1 — Echelon (lending)
- Bridge INIT from L1 to Echelon via Interwoven Bridge
- Deposit into Echelon lending pool → earn lending APY + esINIT
- Activity maintenance: supply interaction every N blocks
- Echelon is a MoveVM chain with $125M+ TVL — well-established, good docs

### Priority 2 — Tucana (DeFi/LP) — stretch goal
- Bridge INIT to Tucana
- Provide liquidity to INIT-USDC pool → earn swap fees + esINIT
- More complex due to impermanent loss risk — display IL warning to user

### Stub the rest in UI
For the demo, show 3–4 Minitias in the vault breakdown with placeholder APY data. Mark them as "Coming soon" or "In integration." This makes the product feel complete without requiring full integration of every Minitia.

---

## esINIT Activity Maintenance Logic

This is weave's core value proposition. The keeper must maintain minimum activity on each Minitia where users have positions so esINIT keeps vesting.

```ts
// Pseudocode for keeper loop (runs every epoch)
async function maintainActivity(minitia: MinitiaPosition) {
  const lastActivity = await getLastActivityTimestamp(minitia.chainId);
  const hoursInactive = (Date.now() - lastActivity) / 3600000;

  if (hoursInactive > ACTIVITY_THRESHOLD_HOURS) {
    // Execute a minimal activity tx on this Minitia
    // e.g. a small self-transfer, a claim, or a supply interaction
    await executeActivityTx(minitia.chainId, minitia.strategy);
    await emitActivityEvent(minitia.chainId);
  }
}
```

Activity threshold per Minitia is configurable — read from the VIP scoring rules of each app. Display this threshold clearly in the vault breakdown UI so users understand what weave is doing on their behalf.

---

## Auto-signing Integration (InterwovenKit)

Auto-signing is the primary native feature. Integrate using InterwovenKit's auto-signing module.

```tsx
// Deposit page — request auto-signing session
import { useAutoSign } from '@initia/interwovenkit-react';

const { requestSession } = useAutoSign();

const handleDeposit = async () => {
  // Request session with defined scope
  await requestSession({
    allowedMessages: [
      'cosmos.bank.v1beta1.MsgSend',          // for activity maintenance
      '/initia.move.v1.MsgExecute',            // for vault interactions
    ],
    expiry: 365 * 24 * 60 * 60,               // 1 year session
    maxFeePerTx: '0.1',                        // fee cap per auto-signed tx
  });

  // Then proceed with deposit tx
  await executeDeposit(initAmount);
};
```

Show auto-signing session status clearly in the dashboard — active/expired/revoked — with a button to renew.

---

## Frontend Component Structure

```
weave/
├── app/
│   ├── page.tsx                    # Landing — hero + metrics + how it works
│   ├── deposit/
│   │   └── page.tsx                # Deposit flow (3 steps)
│   ├── dashboard/
│   │   └── page.tsx                # User position + esINIT status
│   ├── vaults/
│   │   └── page.tsx                # Per-Minitia breakdown
│   └── api/
│       ├── apy/route.ts            # Aggregate APY from each Minitia
│       └── positions/route.ts      # User position data
├── components/
│   ├── DepositForm.tsx             # Step-by-step deposit UI
│   ├── VaultCard.tsx               # Per-Minitia card
│   ├── EsInitTracker.tsx           # Vesting timeline per Minitia
│   ├── SharePriceChart.tsx         # flINIT/INIT ratio over time
│   ├── AutoSignBadge.tsx           # Session status indicator
│   └── MetricsBar.tsx              # TVL, APY, etc.
├── contracts/
│   ├── weaveVault.sol               # Main vault (EVM) or weaveVault.move
│   ├── FlINIT.sol                  # Receipt token
│   └── Keeper.sol                  # Compound/rebalance logic
└── lib/
    ├── initia.ts                   # Initia REST + IBC client
    ├── echelon.ts                  # Echelon strategy integration
    ├── keeper.ts                   # Off-chain keeper logic
    └── format.ts                   # INIT/flINIT formatting utilities
```

---

## Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Frontend | React + Vite | TypeScript | Standard |
| Styling | Tailwind CSS + shadcn/ui | Fast UI |
| Wallet | InterwovenKit (React SDK) | Required for auto-signing native feature |
| Smart contracts | Solidity (EVM Minitia) or Move (MoveVM Minitia) | Choose based on team familiarity |
| Contract dev | Foundry (EVM) or initiad CLI (Move) | Per track |
| Deploy | Vercel (frontend) + appchain (contracts) | |
| Data | Initia REST API + Echelon API | For live APY and position data |

---

## Environment Variables

```bash
INITIA_REST_URL=https://rest.testnet.initia.xyz
INITIA_RPC_URL=https://rpc.testnet.initia.xyz
ECHELON_REST_URL=https://rest.echelon-1.testnet.initia.xyz     # verify actual URL
ANTHROPIC_API_KEY=                                              # only if AI features added later
KEEPER_PRIVATE_KEY=                                             # keeper wallet key (never expose)
NEXT_PUBLIC_VAULT_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_FLINIT_TOKEN_ADDRESS=0x...
USE_MAINNET=false
```

---

## Core Functionalities

### Deposit & flINIT Minting
- Accept INIT from any connected wallet
- Calculate shares based on current share price
- Mint corresponding flINIT to depositor
- Register auto-signing session at deposit time

### Cross-Minitia Deployment (Keeper)
- On each compound cycle, assess APY across active Minitias
- Bridge INIT to the highest-yielding strategy via Interwoven Bridge
- Deploy to strategy (lending on Echelon, LP on Tucana, etc.)
- Log deployment event on-chain for transparency

### esINIT Activity Maintenance (Auto-signing)
- Keeper monitors last-activity timestamp per Minitia
- When threshold approached, auto-signs a minimal activity transaction
- This keeps esINIT vesting without user intervention
- Activity tx cost deducted from vault performance fee

### Auto-compounding
- Claim all pending rewards (staking, swap fees, esINIT conversions)
- Convert vested esINIT to INIT (via InitiaDEX swap)
- Re-deposit into vault → increases totalAssets → increases share price
- Emit CompoundEvent for frontend to display

### Withdrawal
- User burns flINIT shares
- Initiates 21-day unbonding for the corresponding INIT
- Show unbonding timer clearly in dashboard
- Allow early withdrawal via Minitswap (at a spread — future feature)

---

## Features for MVP

- Vault contract deployed on testnet Minitia (Echelon or custom appchain)
- flINIT ERC-20 receipt token
- Deposit flow with InterwovenKit wallet connection
- Auto-signing session request at deposit time
- Basic keeper (can be triggered manually for demo)
- Dashboard showing user position + share price
- Vault breakdown showing Echelon strategy + stubbed future Minitias
- Landing page with live TVL and APY
- esINIT vesting status tracker (can use mock data for non-active Minitias)

## Features to Exclude from MVP

- Full multi-Minitia rebalancing (implement one strategy, stub the rest)
- Governance / fee parameter voting
- Leveraged positions
- Early withdrawal via Minitswap
- Mobile wallet support beyond basic InterwovenKit
- Mainnet deployment (testnet only — `USE_MAINNET=false`)
- esINIT → LP auto-conversion (show as "coming soon" in UI)

## Stretch Goals (only if core demo is solid)

- Second Minitia strategy (Tucana LP)
- Simulated APY comparison chart showing weave vs manual staking
- flINIT composability demo — use flINIT as collateral in Echelon

---

## Technical Requirements

### Contracts
- All contracts must compile and deploy to testnet before writing any frontend
- Vault contract must be verified on InitiaScan
- Use OpenZeppelin's ERC-20 for flINIT (do not reinvent)
- Keeper functions must have access control (`onlyKeeper` modifier)
- Emit events for every state change — frontend depends on them

### Auto-signing
- Scope auto-signing session to the minimum required messages
- Always display session scope to user in plain language before they approve
- Include a "Revoke auto-signing" button prominently in the dashboard
- Test that session expiry and renewal works before the demo

### Share Price Calculation
- Share price must be monotonically increasing (rewards only add to totalAssets)
- Never allow share price to decrease except in a slashing event (not in MVP)
- Round all displayed values to 4 decimal places max

### Error States
- Wallet not connected → prompt to connect via InterwovenKit
- Auto-signing session expired → banner with "Renew session" CTA
- Compound tx failed → surface error in dashboard with retry button
- Echelon API down → show last-known APY with a "Data may be stale" label

### Performance
- Share price and TVL must load within 2 seconds
- User position data should be cached — revalidate every 60 seconds
- Never block the deposit form on background data fetches

---

## Demo Script (3 Minutes)

1. Open landing page — show TVL, blended APY, how-it-works section
2. Connect wallet via InterwovenKit
3. Deposit 10 INIT — walk through the 3-step flow, highlight auto-signing approval
4. Open dashboard — show flINIT balance, Echelon position, esINIT vesting active
5. Open vault breakdown — show Echelon strategy card + 2–3 stubbed future Minitias
6. Trigger compound manually (or show a recent compound event) — share price ticks up
7. Close with: *"Initia has 9+ Minitias live today and more launching every month. Managing esINIT vesting across all of them manually is impossible. weave makes it automatic — deposit once, earn everywhere."*

> Pre-fund the demo wallet with 50 INIT on testnet. Run through the demo three times before the presentation. The auto-signing approval step is the most impressive visual moment — don't rush it.

---

## Submission Checklist

Per the Initia hackathon submission requirements, the repo must include:

**`.initia/submission.json`:**
```json
{
  "project_name": "weave",
  "repo_url": "https://github.com/<org>/weave",
  "commit_sha": "<40-char SHA>",
  "rollup_chain_id": "<your appchain chain ID>",
  "deployed_address": "<weaveVault contract address>",
  "vm": "evm",
  "native_feature": "auto-signing",
  "core_logic_path": "contracts/weaveVault.sol",
  "native_feature_frontend_path": "app/deposit/page.tsx",
  "demo_video_url": "https://youtu.be/..."
}
```

**`README.md` must include:**
- What weave is and the problem it solves
- The custom implementation (vault + keeper + esINIT activity maintenance)
- How auto-signing improves the UX (user approves once, everything runs silently)
- How to run locally (3–4 steps)

---

## Key References

| Resource | URL |
|---|---|
| InterwovenKit auto-signing docs | https://docs.initia.xyz/interwovenkit/features/autosign/introduction |
| Initia VIP program docs | https://docs.initia.xyz/home/core-concepts/vip |
| Enshrined Liquidity docs | https://docs.initia.xyz/home/core-concepts/enshrined-liquidity |
| Echelon protocol | https://echelon.market |
| Initia testnet faucet | https://faucet.testnet.initia.xyz |
| Initia testnet REST | https://rest.testnet.initia.xyz |
| Initia examples repo | https://github.com/initia-labs/examples |
| Foundry docs | https://book.getfoundry.sh |
| InitiaScan | https://scan.initia.xyz |

---

## Summary

Build weave — a cross-Minitia INIT yield vault on the Initia ecosystem. The protocol accepts INIT deposits, issues `flINIT` liquid receipt tokens, automatically deploys capital to the highest-yielding Minitia strategies (starting with Echelon lending), maintains the on-chain activity needed to keep esINIT vesting across all positions, and auto-compounds all rewards using InterwovenKit auto-signing. The frontend is a Next.js 14 app using InterwovenKit for wallet connection and auto-signing. The smart contracts are Solidity (EVM Minitia) or Move (MoveVM). Deploy to testnet. The core differentiator is solving the esINIT vesting management problem that no existing protocol in the Initia ecosystem addresses.
