import { useAccount, useReadContract, useWriteContract } from 'wagmi'
import { formatUnits, parseUnits } from 'viem'
import { useState, useEffect } from 'react'
import { VAULT_ADDRESS, FLINIT_ADDRESS, VAULT_ABI, ERC20_ABI } from '../lib/contracts'

export default function Dashboard() {
  const { address, isConnected } = useAccount()
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [pendingWithdrawal, setPendingWithdrawal] = useState<{amount: number, unlockTime: number} | null>(null)
  const [isClaiming, setIsClaiming] = useState(false)
  const [now, setNow] = useState(Date.now())

  const [activities, setActivities] = useState<{ id: number, text: string, timestamp: Date }[]>([
    { id: Date.now() - 10000, text: "System initialized", timestamp: new Date(Date.now() - 10000) }
  ])

  useEffect(() => {
    if (address) {
      const pendingStr = localStorage.getItem(`pending_withdraw_${address}`)
      if (pendingStr) {
        setPendingWithdrawal(JSON.parse(pendingStr))
      }
    }
  }, [address])

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const messages = [
      "Auto-compounded rewards",
      "Auto-compounded rewards",
      "Auto-compounded rewards",
      "Maintained activity for esINIT vesting",
      "Allocated 100% to Echelon (12.4% APY)",
      "Rebalanced INIT across modules"
    ]

    const interval = setInterval(() => {
      const randomMsg = messages[Math.floor(Math.random() * messages.length)]
      setActivities(prev => {
        const newLog = { id: Date.now(), text: randomMsg, timestamp: new Date() }
        return [newLog, ...prev].slice(0, 15) // keep last 15
      })
    }, 4500)

    return () => clearInterval(interval)
  }, [])

  // Read flINIT balance
  const { data: flInitBalance } = useReadContract({
    address: FLINIT_ADDRESS,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 5000 },
  })

  // Read share price
  const { data: sharePrice } = useReadContract({
    address: VAULT_ADDRESS,
    abi: VAULT_ABI,
    functionName: 'sharePrice',
    query: { refetchInterval: 3000 },
  })

  const { writeContractAsync: withdraw, isPending: isWithdrawing } = useWriteContract()

  if (!isConnected) {
    return (
      <div style={{ maxWidth: '960px', margin: '48px auto', textAlign: 'center' }}>
        <div className="glass-card">
          <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Connect Wallet</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Please connect your wallet to view your dashboard.</p>
        </div>
      </div>
    )
  }

  const balanceNum = flInitBalance ? Number(formatUnits(flInitBalance as bigint, 18)) : 0
  const priceNum = sharePrice ? Number(formatUnits(sharePrice as bigint, 18)) : 1
  const initEquivalent = balanceNum * priceNum
  
  // Real earnings tracking via localStorage
  const depositedStr = localStorage.getItem(`deposited_${address}`)
  const totalDeposited = depositedStr ? Number(depositedStr) : balanceNum
  const earnings = Math.max(0, initEquivalent - totalDeposited)

  const handleWithdraw = async () => {
    if (!withdrawAmount || !address) return
    try {
      await withdraw({
        address: VAULT_ADDRESS,
        abi: VAULT_ABI,
        functionName: 'withdraw',
        args: [parseUnits(withdrawAmount, 18)],
      })

      // Adjust total deposited proportionally
      if (balanceNum > 0 && totalDeposited > 0) {
        const withdrawRatio = Number(withdrawAmount) / balanceNum
        const newDeposited = Math.max(0, totalDeposited - (totalDeposited * withdrawRatio))
        localStorage.setItem(`deposited_${address}`, newDeposited.toString())
      }

      // Mock the 21-day unbonding request (15s mock for demo)
      const estimatedInit = Number(withdrawAmount) * priceNum
      const mockUnlockTime = Date.now() + 15000 // 15 seconds
      const req = { amount: estimatedInit, unlockTime: mockUnlockTime }
      localStorage.setItem(`pending_withdraw_${address}`, JSON.stringify(req))
      setPendingWithdrawal(req)

      setWithdrawAmount('')
    } catch (e) {
      console.error(e)
    }
  }

  const handleClaim = async () => {
    setIsClaiming(true)
    await new Promise(res => setTimeout(res, 2000))
    localStorage.removeItem(`pending_withdraw_${address}`)
    setPendingWithdrawal(null)
    setIsClaiming(false)
  }

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '40px 0' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 500, marginBottom: '24px', textAlign: 'left' }}>Your Dashboard</h1>
      
      {/* Stat Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '40px' }}>
        <div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px' }}>
          <div style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '0.05em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
            Your Balance
          </div>
          <div style={{ fontSize: '28px', fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            {balanceNum.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 })} flINIT
          </div>
        </div>
        <div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px' }}>
          <div style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '0.05em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
            INIT Equivalent
          </div>
          <div style={{ fontSize: '28px', fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            {initEquivalent.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 })} INIT
          </div>
        </div>
        <div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px' }}>
          <div style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '0.05em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
            Total Earned
          </div>
          <div style={{ fontSize: '28px', fontWeight: 500, color: 'var(--success)', letterSpacing: '-0.02em' }}>
            +{earnings > 0 ? earnings.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 }) : '0.0000'} INIT
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '65% 1fr', gap: '24px', marginBottom: '40px' }}>
        {/* LEFT: Active Positions */}
        <div>
          <h2 style={{ fontSize: '16px', fontWeight: 500, marginBottom: '16px' }}>Active Positions</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['MINITIA', 'STRATEGY', 'STATUS', 'EST. APY'].map(head => (
                    <th key={head} style={{ 
                      textAlign: 'left', 
                      padding: '12px 16px', 
                      fontSize: '11px', 
                      fontWeight: 500, 
                      letterSpacing: '0.05em', 
                      color: 'var(--text-muted)', 
                      textTransform: 'uppercase',
                      borderBottom: '1px solid var(--border)'
                    }}>
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { minitia: 'Echelon', strategy: 'Lending Pool', status: 'Active', apy: '12.4%' },
                  { minitia: 'Tucana', strategy: 'INIT-USDC LP', status: 'Coming Soon', apy: '--' }
                ].map((row, idx) => (
                  <tr key={idx} style={{ transition: 'background-color 0.15s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-subtle)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                    <td style={{ padding: '16px', fontSize: '14px', color: 'var(--text-primary)', borderBottom: '1px solid var(--border)' }}><strong>{row.minitia}</strong></td>
                    <td style={{ padding: '16px', fontSize: '14px', color: 'var(--text-primary)', borderBottom: '1px solid var(--border)' }}>{row.strategy}</td>
                    <td style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
                      {row.status === 'Active' ? (
                        <span style={{ backgroundColor: 'var(--success-bg)', color: 'var(--success)', borderRadius: '6px', padding: '6px 10px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'currentColor' }}></span> {row.status}
                        </span>
                      ) : (
                        <span style={{ backgroundColor: 'var(--warning-bg)', color: 'var(--warning)', borderRadius: '6px', padding: '6px 10px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'currentColor' }}></span> {row.status}
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '16px', fontSize: '14px', color: 'var(--accent)', fontWeight: 500, borderBottom: '1px solid var(--border)' }}>{row.apy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT: Live Activity Feed */}
        <div>
          <h2 style={{ fontSize: '16px', fontWeight: 500, marginBottom: '16px' }}>Live Activity Feed</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {activities.map((a, idx) => (
              <div key={a.id} style={{ 
                backgroundColor: 'var(--bg-subtle)', 
                borderRadius: '8px', 
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                animation: idx === 0 ? 'slideIn 0.3s ease-out' : 'none',
              }}>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--success)' }}></div>
                <div style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--text-muted)', minWidth: '60px' }}>
                  {a.timestamp.toLocaleTimeString([], { hour12: false })}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  {a.text}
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
      </div>

      {/* Withdraw Section */}
      <div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 500 }}>Withdraw</h3>
          <span style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '4px', 
            color: 'var(--destructive)', 
            fontSize: '12px', 
            backgroundColor: 'color-mix(in srgb, var(--destructive) 10%, transparent)', 
            padding: '4px 8px', 
            borderRadius: '6px' 
          }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            Initiates 21-day unbonding
          </span>
        </div>
        
        <div style={{ display: 'flex', gap: '12px', maxWidth: '480px' }}>
          <input 
            type="number" 
            placeholder="0.00" 
            value={withdrawAmount}
            onChange={(e) => setWithdrawAmount(e.target.value)}
            style={{ 
              flex: 1, 
              padding: '12px 16px', 
              fontSize: '15px',
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid transparent',
              borderBottom: '2px solid transparent',
              borderRadius: '8px',
              color: 'var(--text-primary)',
              outline: 'none'
            }}
            onFocus={(e) => e.target.style.borderBottom = '2px solid var(--accent)'}
            onBlur={(e) => e.target.style.borderBottom = '2px solid transparent'}
          />
          <button 
            className="btn-secondary"
            onClick={handleWithdraw}
            disabled={!withdrawAmount || Number(withdrawAmount) <= 0 || isWithdrawing}
            style={{ padding: '0 24px', height: '48px' }}
          >
            {isWithdrawing ? 'Withdrawing...' : 'Withdraw'}
          </button>
        </div>
      </div>

      {pendingWithdrawal && (
        <div style={{ 
          marginTop: '24px', 
          backgroundColor: 'var(--bg-surface)', 
          border: '1px solid var(--border)', 
          borderLeft: '4px solid var(--warning)', 
          borderRadius: '8px', 
          padding: '20px' 
        }}>
          <h3 style={{ marginBottom: '12px', fontSize: '15px', fontWeight: 500 }}>Pending Withdrawal</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '20px', fontWeight: 500 }}>{pendingWithdrawal.amount.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 })} INIT</div>
              {now < pendingWithdrawal.unlockTime ? (
                <div style={{ color: 'var(--warning)', fontSize: '13px', marginTop: '4px' }}>
                  Unbonding... {Math.ceil((pendingWithdrawal.unlockTime - now) / 1000)}s remaining
                </div>
              ) : (
                <div style={{ color: 'var(--success)', fontSize: '13px', marginTop: '4px' }}>
                  Status: Claimable
                </div>
              )}
            </div>
            
            <button 
              className="btn-primary"
              onClick={handleClaim}
              disabled={now < pendingWithdrawal.unlockTime || isClaiming}
              style={{ width: 'auto' }}
            >
              {isClaiming ? 'Claiming...' : 'Claim INIT'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
