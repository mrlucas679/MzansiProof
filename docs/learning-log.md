# MzansiProof learning log

This log records the implementation decisions and lessons from the Africa's Blockchain Club prep track.

## 2 August 2026 — contract foundation

- Defined the problem as a registry for community-verified practical skills.
- Modelled claims with a struct, enum status, mappings, events, and sequential IDs.
- Learned that a wallet address can act as a simple blockchain identity without usernames or passwords.
- Added validation so an empty skill name cannot be submitted.

## 3 August 2026 — trust rules and testing

- Added owner-controlled verifier approval and removal.
- Added verify and reject actions for approved verifiers.
- Enforced that claimants cannot review their own claims and that claims cannot be reviewed twice.
- Wrote 13 tests covering permissions, events, timestamps, lookup history, invalid IDs, and failure paths.
- Learned that access control belongs in the contract, not only in the frontend.

## 3 August 2026 — local deployment and interface

- Deployed locally with Anvil and interacted through Foundry.
- Built a React and ethers.js interface for wallet connection, submission, registry reading, and review actions.
- Added explicit pending, success, error, and privacy states.
- Redesigned the interface as a field-inspection docket so the chain-of-custody mechanism is visible before the user interacts.
- Learned that a useful blockchain interface must explain transaction state and trust limitations in plain language.

## Next lessons to capture

- Sepolia deployment and explorer verification.
- Gas and network differences between Anvil and Sepolia.
- Manual testing with separate claimant, owner, and verifier wallets.
- What evidence and privacy limitations remain after a public deployment.
