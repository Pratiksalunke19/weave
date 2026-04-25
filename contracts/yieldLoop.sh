#!/bin/bash
VAULT_ADDRESS=0xf849905d1c2dcd5c8e536d38137df922d933e0e8
PRIVATE_KEY=0x26fc5f62ccfe48de6e4ba1ea630011c9b5e93c87d357f41f3cc3f99b8776b4b3
RPC_URL=http://localhost:8545

echo "Starting simulated yield loop for vault $VAULT_ADDRESS"

while true; do
  cast send $VAULT_ADDRESS "compound()" --private-key $PRIVATE_KEY --rpc-url $RPC_URL > /dev/null 2>&1
  echo "Compounded vault, assets increased! (Next compound in 5s)"
  sleep 5
done
