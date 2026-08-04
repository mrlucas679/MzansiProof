# MzansiProof demonstration guide

This walkthrough demonstrates the complete claim lifecycle in approximately two minutes.

## Start

```bash
docker compose up
```

Open `http://localhost:5173` and wait for **Local Anvil** and the deployed contract address to appear.

## Claimant submits evidence

1. Select **Claimant** in the demo account switcher.
2. Select **Submit claim**.
3. Enter a skill, a short description, and a public evidence URL that contains no private information.
4. Submit the claim and observe the transaction hash and confirmed block number.
5. Confirm that the new record appears as **Pending** and says **Not reviewed**.

## Another account reviews it

1. Select **Owner**.
2. Find the claimant's pending record in **Public registry**.
3. Open **Inspect evidence** and review the linked work.
4. Select **Approve** or **Reject** on the same claim.
5. Observe the review transaction hash and confirmed block number.
6. Confirm that the registry now shows the final status and verifier address.
7. Expand the claim to show the complete claimant, evidence hash, verifier, submission time, and review time.

## Demonstrate the self-review rule

1. Submit a second claim while **Owner** is selected.
2. Confirm that the Owner sees **Your claim - another verifier must review it** instead of review buttons.
3. Switch to **Claimant** and confirm that Inspect, Approve, and Reject appear for the Owner's pending claim.

## Explain the trust model

MzansiProof stores the claimant, evidence fingerprint, verifier decision, and timestamps on-chain. The contract prevents an approved verifier from reviewing their own claim or reviewing any claim twice. The owner still controls verifier approval, evidence links may disappear, and private personal information must never be submitted.
