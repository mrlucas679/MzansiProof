# MzansiProof

MzansiProof is a blockchain registry for community-verified skills and practical experience. It helps self-taught developers, tradespeople, volunteers, students, and informal workers present tamper-evident evidence of what they can do.

## The problem

Practical skills are often difficult to demonstrate when a person has no formal qualification or when their evidence is scattered across portfolios, GitHub repositories, videos, and certificates. A reviewer needs a simple way to record that they assessed a claim, while anyone else should be able to confirm that the attestation has not been silently changed.

## Proposed solution

A claimant will submit a skill claim with a description, an evidence link, and a hash of that evidence. Approved verifiers will be able to mark each claim as verified or rejected. The blockchain record will preserve the claimant, verifier, evidence hash, status, and submission and review timestamps.

The first version will deliberately stay small:

- Connect a wallet.
- Submit a skill claim.
- Approve or remove a verifier.
- Verify or reject a claim.
- View claims and their statuses.

## Planned technology

- Solidity 0.8.x and Foundry for the smart contract and tests.
- React, Vite, TypeScript, ethers.js v6, and MetaMask for the web interface.
- Anvil for local development and Ethereum Sepolia for public test deployment.

## Privacy and trust boundaries

MzansiProof will store only the evidence URL and its hash, not private personal information or raw documents. Evidence links can disappear, and the initial verifier list is controlled by the contract owner; these are intentional limitations that will be documented and tested.

## Project status

This repository begins with the problem definition and MVP scope. The next milestones are the Foundry contract foundation, submission tests, verifier rules, and a simple wallet-connected interface.

## Learning goal

This project is being built as part of Africa's Blockchain Club's prep track, with a focus on understanding and testing each smart-contract rule rather than adding unnecessary complexity.
