import { useState } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseUnits, formatUnits } from 'viem'
import { VAULT_ADDRESS, MOCK_INIT_ADDRESS, VAULT_ABI, ERC20_ABI } from '../lib/contracts'

export default function Deposit() {
  const [amount, setAmount] = useState('')
  const [isFocused, setIsFocused] = useState(false)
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

      // 2. Deposit
      await deposit({
        address: VAULT_ADDRESS,
        abi: VAULT_ABI,
        functionName: 'deposit',
        args: [amountWei],
      })
      
      const currentDeposited = Number(localStorage.getItem(`deposited_${address}`)) || 0
      localStorage.setItem(`deposited_${address}`, (currentDeposited + Number(amount)).toString())

      setAmount('')
    } catch (e) {
      console.error(e)
    }
  }

  // Calculations
  const formattedBalance = initBalance ? Number(formatUnits(initBalance as bigint, 18)).toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 }) : '0.0000'
  const estFlInit = (amount && sharePrice) 
    ? (Number(amount) / Number(formatUnits(sharePrice as bigint, 18))).toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 })
    : '0.0000'

  if (!isConnected) {
    return (
      <div style={{ maxWidth: '480px', margin: '48px auto', textAlign: 'center' }}>
        <div className="glass-card">
          <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Connect Wallet</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Please connect your wallet to deposit INIT and start earning.</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '480px', margin: '48px auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 500, letterSpacing: '-0.02em', marginBottom: '8px' }}>Deposit INIT</h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Auto-compound your esINIT yields seamlessly</p>
      </div>

      <div style={{
        backgroundColor: 'var(--bg-surface)',
        borderRadius: '12px',
        border: '1px solid var(--border)',
        padding: '24px',
        boxShadow: 'var(--bg-surface) === "#FFFFFF" ? "0 1px 3px rgba(0,0,0,0.04)" : "none"'
      }}>
        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block',
            fontSize: '11px',
            fontWeight: 500,
            letterSpacing: '0.06em',
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            marginBottom: '8px'
          }}>
            Amount to Deposit
          </label>
          
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              min="0"
              step="any"
              style={{
                width: '100%',
                height: '48px',
                fontSize: '18px',
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-primary)',
                border: 'none',
                borderBottom: isFocused ? '2px solid var(--accent)' : '2px solid transparent',
                borderRadius: '8px 8px 0 0',
                padding: '0 100px 0 16px',
                outline: 'none',
              }}
            />
            <div style={{ position: 'absolute', right: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button 
                onClick={handleMax}
                style={{ color: 'var(--accent)', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em' }}
              >
                MAX
              </button>
              <div style={{
                backgroundColor: 'var(--bg-elevated)', // Using elevated or subtle, using bg-subtle as requested: actually I need contrast, let's use border color or just bg-subtle if input is bg-subtle? The prompt says input is --bg-subtle, badge is --bg-subtle. Let's use border to distinguish.
                border: '1px solid var(--border)',
                borderRadius: '6px',
                padding: '4px 8px',
                fontSize: '12px',
                color: 'var(--text-secondary)',
                fontWeight: 500
              }}>
                INIT
              </div>
            </div>
          </div>
          
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px', textAlign: 'right' }}>
            Balance: {formattedBalance} INIT
          </div>
        </div>

        <div style={{ height: '1px', backgroundColor: 'var(--border)', margin: '16px 0' }}></div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Current share price</span>
            <span style={{ color: 'var(--text-primary)' }}>
              {sharePrice ? Number(formatUnits(sharePrice as bigint, 18)).toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 }) : '...'} INIT = 1 flINIT
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>You will receive</span>
            <span style={{ color: 'var(--success)' }}>≈ {estFlInit} flINIT</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Auto-signing session</span>
            <span style={{ color: 'var(--text-primary)' }}>1 year</span>
          </div>
        </div>

        <button 
          className="btn-primary" 
          onClick={handleDeposit}
          disabled={!amount || Number(amount) <= 0 || isApprovePending || isDepositPending || isWaiting}
          style={{ width: '100%', height: '48px', borderRadius: '10px' }}
        >
          {isApprovePending ? 'Approving...' : 
           isDepositPending ? 'Depositing...' : 
           isWaiting ? 'Confirming...' : 'Approve & Deposit'}
        </button>
        
        {isSuccess && (
          <div style={{
            marginTop: '16px',
            padding: '12px',
            backgroundColor: 'var(--success-bg)',
            color: 'var(--success)',
            borderRadius: '8px',
            fontSize: '13px',
            textAlign: 'center'
          }}>
            Deposit successful! View your flINIT in the Dashboard.
          </div>
        )}
      </div>
    </div>
  )
}
