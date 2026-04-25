import { useWriteContract } from 'wagmi'
import { VAULT_ADDRESS, VAULT_ABI } from '../lib/contracts'

export default function Vaults() {
  const { writeContractAsync: compound, isPending } = useWriteContract()

  const handleManualCompound = async () => {
    try {
      await compound({
        address: VAULT_ADDRESS,
        abi: VAULT_ABI,
        functionName: 'compound',
      })
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="vaults-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Vault Allocation</h1>
          <p className="page-subtitle">How weave deploys your INIT across the ecosystem.</p>
        </div>
        <button 
          className="btn btn-secondary btn-small"
          onClick={handleManualCompound}
          disabled={isPending}
          title="In production, this is called automatically by a keeper bot"
        >
          {isPending ? 'Compounding...' : 'Trigger Manual Compound (Dev)'}
        </button>
      </div>

      <div className="allocation-section">
        <div className="glass-card-static donut-container animate-in">
          <div className="donut-chart">
            <svg viewBox="0 0 36 36" width="200" height="200">
              <path
                className="donut-ring"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="3"
              />
              <path
                className="donut-segment"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#6366f1"
                strokeWidth="3"
                strokeDasharray="100, 100"
              />
            </svg>
            <div className="donut-center">
              <div className="donut-value">100%</div>
              <div className="donut-label">Echelon</div>
            </div>
          </div>
          <div className="donut-legend">
            <div className="legend-item">
              <div className="legend-color" style={{ background: '#6366f1' }}></div>
              <div className="legend-label">Echelon (Lending)</div>
              <div className="legend-value">100%</div>
            </div>
            <div className="legend-item">
              <div className="legend-color" style={{ background: 'rgba(255,255,255,0.1)' }}></div>
              <div className="legend-label">Tucana (LP)</div>
              <div className="legend-value">0%</div>
            </div>
            <div className="legend-item">
              <div className="legend-color" style={{ background: 'rgba(255,255,255,0.1)' }}></div>
              <div className="legend-label">MiniDex (LP)</div>
              <div className="legend-value">0%</div>
            </div>
          </div>
        </div>
      </div>

      <h2 style={{ fontSize: '1.25rem', marginTop: '60px', marginBottom: '24px' }}>Minitia Strategies</h2>
      
      <div className="vaults-grid">
        <div className="glass-card vault-card animate-in">
          <div className="vault-header">
            <div className="vault-name">Echelon</div>
            <div className="vault-vm">MoveVM</div>
          </div>
          <div className="vault-strategy">
            Supplying INIT to the primary lending pool. weave maintains activity by performing minimal supply interactions to keep esINIT vesting active.
          </div>
          <div className="vault-stats">
            <div className="vault-stat">
              <div className="stat-label">Current APY</div>
              <div className="stat-value" style={{ color: 'var(--accent-green)' }}>12.4%</div>
            </div>
            <div className="vault-stat">
              <div className="stat-label">Risk Level</div>
              <div className="stat-value">Low</div>
            </div>
          </div>
        </div>

        <div className="glass-card vault-card disabled animate-in" style={{ animationDelay: '0.1s' }}>
          <div className="vault-header">
            <div className="vault-name">Tucana</div>
            <div className="vault-vm">EVM</div>
          </div>
          <div className="vault-strategy">
            Providing INIT-USDC liquidity. weave handles the auto-conversion of rewards to maintain balanced LP positions.
          </div>
          <div className="vault-stats">
            <div className="vault-stat">
              <div className="stat-label">Current APY</div>
              <div className="stat-value" style={{ color: 'var(--text-muted)' }}>--</div>
            </div>
            <div className="vault-stat">
              <div className="stat-label">Risk Level</div>
              <div className="stat-value" style={{ color: 'var(--text-muted)' }}>Medium</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
