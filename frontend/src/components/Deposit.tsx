import { useState } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt, useBalance } from 'wagmi'
import { parseUnits, formatUnits } from 'viem'
import { VAULT_ADDRESS, MOCK_INIT_ADDRESS, VAULT_ABI, ERC20_ABI } from '../lib/contracts'

export default function Deposit() {
  const [amount, setAmount] = useState('')
  const { address, isConnected } = useAccount()

  // Read INIT balance
  const { data: initBalance } = useReadContract({
    address: MOCK_INIT_ADDRESS,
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

  // Write contracts
  const { writeContractAsync: approve, isPending: isApprovePending } = useWriteContract()
  const { writeContractAsync: deposit, isPending: isDepositPending, data: depositTxHash } = useWriteContract()
  
  const { isLoading: isWaiting, isSuccess } = useWaitForTransactionReceipt({
    hash: depositTxHash,
  })

  const handleMax = () => {
    if (initBalance) {
      setAmount(formatUnits(initBalance as bigint, 18))
    }
  }

  const handleDeposit = async () => {
    if (!amount || !address) return
    try {
      const amountWei = parseUnits(amount, 18)
      
      // 1. Approve
      await approve({
        address: MOCK_INIT_ADDRESS,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [VAULT_ADDRESS, amountWei],
      })

      // In a real app we'd wait for approve tx to mine here, 
      // but for local dev with automine it usually works to proceed

      // 2. Deposit
      await deposit({
        address: VAULT_ADDRESS,
        abi: VAULT_ABI,
        functionName: 'deposit',
        args: [amountWei],
      })
      
      // For demo purposes, track total deposited to calculate accurate earnings
      const currentDeposited = Number(localStorage.getItem(`deposited_${address}`)) || 0
      localStorage.setItem(`deposited_${address}`, (currentDeposited + Number(amount)).toString())

      setAmount('')
    } catch (e) {
      console.error(e)
    }
  }

  // Calculations
  const formattedBalance = initBalance ? Number(formatUnits(initBalance as bigint, 18)).toFixed(4) : '0.0000'
  const estFlInit = (amount && sharePrice) 
    ? (Number(amount) / Number(formatUnits(sharePrice as bigint, 18))).toFixed(4)
    : '0.0000'

  if (!isConnected) {
    return (
      <div className="deposit-page">
        <div className="connect-prompt glass-card">
          <h2>Connect Wallet</h2>
          <p>Please connect your wallet to deposit INIT and start earning.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="deposit-page">
      <h1>Deposit INIT</h1>
      <p className="page-subtitle">Auto-compound your esINIT yields seamlessly.</p>

      <div className="glass-card deposit-card animate-in">
        <div className="input-group">
          <label htmlFor="amount">Amount to Deposit</label>
          <div className="input-wrapper">
            <input
              id="amount"
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0"
              step="any"
            />
            <button className="max-btn" onClick={handleMax}>Max</button>
            <span className="input-suffix">INIT</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '8px', textAlign: 'right' }}>
            Balance: {formattedBalance} INIT
          </div>
        </div>

        <div className="deposit-info">
          <div className="deposit-info-row">
            <span className="info-label">Current Share Price</span>
            <span className="info-value">
              {sharePrice ? Number(formatUnits(sharePrice as bigint, 18)).toFixed(4) : '...'} INIT = 1 flINIT
            </span>
          </div>
          <div className="deposit-info-row">
            <span className="info-label">You will receive</span>
            <span className="info-value" style={{ color: 'var(--accent-green)' }}>≈ {estFlInit} flINIT</span>
          </div>
          <div className="deposit-info-row">
            <span className="info-label">Auto-signing session</span>
            <span className="info-value">1 year</span>
          </div>
        </div>

        <div className="deposit-actions">
          <button 
            className="btn btn-primary" 
            onClick={handleDeposit}
            disabled={!amount || Number(amount) <= 0 || isApprovePending || isDepositPending || isWaiting}
            id="deposit-submit-btn"
          >
            {isApprovePending ? 'Approving...' : 
             isDepositPending ? 'Depositing...' : 
             isWaiting ? 'Confirming...' : 'Approve & Deposit'}
          </button>
        </div>
        
        {isSuccess && (
          <div className="tx-status success animate-in">
            Deposit successful! View your flINIT in the Dashboard.
          </div>
        )}
      </div>
    </div>
  )
}
