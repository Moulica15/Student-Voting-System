# Student Voting System

A blockchain-based student council voting application. Votes are recorded in a
Solidity smart contract on a local Ethereum chain (Ganache), and a Web3 frontend
lets students log in with their USN, cast a single vote, and lets an admin view
live results and declare the winner.

## Features

- **Student login** using USN + last 4 digits of the registered phone number
  (credentials come from `students.csv`).
- **One vote per student**, enforced on-chain by the contract's `voters` mapping
  as well as checked in the browser before sending a transaction.
- **Vote by nominee code** — each nominee has a numeric voting code.
- **Admin panel** that reads vote counts straight from the blockchain and can
  declare the winner.
- **MetaMask integration** for signing transactions.
- **Thank-you page** with logout that clears the session.

## Tech stack

| Layer | Technology |
| --- | --- |
| Smart contract | Solidity `0.8.19` |
| Development / deployment | Truffle |
| Local blockchain | Ganache (port `7545`) |
| Frontend | HTML, CSS, vanilla JavaScript |
| Blockchain access | Web3.js `1.7.5` (CDN) + MetaMask |

## Project structure

```
.
├── contracts/
│   └── Voting.sol              # Voting smart contract
├── migrations/
│   └── 2_deploy_contracts.js   # Truffle deployment script
├── build/contracts/
│   └── Voting.json             # Compiled ABI + deployed network address
├── frontend/
│   ├── login.html              # Student / admin login
│   ├── vote.html               # Ballot + vote submission
│   ├── admin.html              # Live results and winner
│   ├── thankyou.html           # Confirmation page
│   ├── app.js                  # Web3 logic (login, vote, results)
│   └── style.css               # Styling
├── students.csv                # Eligible voters: usn,phone
├── test/                       # Truffle tests (empty)
├── truffle-config.js           # Truffle + compiler + network config
└── .vscode/launch.json         # "Launch Chrome" config for localhost:8080
```

## Smart contract

`contracts/Voting.sol` deploys with three nominees pre-registered:

| Index | Voting code | Nominee |
| --- | --- | --- |
| 0 | `0` | Moulica |
| 1 | `1` | Ruby |
| 2 | `2` | ThanuShree |

State and functions:

- `voters(string usn) -> (bool voted, uint vote)` — whether a USN has voted and
  which nominee index it chose.
- `candidates(uint) -> (string name, uint voteCount)` — nominee record.
- `vote(string usn, uint candidateIndex)` — records a vote; reverts with
  `"Already voted"` if the USN has voted before.
- `getVotes(uint index)` — vote count for one nominee.

Vote counts are public on-chain, but a voter's ballot is only linked to a
pseudonymous USN, not to their wallet address.

## Prerequisites

- [Node.js](https://nodejs.org/) and npm
- [Truffle](https://trufflesuite.com/) — `npm install -g truffle`
- [Ganache](https://trufflesuite.com/ganache/) (GUI or CLI)
- [MetaMask](https://metamask.io/) browser extension

## Getting started

1. **Start Ganache** on `http://127.0.0.1:7545` (this matches the `development`
   network in `truffle-config.js`).

2. **Deploy the contract** from the project root:

   ```bash
   truffle migrate --reset
   ```

3. **Point the frontend at the deployment.** Open `build/contracts/Voting.json`
   and copy the address under `networks["5777"].address`, then update it in
   `frontend/app.js`:

   ```js
   const contractAddress = "0x...";
   ```

   Ganache generates a new address on every fresh chain, so repeat this step
   whenever you restart Ganache with a clean chain.

4. **Serve the project root** (the frontend loads `../students.csv`, so it must
   be served rather than opened as a `file://` URL), for example:

   ```bash
   npx serve .
   # or: python -m http.server 8080
   ```

5. **Open the app** at `frontend/login.html` (with the VS Code launch config:
   `http://localhost:8080/frontend/login.html`).

6. **Connect MetaMask** to Ganache. Add a network with RPC URL
   `http://127.0.0.1:7545`, chain ID `1337`, and import one of Ganache's test
   accounts so transactions can be signed.

## Using the app

- **Student** — log in with a USN and phone number from `students.csv`
  (e.g. `1KS23CS001` / `1234`), enter the nominee's voting code, and submit.
  You are redirected to the confirmation page; a duplicate vote is rejected.
- **Admin** — log in with USN `ADMIN` and password `admin123`, then refresh the
  results table or click **Show Winner**.

## Data

`students.csv` holds the voter roll, one row per student:

```csv
usn,phone
1KS23CS001,1234
```

The login password is the last four digits of the student's phone number.

## Notes and limitations

- Login is **client-side only** — it just checks the CSV in the browser; the
  blockchain is what prevents double voting. This is not production-grade
  authentication.
- The contract address in `frontend/app.js` is tied to whichever local Ganache
  chain it was deployed on. Redeploying resets all votes.
- Admin credentials are hardcoded in `frontend/app.js` for demo purposes.
- `test/` is a placeholder; there are no automated contract tests yet.
