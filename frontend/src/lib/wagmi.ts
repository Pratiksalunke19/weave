import { http, createConfig } from 'wagmi'
import { defineChain } from 'viem'

const JSON_RPC_URL = import.meta.env.VITE_JSON_RPC_URL || 'http://localhost:8545'

// Define the local weave-1 EVM chain
export const weaveChain = defineChain({
  id: 1610154616031844, // EVM chain ID from deployment
  name: 'Weave Local',
  nativeCurrency: {
    name: 'GAS',
    symbol: 'GAS',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: [JSON_RPC_URL],
    },
  },
  testnet: true,
})

export const config = createConfig({
  chains: [weaveChain],
  transports: {
    [weaveChain.id]: http(JSON_RPC_URL),
  },
})
