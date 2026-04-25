import { useWriteContract } from 'wagmi'
import { useState, useEffect } from 'react'
import { VAULT_ADDRESS, VAULT_ABI } from '../lib/contracts'

export default function Vaults() {
  const { writeContractAsync: compound, isPending } = useWriteContract()

  const [apys, setApys] = useState([
    { id: 'echelon', name: 'Echelon', vm: 'MoveVM', desc: 'Supplying INIT to the primary lending pool.', apy: 12.4, color: 'var(--accent)', tvl: '$1.2M' },
    { id: 'tucana', name: 'Tucana', vm: 'EVM', desc: 'Providing INIT-USDC liquidity.', apy: 8.5, color: 'var(--border)', tvl: '$840K' },
    { id: 'minidex', name: 'MiniDex', vm: 'WasmVM', desc: 'Providing INIT-ETH liquidity.', apy: 10.2, color: 'var(--border)', tvl: '$450K' },
  ])
  const [wowMode, setWowMode] = useState(false)
  const [logs, setLogs] = useState<{ id: number, text: string, time: Date }[]>([])

  useEffect(() => {
    if (wowMode) return;
    const interval = setInterval(() => {
      setApys(prev => {
        const newApys = [...prev]
        const targetIndex = Math.floor(Math.random() * newApys.length)
        newApys.forEach((v, i) => {
          if (i === targetIndex) {
            v.apy = Number((Math.random() * 8 + 14).toFixed(1))
          } else {
            v.apy = Number((Math.random() * 6 + 6).toFixed(1))
          }
        })
        return newApys
      })
    }, 6000)
    return () => clearInterval(interval)
  }, [wowMode])

  const triggerWowMoment = () => {
    setWowMode(true)
    setApys([
      { id: 'echelon', name: 'Echelon', vm: 'MoveVM', desc: 'Supplying INIT to the primary lending pool.', apy: 6.2, color: 'var(--border)', tvl: '$1.2M' },
      { id: 'tucana', name: 'Tucana', vm: 'EVM', desc: 'Providing INIT-USDC liquidity.', apy: 18.5, color: 'var(--accent)', tvl: '$840K' },
      { id: 'minidex', name: 'MiniDex', vm: 'WasmVM', desc: 'Providing INIT-ETH liquidity.', apy: 7.1, color: 'var(--border)', tvl: '$450K' },
    ])
    setLogs([
      { id: Date.now(), text: "Rebalanced 100% allocation to Tucana", time: new Date() },
      { id: Date.now()-1, text: "APY changed: Tucana now 18.5%", time: new Date(Date.now()-1000) },
      { id: Date.now()-2, text: "System scanning ecosystem yields...", time: new Date(Date.now()-2000) },
    ])
  }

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
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '40px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 500, letterSpacing: '-0.01em', marginBottom: '8px' }}>Vault Allocation</h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>How weave deploys your INIT across the ecosystem.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={triggerWowMoment}
            style={{
              backgroundColor: 'var(--accent)',
              color: '#ffffff',
              padding: '10px 16px',
              borderRadius: '8px',
              fontWeight: 500,
              fontSize: '13px'
            }}
          >
            Simulate Market Shift
          </button>
          <button 
            className="btn-secondary"
            onClick={handleManualCompound}
            disabled={isPending}
          >
            {isPending ? 'Compounding...' : 'Manual Compound'}
          </button>
        </div>
      </div>

      <div style={{ 
        backgroundColor: 'var(--bg-surface)', 
        borderRadius: '12px', 
        border: '1px solid var(--border)', 
        padding: '32px',
        marginBottom: '40px',
        display: 'grid',
        gridTemplateColumns: wowMode ? '1fr 1fr' : '1fr',
        gap: '24px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '48px' }}>
          <div style={{ position: 'relative', width: '200px', height: '200px' }}>
            <svg viewBox="0 0 36 36" width="100%" height="100%" style={{ transform: 'rotate(-90deg)' }}>
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="var(--border)"
                strokeWidth="4"
              />
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="4"
                strokeDasharray="100, 100"
                style={{ transition: 'stroke 0.5s ease' }}
              />
            </svg>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
              <div style={{ fontSize: '32px', fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>100%</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '4px' }}>{bestVault.name}</div>
            </div>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {apys.map(v => {
              const isBest = v.id === bestVault.id;
              return (
                <div key={v.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px', transition: 'all 0.2s', opacity: isBest ? 1 : 0.6 }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: isBest ? 'var(--accent)' : 'var(--border)', transition: 'background-color 0.5s' }}></div>
                  <div style={{ color: 'var(--text-primary)', fontWeight: 500, width: '80px' }}>{v.name}</div>
                  <div style={{ color: 'var(--text-secondary)' }}>{isBest ? '100%' : '0%'}</div>
                </div>
              );
            })}
          </div>
        </div>

        {wowMode && (
          <div style={{ padding: '0 24px', display: 'flex', flexDirection: 'column', borderLeft: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 500, marginBottom: '16px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>System Execution Log</h3>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {logs.map((log, idx) => (
                <div key={log.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', animation: idx === 0 ? 'slideIn 0.3s ease-out' : 'none' }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--accent)', marginTop: '6px' }}></div>
                  <div>
                    <div style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{log.text}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'monospace', marginTop: '2px' }}>{log.time.toLocaleTimeString([], { hour12: false })}</div>
                  </div>
                </div>
              ))}
            </div>
            <style>{`
              @keyframes slideIn {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
              }
            `}</style>
          </div>
        )}
      </div>

      <h2 style={{ fontSize: '20px', fontWeight: 500, marginBottom: '20px' }}>Minitia Strategies</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
        {apys.map((v, index) => {
          const isBest = v.id === bestVault.id
          return (
            <div key={v.id} style={{ 
              backgroundColor: 'var(--bg-surface)', 
              border: '1px solid var(--border)', 
              borderRadius: '12px', 
              padding: '20px',
              transition: 'all 0.5s ease',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div style={{ fontSize: '18px', fontWeight: 500, color: 'var(--text-primary)' }}>{v.name}</div>
                <div style={{ 
                  backgroundColor: 'var(--bg-subtle)', 
                  padding: '4px 8px', 
                  borderRadius: '12px', 
                  fontSize: '11px', 
                  fontWeight: 500, 
                  color: 'var(--text-secondary)' 
                }}>{v.vm}</div>
              </div>
              
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px', minHeight: '40px' }}>
                {v.desc}
              </p>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Est. APY</div>
                  <div style={{ fontSize: '20px', fontWeight: 500, color: 'var(--success)' }}>{v.apy.toFixed(1)}%</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>TVL</div>
                  <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{v.tvl}</div>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  <span>Allocation</span>
                  <span style={{ fontWeight: 500, color: isBest ? 'var(--text-primary)' : 'var(--text-muted)' }}>{isBest ? '100%' : '0%'}</span>
                </div>
                <div style={{ height: '4px', backgroundColor: 'var(--bg-subtle)', borderRadius: '6px', overflow: 'hidden' }}>
                  <div style={{ 
                    width: isBest ? '100%' : '0%', 
                    height: '100%', 
                    backgroundColor: 'var(--accent)', 
                    transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)' 
                  }}></div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: isBest ? 'var(--success)' : 'var(--text-muted)' }}>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'currentColor' }}></div>
                {isBest ? 'Active Strategy' : 'Standby'}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
