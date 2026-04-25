#Start the Minitia

```minitiad start --json-rpc.enable=true --json-rpc.address="0.0.0.0:8545"```

#Deploy 
```
npx hardhat run scripts/deploy-vault.js --network weave
```

# Query balances
```minitiad query bank balances init1gd6kh4tezuzypl89xs70pw45mqqhfc4zt0umkk```


```minitiad keys list --keyring-backend test```

# TEMP
Address:     0x10667FC109d08D6BBaC3ddad5C3Cce79D5dc37De
Private key: 0x913140ba8438cc2ff2718bbe622b63f0cc9166ca9abe4f049962cf08b98745fa

# Wallet INIT addresses
 minitiad keys parse 5c157083e40
688aa91d92ffcf6b2f94c3641c8c2
formats: (first is standard account | rest are validators and consensus nodes)
- init1ts2hpqlyq6y24ywe9l70dvhefsmyrjxzwxf4ne
- initpub1ts2hpqlyq6y24ywe9l70dvhefsmyrjxzjsjf0l
- initvaloper1ts2hpqlyq6y24ywe9l70dvhefsmyrjxz6rsvaf
- initvaloperpub1ts2hpqlyq6y24ywe9l70dvhefsmyrjxzkua8e2
- initvalcons1ts2hpqlyq6y24ywe9l70dvhefsmyrjxzwsrs3g
- initvalconspub1ts2hpqlyq6y24ywe9l70dvhefsmyrjxz8cx0nm