# MzansiProof

MzansiProof is a blockchain registry for community-verified skills and practical experience. A self-taught developer, tradesperson, volunteer, student, or informal worker can submit evidence of a skill. An approved verifier can review the claim, and anyone can inspect the resulting attestation on-chain.

## Why this problem matters

Practical skills are often scattered across portfolios, GitHub repositories, videos, and certificates. MzansiProof gives a reviewer a durable record of what was claimed, who submitted it, what evidence fingerprint was recorded, and who made the review decision.

Blockchain is appropriate for the record of the decision because the claimant, verifier, evidence hash, status, and timestamps can be checked without trusting a private database. It does not prove that evidence is truthful, and it does not replace human judgement.

## MVP actions

- Connect an injected Ethereum wallet for Sepolia, or use the local demo accounts on Anvil.
- Submit a skill claim with a description, public evidence URL, and evidence hash.
- Approve or remove a verifier (contract owner only).
- Verify or reject a pending claim (approved verifier only; claimants cannot review their own claims).
- View all claims and their statuses.

## On-chain data and privacy

Each claim stores its ID, claimant wallet, skill, description, evidence URL, evidence hash, status, verifier wallet, submission timestamp, and review timestamp. The contract emits events for submissions, reviews, and verifier updates.

Never store identity documents, home addresses, private certificates, confidential client information, or raw private evidence on a public blockchain. URLs can disappear, so the hash is a tamper-evident fingerprint—not a guarantee that the evidence remains available or is accurate.

The contract owner controls the verifier list. This is a deliberate centralisation limitation in the beginner MVP.

## Technology

- Solidity 0.8.24 and Foundry
- React, Vite, TypeScript, ethers.js v6, and MetaMask
- Anvil for local development
- Ethereum Sepolia for the public test deployment

## Run locally

### One-command Docker demonstration

```bash
docker compose up
```

Open `http://localhost:5173`. Docker starts Anvil, deploys the contract, seeds the two local demo accounts as approved verifiers, and starts the frontend.

Use the **Owner** and **Claimant** buttons in the top bar. Either account can submit a claim. The other account can inspect its evidence and approve or reject it directly in the public registry. Review controls never appear on a wallet's own claim.

See the [demonstration guide](docs/demo-script.md) for the complete assessment walkthrough.

### Contract

Install Foundry in WSL on Windows, then run:

```bash
forge test -vvv
anvil --host 127.0.0.1 --port 8545
forge script script/DeployMzansiProof.s.sol:DeployMzansiProof \
  --rpc-url http://127.0.0.1:8545 \
  --private-key <ANVIL_ACCOUNT_PRIVATE_KEY> \
  --broadcast
```

Never use a real funded private key in local commands or commit one to GitHub.

### Frontend

```bash
cd frontend
npm install
Copy-Item .env.example .env
```

Set the deployed address in `frontend/.env`:

```text
VITE_CONTRACT_ADDRESS=0xYourDeployedContractAddress
```

Then run:

```bash
npm run dev
```

Connect an injected browser wallet to Anvil (chain ID `31337`) or Sepolia, depending on the address configured. The local demo account switcher is enabled only through local environment configuration and must not be enabled for public deployments.

## Sepolia deployment

The current public test deployment is on Ethereum Sepolia (chain ID `11155111`):

- Contract: `0x899242958266e1032D5B7Eac26B88dea82AdD955`
- Explorer: [View MzansiProof on Sepolia Etherscan](https://sepolia.etherscan.io/address/0x899242958266e1032D5B7Eac26B88dea82AdD955)
- Deployment transaction: [View deployment transaction](https://sepolia.etherscan.io/tx/0x4dc758d60fd3c667c99d9ee971fe978322de9a54aae9944f7a844248d1290597)

The Solidity contract, 13 Foundry tests, deployment script, and wallet-connected responsive frontend are implemented. The local frontend `.env` should point to this address when MetaMask is connected to Sepolia.

## Documentation

- [Contract architecture](docs/architecture.md)
- [Learning log](docs/learning-log.md)
- [Local demonstration guide](docs/demo-script.md)
- [Sepolia deployment record](docs/sepolia-deployment.md)
- [Design system](DESIGN.md)

## Known limitations

- The contract owner controls the approved verifier list, so verifier governance is centralised.
- A verified claim records a verifier's decision; it does not prove that the evidence is objectively true.
- Evidence URLs may disappear or change. The stored hash only provides a fingerprint for comparison.
- Wallet addresses are public identifiers and should not be treated as verified real-world identities.
- Local Anvil data is temporary and visible only to users connected to that local node. Sepolia provides the shared public demonstration.
- Public Ethereum transactions require gas. The local demo uses valueless Anvil test ETH.

## What I learned

The project made the trust boundary concrete: wallets identify actors, the contract enforces who may review, and the evidence hash makes a submitted fingerprint tamper-evident. It also showed why blockchain does not solve disappearing URLs, inaccurate evidence, privacy, verifier centralisation, or production gas costs. I kept the MVP small so every rule could be tested and explained.
