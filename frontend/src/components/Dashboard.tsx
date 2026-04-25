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

  // Read total earnings (mock logic for demo: assume deposited at 1.0)
  // In reality, this requires tracking user's average deposit price
  
  const { writeContractAsync: withdraw, isPending: isWithdrawing } = useWriteContract()

  if (!isConnected) {
    return (
      <div className="dashboard-page">
        <div className="connect-prompt glass-card">
          <h2>Connect Wallet</h2>
          <p>Please connect your wallet to view your dashboard.</p>
        </div>
      </div>
    )
  }

  const balanceNum = flInitBalance ? Number(formatUnits(flInitBalance as bigint, 18)) : 0
  const priceNum = sharePrice ? Number(formatUnits(sharePrice as bigint, 18)) : 1
  const initEquivalent = balanceNum * priceNum
  
  // Real earnings tracking via localStorage
  const depositedStr = localStorage.getItem(`deposited_${address}`)
  const totalDeposited = depositedStr ? Number(depositedStr) : balanceNum // fallback to balanceNum if no local storage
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
    // simulate a short transaction delay
    await new Promise(res => setTimeout(res, 2000))
    localStorage.removeItem(`pending_withdraw_${address}`)
    setPendingWithdrawal(null)
    setIsClaiming(false)
  }

  return (
    <div className="dashboard-page">
      <h1>Your Dashboard</h1>
      
      <div className="dashboard-grid">
        <div className="glass-card dash-metric">
          <div className="label">Your Balance</div>
          <div className="value">{balanceNum.toFixed(4)} flINIT</div>
        </div>
        <div className="glass-card dash-metric">
          <div className="label">INIT Equivalent</div>
          <div className="value">{initEquivalent.toFixed(4)} INIT</div>
        </div>
        <div className="glass-card dash-metric">
          <div className="label">Total Earned</div>
          <div className="value green">+{earnings > 0 ? earnings.toFixed(4) : '0.0000'} INIT</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginTop: '40px' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Active Positions</h2>
          <div className="glass-card-static" style={{ padding: '0', overflow: 'hidden' }}>
            <table className="position-table">
              <thead>
                <tr>
                  <th>Minitia</th>
                  <th>Strategy</th>
                  <th>Status</th>
                  <th>Est. APY</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Echelon</strong></td>
                  <td>Lending Pool</td>
                  <td><span className="status-badge active"><span className="status-dot"></span> Active</span></td>
                  <td>12.4%</td>
                </tr>
                <tr>
                  <td><strong>Tucana</strong></td>
                  <td>INIT-USDC LP</td>
                  <td><span className="status-badge coming-soon"><span className="status-dot"></span> Coming Soon</span></td>
                  <td>--</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Live Activity Feed</h2>
          <div className="glass-card-static" style={{ padding: '16px' }}>
            <div className="activity-feed">
              {activities.map(a => (
                <div key={a.id} className="activity-item">
                  <div className="dot"></div>
                  <div className="time">{a.timestamp.toLocaleTimeString([], { hour12: false })}</div>
                  <div className="msg">{a.text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card" style={{ marginTop: '40px' }}>
        <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Withdraw (Initiates 21-day unbonding)</h3>
        <div style={{ display: 'flex', gap: '12px', maxWidth: '400px' }}>
          <div className="input-wrapper" style={{ flex: 1 }}>
            <input 
              type="number" 
              placeholder="0.00" 
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              style={{ padding: '10px 16px', fontSize: '1rem' }}
            />
          </div>
          <button 
            className="btn btn-secondary"
            onClick={handleWithdraw}
            disabled={!withdrawAmount || Number(withdrawAmount) <= 0 || isWithdrawing}
          >
            {isWithdrawing ? 'Withdrawing...' : 'Withdraw'}
          </button>
        </div>
      </div>

      {pendingWithdrawal && (
        <div className="glass-card animate-in" style={{ marginTop: '24px', borderLeft: '4px solid var(--accent-amber)' }}>
          <h3 style={{ marginBottom: '12px', fontSize: '1.1rem' }}>Pending Withdrawal</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{pendingWithdrawal.amount.toFixed(4)} INIT</div>
              {now < pendingWithdrawal.unlockTime ? (
                <div style={{ color: 'var(--accent-amber)', fontSize: '0.85rem', marginTop: '4px' }}>
                  Unbonding... {Math.ceil((pendingWithdrawal.unlockTime - now) / 1000)}s remaining
                </div>
              ) : (
                <div style={{ color: 'var(--accent-green)', fontSize: '0.85rem', marginTop: '4px' }}>
                  Status: Claimable
                </div>
              )}
            </div>
            
            <button 
              className="btn btn-primary"
              onClick={handleClaim}
              disabled={now < pendingWithdrawal.unlockTime || isClaiming}
            >
              {isClaiming ? 'Claiming...' : 'Claim INIT'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
