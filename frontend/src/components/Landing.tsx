import { Link } from 'react-router-dom'
import { useReadContract } from 'wagmi'
import { formatUnits } from 'viem'
import { VAULT_ADDRESS, VAULT_ABI } from '../lib/contracts'

export default function Landing() {
  const { data: totalAssets } = useReadContract({
    address: VAULT_ADDRESS, abi: VAULT_ABI, functionName: 'totalAssets',
    query: { refetchInterval: 15000 },
  })

  const { data: sharePrice } = useReadContract({
    address: VAULT_ADDRESS, abi: VAULT_ABI, functionName: 'sharePrice',
    query: { refetchInterval: 15000 },
  })

  const tvl = totalAssets ? Number(formatUnits(totalAssets as bigint, 18)).toFixed(2) : '0.00'
  const price = sharePrice ? Number(formatUnits(sharePrice as bigint, 18)).toFixed(4) : '1.0000'

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <h1>
          Deposit INIT.<br />
          <span className="gradient-text">Earn everywhere.</span>
        </h1>
        <p className="subtitle">
          weave automatically manages your positions across every Minitia — so your esINIT never stops vesting. One deposit. Maximum yield.
        </p>
        <div className="hero-cta">
          <Link to="/deposit" className="btn btn-primary btn-large" id="hero-deposit-btn">
            Deposit INIT →
          </Link>
          <Link to="/vaults" className="btn btn-secondary btn-large" id="hero-vaults-btn">
            View Vaults
          </Link>
        </div>
      </section>

      {/* Metrics */}
      <section className="metrics-bar">
        <div className="glass-card metric-card animate-in">
          <div className="label">Total Value Locked</div>
          <div className="value">{tvl} INIT</div>
        </div>
        <div className="glass-card metric-card animate-in">
          <div className="label">Blended APY</div>
          <div className="value green">12.4%</div>
        </div>
        <div className="glass-card metric-card animate-in">
          <div className="label">Share Price (flINIT/INIT)</div>
          <div className="value purple">{price}</div>
        </div>
        <div className="glass-card metric-card animate-in">
          <div className="label">Active Minitias</div>
          <div className="value">1 / 4</div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <h2 className="section-title">How It Works</h2>
        <div className="steps-grid">
          <div className="glass-card step-card animate-in">
            <div className="step-number">1</div>
            <h3>Deposit INIT</h3>
            <p>Connect your wallet and deposit INIT. You receive flINIT — a liquid receipt token representing your share of the vault.</p>
          </div>
          <div className="glass-card step-card animate-in">
            <div className="step-number">2</div>
            <h3>Auto-Deploy & Maintain</h3>
            <p>weave bridges and deploys capital across the highest-yielding Minitia strategies. It maintains activity to keep esINIT vesting.</p>
          </div>
          <div className="glass-card step-card animate-in">
            <div className="step-number">3</div>
            <h3>Auto-Compound</h3>
            <p>Rewards are automatically harvested and reinvested. Your flINIT value grows over time — no manual claiming needed.</p>
          </div>
        </div>
      </section>
    </>
  )
}
