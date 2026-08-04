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

## 3 August 2026 — Sepolia deployment

- Deployed the same contract to Ethereum Sepolia at `0x899242958266e1032D5B7Eac26B88dea82AdD955`.
- Confirmed that deploying and writing state consume gas, while registry reads use view calls.
- Learned to keep the RPC URL and encrypted deployment key outside version control.
- Used a WSL-native working directory for deployment artifacts after OneDrive caused a filesystem write error.

## 4 August 2026 — complete peer-review demonstration

- Added a Docker-based Anvil demonstration with automatic deployment.
- Added local Owner and Claimant account switching without exposing production credentials.
- Made pending claims the review queue, with evidence, Approve, and Reject actions on the claim itself.
- Confirmed in a real browser that one account can review another account's claim but receives no controls for its own claim.
- Displayed the verifier address, review timestamp, transaction hash, and block number as public proof of the decision.
- Tested desktop and narrow mobile layouts and removed horizontal overflow.

## Remaining limitations learned

- Blockchain preserves the attestation state but cannot guarantee that external evidence remains online.
- A verifier decision is attributable and tamper-resistant, but still depends on human judgement.
- Anvil is excellent for repeatable demonstrations, but its state is temporary and not shared between computers.
- Sepolia provides shared public state, while production Ethereum would introduce real gas costs.
