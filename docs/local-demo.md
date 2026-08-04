# Local demonstration

The local demonstration runs the MzansiProof frontend beside an Anvil blockchain. It does not use Sepolia, real funds, or production credentials.

## Start the environment

```bash
docker compose up
```

Open http://localhost:5173. Anvil's JSON-RPC endpoint is http://localhost:8545 and its chain ID is `31337`.

When `VITE_DEMO_MODE=true` is configured locally, the top bar shows **Owner** and **Claimant** buttons. The local deployment automatically approves both deterministic test accounts as verifiers. Either account can submit a claim, and the other account can inspect its evidence and approve or reject it directly in the public registry. A wallet never receives review buttons for its own claims.

The account switcher signs through local Anvil test keys only. It is intentionally unavailable for Sepolia deployments.

## Test accounts

Anvil creates deterministic accounts with test ETH. Import these keys into a browser wallet only on the local Anvil network:

| Role | Address | Private key |
| --- | --- | --- |
| Owner / deployer | `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` | `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80` |
| Claimant | `0x70997970C51812dc3A010C7d01b50e0d17dc79C8` | `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d` |

Switch accounts in the wallet extension to demonstrate that a claimant submits a claim and an approved verifier reviews it. These keys are public Anvil test keys and must never be used on Sepolia or mainnet.

## Stop and reset

```bash
docker compose down
```

Anvil state is intentionally ephemeral, so restarting creates a clean demonstration chain.
