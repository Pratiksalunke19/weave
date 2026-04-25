import { NavLink } from 'react-router-dom'
import { useAccount, useConnect, useDisconnect, useReadContract } from 'wagmi'
import { formatUnits } from 'viem'
import { injected } from 'wagmi/connectors'
import { useEffect, useState } from 'react'
import { FLINIT_ADDRESS, ERC20_ABI } from '../lib/contracts'

export default function Header() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const { disconnect } = useDisconnect()
  const [theme, setTheme] = useState(localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  const { data: flInitBalance } = useReadContract({
    address: FLINIT_ADDRESS,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 10000 },
  })

  const shortenAddress = (addr: string) => `${addr.slice(0, 6)}…${addr.slice(-4)}`

  return (
    <header style={{
      height: '56px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      backgroundColor: 'color-mix(in srgb, var(--bg-surface) 85%, transparent)',
      borderBottom: '1px solid var(--border)'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 24px',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* LEFT: Logo */}
        <NavLink to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
          <svg width="24" height="24" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
            <polygon points="20,2 38,12 38,28 20,38 2,28 2,12" />
            <polygon points="20,10 28,15 28,25 20,30 12,25 12,15" />
            <line x1="20" y1="2" x2="20" y2="10" />
            <line x1="38" y1="12" x2="28" y2="15" />
            <line x1="38" y1="28" x2="28" y2="25" />
            <line x1="20" y1="38" x2="20" y2="30" />
            <line x1="2" y1="28" x2="12" y2="25" />
            <line x1="2" y1="12" x2="12" y2="15" />
          </svg>
          <span style={{ fontWeight: 300, letterSpacing: '0.05em', fontSize: '18px', paddingTop: '2px' }}>weave</span>
        </NavLink>

        {/* CENTER: Links */}
        <nav style={{ display: 'flex', gap: '24px' }}>
          {[
            { path: '/', label: 'Home' },
            { path: '/deposit', label: 'Deposit' },
            { path: '/dashboard', label: 'Dashboard' },
            { path: '/vaults', label: 'Vaults' }
          ].map((link) => (
            <NavLink 
              key={link.path} 
              to={link.path}
              style={({ isActive }) => ({
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                fontWeight: 500,
                fontSize: '14px',
                borderBottom: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                padding: '18px 0',
                transition: 'color 0.15s ease'
              })}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* RIGHT: Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {isConnected && flInitBalance !== undefined && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '6px 14px',
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--text-primary)'
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--success)' }}></span>
              {Number(formatUnits(flInitBalance as bigint, 18)).toFixed(4)} flINIT
            </div>
          )}

          {isConnected ? (
            <button 
              onClick={() => disconnect()}
              style={{
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '6px 14px',
                fontFamily: 'monospace',
                fontSize: '13px',
                color: 'var(--text-primary)'
              }}
            >
              {shortenAddress(address!)}
            </button>
          ) : (
            <button
              style={{
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '6px 14px',
                fontSize: '13px',
                fontWeight: 500,
                color: 'var(--text-primary)'
              }}
              onClick={() => connect({ connector: injected() })}
            >
              Connect Wallet
            </button>
          )}

          <button 
            onClick={toggleTheme}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-primary)',
              border: 'none',
            }}
            aria-label="Toggle Theme"
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </div>
    </header>
  )
}
