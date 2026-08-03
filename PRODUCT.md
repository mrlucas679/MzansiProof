# MzansiProof Product Brief

<!-- impeccable:product-schema 1 -->

## Platform

Web application connected to an Ethereum-compatible wallet and the MzansiProof smart contract.

## Users

- Claimants: self-taught developers, tradespeople, volunteers, students, and informal workers who need a durable way to show practical experience.
- Verifiers: approved people or organisations that review submitted evidence and record a decision.
- Public reviewers: employers, communities, and assessors who need to confirm that an attestation exists on-chain.
- Assessment audience: Africa's Blockchain Club reviewers evaluating the developer's understanding of Solidity, wallets, transactions, contract state, and trust limitations.

## Product Purpose

MzansiProof turns a practical skill claim and its evidence fingerprint into a traceable on-chain record. It makes the claimant, evidence hash, verifier decision, and timestamps visible without pretending that blockchain can judge whether evidence is truthful by itself.

## Positioning

MzansiProof is an evidence registry, not a certificate generator, social network, token, or automated verification service. Its distinctive mechanism is a human review recorded against a tamper-evident evidence hash and wallet identities.

## Operating Context

- Claimants connect MetaMask, provide a skill, description, public evidence URL, and evidence hash, then submit a transaction.
- Approved verifiers inspect evidence outside the chain and record a verified or rejected decision on-chain.
- Anyone can inspect the claim history and its current status.
- Development uses Anvil; public deployment targets Ethereum Sepolia.

## Capabilities and Constraints

- Connect a wallet.
- Submit a skill claim.
- Allow the contract owner to approve or remove verifiers.
- Allow approved verifiers to verify or reject a pending claim.
- View all claims and their status.
- A claimant cannot review their own claim, and a claim cannot be reviewed twice.
- The owner-controlled verifier list is a deliberate centralisation limitation.
- Evidence URLs can disappear and the contract cannot prove that linked evidence is accurate.
- Personal or confidential information must never be stored directly on a public blockchain.

## Brand Commitments

The product name is MzansiProof. The interface should feel unmistakably South African, credible, inclusive, and practical without relying on stereotypes, flag decoration, or generic Web3 neon imagery.

The voice is direct, transparent, and evidence-first. It should explain transaction state and trust limitations in plain language.

These visual and voice commitments are delegated design assumptions approved by the user for this redesign.

## Evidence on Hand

- A functional Solidity contract and local deployment script.
- Thirteen passing Foundry tests covering the contract's core rules.
- Architecture documentation describing the trust model.
- A functional React interface that is being visually redesigned.
- No photography, testimonials, partner logos, or established brand assets are currently available.

## Product Principles

- Evidence before claims.
- Human accountability stays visible.
- Blockchain records decisions; it does not manufacture trust.
- Privacy warnings are part of the product, not fine print.
- Every transaction should have an understandable pending, success, or failure state.
- Assessment clarity matters: the first screen should reveal the mechanism quickly.

## Accessibility and Inclusion

- Maintain readable contrast and visible keyboard focus.
- Keep every action keyboard reachable.
- Use plain language for wallet and transaction concepts.
- Preserve the complete workflow on narrow mobile screens.
- Never rely on colour alone to communicate claim status.
