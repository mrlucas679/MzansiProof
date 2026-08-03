# Sepolia deployment runbook

This project is ready to deploy the existing `MzansiProof` contract to Ethereum Sepolia. Deployment is intentionally a manual step because it creates an external blockchain transaction and requires a funded wallet.

## Configure locally

Copy the root environment template and fill these values locally. Never commit the resulting `.env` file:

```text
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/<your-api-key>
DEPLOYER_PRIVATE_KEY=0x<private-key-for-a-dedicated-test-wallet>
```

Use a dedicated test wallet with Sepolia ETH. Never use a private key that holds mainnet funds.

## Preflight

From WSL in the repository root:

```bash
source .env
cast chain-id --rpc-url "$SEPOLIA_RPC_URL"
cast balance "$(cast wallet address --private-key "$DEPLOYER_PRIVATE_KEY")" --rpc-url "$SEPOLIA_RPC_URL"
forge test
```

The chain ID must be `11155111`. Confirm the balance is sufficient before broadcasting.

## Deploy

```bash
source .env
forge script script/DeployMzansiProof.s.sol:DeployMzansiProof \
  --rpc-url "$SEPOLIA_RPC_URL" \
  --private-key "$DEPLOYER_PRIVATE_KEY" \
  --broadcast \
  --verify
```

Record the returned contract address and transaction hash. If automatic verification is unavailable, verify the contract separately with the explorer's supported Foundry command; do not put an explorer API key in Git.

## Connect the frontend

Set the deployed address only in the ignored local file `frontend/.env`:

```text
VITE_CONTRACT_ADDRESS=0x<sepolia-contract-address>
```

Current deployment:

```text
VITE_CONTRACT_ADDRESS=0x899242958266e1032D5B7Eac26B88dea82AdD955
```

Explorer: https://sepolia.etherscan.io/address/0x899242958266e1032D5B7Eac26B88dea82AdD955

Run the frontend, connect MetaMask to Sepolia, and manually test with separate wallets:

1. Claimant submits a claim.
2. Owner approves a different verifier wallet.
3. Claimant cannot review the claim.
4. Approved verifier verifies or rejects the claim.
5. A second review attempt fails.

## Evidence to capture

- Contract address and Sepolia explorer link.
- Deployment transaction hash.
- Passing `forge test` output.
- Frontend screenshot showing the Sepolia network and a recorded claim.
- A short demonstration showing the claimant/verifier separation.
