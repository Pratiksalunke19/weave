import { useWriteContract } from 'wagmi'
import { useState, useEffect } from 'react'
import { VAULT_ADDRESS, VAULT_ABI } from '../lib/contracts'

export default function Vaults() {
  const { writeContractAsync: compound, isPending } = useWriteContract()

  const [apys, setApys] = useState([
    { id: 'echelon', name: 'Echelon', vm: 'MoveVM', desc: 'Supplying INIT to the primary lending pool.', apy: 12.4, color: '#6366f1' },
    { id: 'tucana', name: 'Tucana', vm: 'EVM', desc: 'Providing INIT-USDC liquidity.', apy: 8.5, color: '#34d399' },
    { id: 'minidex', name: 'MiniDex', vm: 'WasmVM', desc: 'Providing INIT-ETH liquidity.', apy: 10.2, color: '#fbbf24' },
  ])

  useEffect(() => {
    // Simulate smart contract yield optimization scanning APYs
    const interval = setInterval(() => {
      setApys(prev => {
        const newApys = [...prev]
        const targetIndex = Math.floor(Math.random() * newApys.length)
        newApys.forEach((v, i) => {
          if (i === targetIndex) {
            v.apy = Number((Math.random() * 8 + 14).toFixed(1)) // 14.0 to 22.0
          } else {
            v.apy = Number((Math.random() * 6 + 6).toFixed(1)) // 6.0 to 12.0
          }
        })
        return newApys
      })
    }, 6000)
    return () => clearInterval(interval)
  }, [])

  const bestVault = apys.reduce((prev, current) => (prev.apy > current.apy) ? prev : current)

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
                stroke={bestVault.color}
                strokeWidth="3"
                strokeDasharray="100, 100"
                style={{ transition: 'stroke 0.5s ease' }}
              />
            </svg>
            <div className="donut-center">
              <div className="donut-value">100%</div>
              <div className="donut-label" style={{ transition: 'color 0.5s ease' }}>{bestVault.name}</div>
            </div>
          </div>
          <div className="donut-legend">
            {apys.map(v => (
              <div className="legend-item" key={v.id}>
                <div className="legend-color" style={{ background: v.id === bestVault.id ? v.color : 'rgba(255,255,255,0.1)', transition: 'background 0.5s ease' }}></div>
                <div className="legend-label">{v.name}</div>
                <div className="legend-value">{v.id === bestVault.id ? '100%' : '0%'}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <h2 style={{ fontSize: '1.25rem', marginTop: '60px', marginBottom: '24px' }}>Minitia Strategies</h2>
      
      <div className="vaults-grid">
        {apys.map((v, index) => {
          const isBest = v.id === bestVault.id
          return (
            <div key={v.id} className={`glass-card vault-card animate-in ${!isBest ? 'disabled' : ''}`} style={{ transition: 'all 0.5s ease', animationDelay: `${index * 0.1}s` }}>
              <div className="vault-header">
                <div className="vault-name">{v.name}</div>
                <div className="vault-vm">{v.vm}</div>
              </div>
              <div className="vault-strategy">
                {v.desc}
              </div>
              <div className="vault-stats">
                <div className="vault-stat">
                  <div className="stat-label">Current APY</div>
                  <div className="stat-value" style={{ color: isBest ? 'var(--accent-green)' : 'var(--text-muted)', transition: 'color 0.5s ease' }}>{v.apy.toFixed(1)}%</div>
                </div>
                <div className="vault-stat">
                  <div className="stat-label">Allocation</div>
                  <div className="stat-value" style={{ color: isBest ? 'var(--text-primary)' : 'var(--text-muted)' }}>{isBest ? '100%' : '0%'}</div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
