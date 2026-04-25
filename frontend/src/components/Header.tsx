import { NavLink } from 'react-router-dom'
import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { useReadContract } from 'wagmi'
import { formatUnits } from 'viem'
import { injected } from 'wagmi/connectors'
import { FLINIT_ADDRESS, ERC20_ABI } from '../lib/contracts'

export default function Header() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const { disconnect } = useDisconnect()

  const { data: flInitBalance } = useReadContract({
    address: FLINIT_ADDRESS,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 10000 },
  })

  const shortenAddress = (addr: string) =>
    `${addr.slice(0, 6)}…${addr.slice(-4)}`

  return (
    <header className="header">
      <div className="header-inner">
        <NavLink to="/" className="logo">
          <div className="logo-icon">🌀</div>
          <span>weave</span>
        </NavLink>

        <nav>
          <ul className="nav-links">
            <li><NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''} end>Home</NavLink></li>
            <li><NavLink to="/deposit" className={({ isActive }) => isActive ? 'active' : ''}>Deposit</NavLink></li>
            <li><NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>Dashboard</NavLink></li>
            <li><NavLink to="/vaults" className={({ isActive }) => isActive ? 'active' : ''}>Vaults</NavLink></li>
          </ul>
        </nav>

        <div className="header-actions">
          {isConnected && flInitBalance !== undefined && (
            <div className="flinit-badge">
              <span className="dot"></span>
              {Number(formatUnits(flInitBalance as bigint, 18)).toFixed(2)} flINIT
            </div>
          )}

          {isConnected ? (
            <button className="btn btn-secondary btn-small" onClick={() => disconnect()}>
              {shortenAddress(address!)}
            </button>
          ) : (
            <button
              className="btn btn-primary btn-small"
              onClick={() => connect({ connector: injected() })}
            >
              Connect Wallet
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
