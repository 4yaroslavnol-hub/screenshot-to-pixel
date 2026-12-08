# Investment Portfolio Modeling and Stress Testing Platform with Currency Risk and Taxation

Historical portfolio backtesting (Version 6) with risk and drawdown analysis (Version 8) and a backend-only Monte Carlo stress test (stress phase 1), alongside the dashboard prototype rendered from clearly labelled synthetic demo fixtures (`src/lib/demo-fixtures.ts`), plus a Python backend with health, system status, asset catalog and real historical source data (Yahoo Finance daily prices, official NBU USD/UAH rates) with a file cache. The header indicator reflects real backend health. The separate real-backtest section displays Python-calculated USD/UAH results; existing DEMO fixtures remain unchanged. The stress-testing section of the page is still a DEMO: the Monte Carlo endpoint is not connected to it yet. Tax, hypothetical shocks and historical crisis scenarios are not implemented.

See [architecture](docs/ARCHITECTURE.md), [frontend architecture](docs/FRONTEND_ARCHITECTURE.md) and [Version 3 merge notes](docs/VERSION_3_MERGE_NOTES.md), [Version 4 notes](docs/VERSION_4_BACKEND_FOUNDATION.md), [Version 5 market data](docs/VERSION_5_MARKET_DATA.md) and [Version 6 backtesting report](docs/VERSION_6_PORTFOLIO_BACKTESTING.md) for methodology, exact checks and known limitations.

## Frontend

Existing Lovable scaffold: TanStack Start, React 19, TypeScript, Tailwind CSS, and Recharts (available for future charts).

```sh
bun install
bun run dev
bun run test
```

## External Python service

`backend/` is a separately deployed Python 3.11+ service. Lovable does not host it. It exposes health, system status, the asset catalog and historical prices / NBU rates; it performs historical holdings-based backtesting with monthly rebalancing and Monte Carlo stress testing (starting from target weights, not from backtest holdings). Settings: `backend/.env.example` (no API keys needed).

From `backend/`:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -e '.[test]'
.venv/bin/python -m pytest
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

- `GET /api/v1/health`, `GET /api/v1/system/status`, `GET /api/v1/assets`, `GET /api/v1/assets/{symbol}`
- `GET /api/v1/market-data/history?symbol=SPY&start_date=2024-01-01&end_date=2024-12-31`
- `GET /api/v1/exchange-rates/history?currency=USD&start_date=2024-01-01&end_date=2024-12-31`
- `POST /api/v1/portfolio/backtest` — see the Version 6 report for input, response, alignment and calculation order.
- `POST /api/v1/portfolio/stress-test` — Monte Carlo stress test with USD/UAH VaR and CVaR (backend only; see [stress phase 1](docs/STRESS_PHASE_1_MONTE_CARLO.md)).
- Exact tested versions: `pip install -r requirements.lock` (suite passes on Python 3.11 and 3.13; the Docker image uses 3.13).
- OpenAPI documentation: `http://127.0.0.1:8000/docs`
- Production: deploy to a Python-capable host with HTTPS; configure `FRONTEND_ORIGINS` as a comma-separated exact origin allowlist. Development default: `http://localhost:8080`.
- Connect the frontend by setting `VITE_API_BASE_URL` (see `.env.example`) to the backend's HTTPS origin; unset, the header shows "не налаштовано".

No authentication, database, trading, fabricated results, or JavaScript financial engine is introduced.
