# MzansiProof architecture

## Purpose

MzansiProof records community-reviewed claims of practical skills and experience. A claimant submits a public evidence link and its hash; an approved verifier then records either a verification or rejection decision.

## Components

```text
Claimant wallet ──submit claim──> MzansiProof contract <──review claim── Different approved verifier
                                         │
                                         └──read shared state──> React + ethers interface
```

The first version has no backend, database, token, payment flow, oracle, or IPFS integration. The React interface reads and writes directly through an Ethereum provider. The public registry doubles as the review inbox: eligible verifiers see evidence and review actions on pending claims submitted by other wallets.

Local demo mode uses two deterministic Anvil accounts for frictionless role switching. Both are approved during local deployment, but neither can review its own claims. Public Sepolia mode uses normal browser-wallet signing and the owner-managed verifier list.

## On-chain model

Each `SkillClaim` records:

- A unique claim ID and the claimant's wallet address.
- The claimed skill, short description, evidence URL, and evidence hash.
- A `Pending`, `Verified`, or `Rejected` status.
- The reviewing verifier address and the submission and review timestamps.

The contract keeps a list of claim IDs per claimant so the interface can retrieve a wallet's submissions without scanning the entire chain.

## Roles and rules

| Actor | Permission |
| --- | --- |
| Contract owner | Adds or removes approved verifiers. |
| Claimant | Submits a claim. Cannot review their own claim. |
| Approved verifier | Verifies or rejects a pending claim once. |
| Public reader | Reads claims and their statuses. |

The contract rejects empty skill names, reviews by unapproved addresses, self-review, repeat review, and unknown claim IDs. Events provide an indexable record of submissions, verifier changes, and reviews.

The frontend repeats these restrictions for clarity, but the Solidity contract remains authoritative. Hiding a button is not a security boundary.

## Trust and privacy boundaries

The owner controls the verifier list, so the first version is not fully decentralised. A verified claim means an approved verifier reviewed it; it is not a guarantee that every part of the underlying evidence is permanently available or correct.

Evidence URLs can disappear or be changed outside the blockchain. The stored hash makes the submitted evidence tamper-evident only when a reviewer has a copy of the original evidence to hash and compare. Private personal information, raw certificates, identity documents, and private evidence must never be stored directly on-chain.

## Deployment approach

Development uses Anvil, Foundry's local Ethereum node. The same deployment script can use a Sepolia RPC endpoint and a locally supplied private key when the project is ready for public testnet deployment. No private key or RPC credential belongs in the repository.
