# Fund Management Layer

FML explores how people and software can manage separate parts of a fund. [Mandate and Poolfolio](mandate/) demonstrate a manager change while the portfolio stays in place. Everything in this dashboard runs locally with synthetic data. No wallet or network account is needed.

## Try a handover

From the repository root with Node 22+ and Python 3 installed, run

```sh
npm test
python3 -m http.server 8080 --bind 127.0.0.1 --directory mandate
```

Open [the local dashboard](http://127.0.0.1:8080/).

1. Sign $50 as Mira. Select Atlas and click **Appoint**. The $1,000 NAV and holdings stay unchanged.
2. Execute the pending instruction. Mandate rejects the previous appointment. Sign $50 again and execute it to bring Gamma to 45%.
3. Sign and execute $150. The 50% cap blocks it. Freeze prices and try redeeming shares.
4. Resume pricing and book $12 in fees and $8 in losses. NAV increases by $4. Reload to reset the simulation.

## What the demo measures

Mandate verifies four locally issued P-256 credentials against synthetic report hashes. Each record contains an ID, role, period, execution and risk scores, evidence digest and public key. Allocation weights execution twice as heavily as risk. Liquidity reverses those weights and limits each move to 10% of NAV. Ratings never decay. An appointment lasts one hour. Revocation blocks execution even if an instruction was signed earlier.

Poolfolio models three liquidity positions and cash with integer cents and hundredths of a share. Redemption removes a proportional slice of each holding, rounded down to cents. Residual cents stay with remaining shares. The simulation assumes equal-value rebalancing without slippage. It models neither actual AMM inventory nor transferable tokens.

The browser holds all keys and controls its own clock. Signatures demonstrate message integrity within a session. They establish no external identity, investment performance or custody rights. AI labels denote scripted examples. There is no live trading, Base deployment or compliance verification.

## Contract checks

Run `cd mandate && npm install && npm test` to include the local EthereumJS VM test. [Mandate.sol](mandate/Mandate.sol) separately models a fixed 1,000-unit portfolio with a single adjustable exposure. It uses caller addresses and does not verify browser signatures. [Check.sol](mandate/Check.sol) exercises rotation, expiry, freeze and the cap. Both are unaudited demonstrations.

## Original FML research

- [White paper](FML-WhitePaper-V1.pdf)
- [Solidity prototypes](contracts-code/)
- [Stellar integration](stellar-integration/) and [fund creation demo](https://fundfabric-stellar-demo-v3.vercel.app/)

### 🤝 Partnership Opportunities

We're actively seeking:
- Fund managers for pilot programs
- Institutional partners
- Blockchain integration partners
- Regulatory advisory partners

### 📧 Contact

- **Partnerships**: partnerships@fundfabric.xyz (coming soon)
- **Technical**: dev@fundfabric.xyz (coming soon)
- **General**: team@fundfabric.xyz (coming soon)

### 📜 License

Copyright (c) 2024 Fund Management Layer Protocol 

Private repository - Selected components released for demonstration purposes only.

---

*Building the future of capital markets infrastructure, one smart contract at a time.*
