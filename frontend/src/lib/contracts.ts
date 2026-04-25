import { type Address } from 'viem'

// ─── Contract Addresses ────────────────────────────────────────
export const VAULT_ADDRESS = import.meta.env.VITE_VAULT_ADDRESS as Address
export const MOCK_INIT_ADDRESS = import.meta.env.VITE_MOCK_INIT_ADDRESS as Address
export const FLINIT_ADDRESS = import.meta.env.VITE_FLINIT_ADDRESS as Address

// ─── ERC-20 ABI (shared by MockINIT & FlINIT) ─────────────────
export const ERC20_ABI = [
  { type: 'function', name: 'name', inputs: [], outputs: [{ type: 'string' }], stateMutability: 'view' },
  { type: 'function', name: 'symbol', inputs: [], outputs: [{ type: 'string' }], stateMutability: 'view' },
  { type: 'function', name: 'decimals', inputs: [], outputs: [{ type: 'uint8' }], stateMutability: 'view' },
  { type: 'function', name: 'totalSupply', inputs: [], outputs: [{ type: 'uint256' }], stateMutability: 'view' },
  { type: 'function', name: 'balanceOf', inputs: [{ name: 'account', type: 'address' }], outputs: [{ type: 'uint256' }], stateMutability: 'view' },
  { type: 'function', name: 'allowance', inputs: [{ name: 'owner', type: 'address' }, { name: 'spender', type: 'address' }], outputs: [{ type: 'uint256' }], stateMutability: 'view' },
  { type: 'function', name: 'approve', inputs: [{ name: 'spender', type: 'address' }, { name: 'value', type: 'uint256' }], outputs: [{ type: 'bool' }], stateMutability: 'nonpayable' },
  { type: 'function', name: 'transfer', inputs: [{ name: 'to', type: 'address' }, { name: 'value', type: 'uint256' }], outputs: [{ type: 'bool' }], stateMutability: 'nonpayable' },
  { type: 'function', name: 'transferFrom', inputs: [{ name: 'from', type: 'address' }, { name: 'to', type: 'address' }, { name: 'value', type: 'uint256' }], outputs: [{ type: 'bool' }], stateMutability: 'nonpayable' },
  { type: 'function', name: 'mint', inputs: [{ name: 'to', type: 'address' }, { name: 'amount', type: 'uint256' }], outputs: [], stateMutability: 'nonpayable' },
] as const

// ─── WeaveVault ABI ────────────────────────────────────────────
export const VAULT_ABI = [
  { type: 'function', name: 'INIT', inputs: [], outputs: [{ type: 'address' }], stateMutability: 'view' },
  { type: 'function', name: 'flINIT', inputs: [], outputs: [{ type: 'address' }], stateMutability: 'view' },
  { type: 'function', name: 'keeper', inputs: [], outputs: [{ type: 'address' }], stateMutability: 'view' },
  { type: 'function', name: 'shares', inputs: [{ type: 'address' }], outputs: [{ type: 'uint256' }], stateMutability: 'view' },
  { type: 'function', name: 'totalShares', inputs: [], outputs: [{ type: 'uint256' }], stateMutability: 'view' },
  { type: 'function', name: 'totalAssets', inputs: [], outputs: [{ type: 'uint256' }], stateMutability: 'view' },
  { type: 'function', name: 'sharePrice', inputs: [], outputs: [{ type: 'uint256' }], stateMutability: 'view' },
  { type: 'function', name: 'deposit', inputs: [{ name: 'initAmount', type: 'uint256' }], outputs: [{ type: 'uint256' }], stateMutability: 'nonpayable' },
  { type: 'function', name: 'withdraw', inputs: [{ name: '_shares', type: 'uint256' }], outputs: [], stateMutability: 'nonpayable' },
  { type: 'function', name: 'claimWithdrawal', inputs: [], outputs: [], stateMutability: 'nonpayable' },
  { type: 'function', name: 'compound', inputs: [], outputs: [], stateMutability: 'nonpayable' },
  { type: 'event', name: 'Deposit', inputs: [{ name: 'user', type: 'address', indexed: true }, { name: 'initAmount', type: 'uint256', indexed: false }, { name: 'shares', type: 'uint256', indexed: false }], anonymous: false },
  { type: 'event', name: 'Withdraw', inputs: [{ name: 'user', type: 'address', indexed: true }, { name: 'shares', type: 'uint256', indexed: false }], anonymous: false },
  { type: 'event', name: 'Compound', inputs: [{ name: 'timestamp', type: 'uint256', indexed: false }, { name: 'totalRewardsClaimed', type: 'uint256', indexed: false }, { name: 'esInitConverted', type: 'uint256', indexed: false }, { name: 'newSharePrice', type: 'uint256', indexed: false }, { name: 'gasSpent', type: 'uint256', indexed: false }], anonymous: false },
] as const
