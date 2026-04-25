import { useAccount, useReadContract, useWriteContract } from 'wagmi'
import { formatUnits, parseUnits } from 'viem'
import { useState } from 'react'
import { VAULT_ADDRESS, FLINIT_ADDRESS, VAULT_ABI, ERC20_ABI } from '../lib/contracts'

export default function Dashboard() {
  const { address, isConnected } = useAccount()
  const [withdrawAmount, setWithdrawAmount] = useState('')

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
    query: { refetchInterval: 15000 },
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
  
  // Mock earnings: assume they deposited at 1.0 share price
  const earnings = initEquivalent - balanceNum

  const handleWithdraw = async () => {
    if (!withdrawAmount || !address) return
    try {
      await withdraw({
        address: VAULT_ADDRESS,
        abi: VAULT_ABI,
        functionName: 'withdraw',
        args: [parseUnits(withdrawAmount, 18)],
      })
      setWithdrawAmount('')
    } catch (e) {
      console.error(e)
    }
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

      <h2 style={{ fontSize: '1.25rem', marginBottom: '16px', marginTop: '40px' }}>Active Positions</h2>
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
              <td><span className="status-badge active"><span className="status-dot"></span> Active (esINIT Vesting)</span></td>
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
    </div>
  )
}
