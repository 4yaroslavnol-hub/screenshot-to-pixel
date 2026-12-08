# Version 6
- [x] Read the complete original brief and continuation; preserve Versions 1–5.
- [x] Implement historical portfolio engine, calendar/alignment, validated API and deterministic backend tests.
- [x] Add the minimal Ukrainian backtest form and separate real results, with frontend tests.
- [x] Verify browser flow, document methodology and exact test/live results, commit Version 6; do not start Version 7.

# Deployed backend connection
- [x] Configure the public frontend backend URL using the existing central API client.
- [x] Set the known Lovable preview origin in the Render Blueprint.
- [ ] Apply FRONTEND_ORIGINS to the existing Render service (requires Render environment settings access).
- [ ] Add the published frontend origin to FRONTEND_ORIGINS (blocked until a published URL exists).

# Version 7 — transfer to new Lovable project
- [x] Superseded by the Version 8 transfer below.

# Version 8 — risk & drawdown
- [x] Backend risk module (volatility, max drawdown with dates/recovery, Sharpe, Sortino, drawdown series) with tests.
- [x] Frontend risk block and drawdown chart; tolerates backends without risk data.
- [x] Live Render backend returns risk metrics (checked 2026-12-07).


# Version 8 — transfer to this Lovable project
- [x] Import the archive unchanged; build, 51 frontend and 146 backend tests pass.
- [ ] Add https://id-preview--48b5e6ed-27bf-4608-86c7-7b557683c0d4.lovable.app to FRONTEND_ORIGINS on the Render service (backend rejects this origin; needs the owner's Render access).
- [ ] Receive the complete handover brief (the pasted file ends mid-sentence in section 3).

# Stress testing — phase 1 (Monte Carlo engine, backend only)
- [x] Monte Carlo engine, VaR/CVaR, service, schemas, POST /api/v1/portfolio/stress-test, tests and documentation.
- [x] Final audit: calendar boundary fix, status report, foundation test, documentation; 227 backend tests pass on Python 3.11 and 3.13.
- [ ] Redeploy the Render backend so the endpoint exists on the hosted service (needs the owner's Render access).
- [ ] Phase 2 — waits for the owner's approval; do not start automatically.
