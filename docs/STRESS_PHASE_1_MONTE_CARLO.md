# Stress testing, phase 1 — Monte Carlo engine (backend only)

Model version `stress-1.0`. The frontend stress panel is unchanged and stays in DEMO mode.
Hypothetical shocks, historical crisis scenarios and tax are not part of this phase.

## Endpoint

`POST /api/v1/portfolio/stress-test`

| Field | Default | Rule |
|---|---|---|
| `allocations` | required | same schema and checks as the backtest (supported symbols, no duplicates, non-negative, sum to 1) |
| `initial_capital_uah` | required | > 0 |
| `estimation_start`, `estimation_end` | end = today, start = end − 5 years | not in the future, start ≤ end, within `MAX_HISTORY_DAYS` |
| `simulations` | 1 000 | 1 … 10 000 |
| `horizon_sessions` | 252 | 1 … 2 520 |
| `confidence` | 0.95 | strictly between 0 and 1 |
| `seed` | generated and returned | 0 … 2 147 483 647 |

Unknown fields (for example tax parameters) are rejected.

Response blocks: `metadata` (model version, seed, actual estimation range, observation count,
starting session, initial capital in UAH and USD, initial rate and its date, limits),
`coverage` (per asset and for USD/UAH), `model` (means, volatilities, correlation matrix, covariance
correction if any), `results` (percentile paths 5/25/50/75/95, final value and loss distributions,
VaR/CVaR in USD and UAH, average and tail attribution), `warnings`, `data_sources`, `methodology`
(limitations). Individual simulated paths are never returned.

## Data pipeline

1. Completed XNYS sessions of the requested window (`domain/calendar.py`).
2. One `MarketDataService` request per asset (Yahoo Finance) and for USD/UAH (NBU), with the existing
   validation and cache.
3. Coverage per factor on those sessions. A session is used only if every factor has an observation:
   same-session price for ETFs, previous completed UTC candle for BTC, latest NBU rate dated on or
   before the session. Nothing is filled; excluded sessions are listed in `coverage` and a warning.
4. The existing `services/alignment.align` builds the price and rate matrix on the common sessions.
5. Daily log returns are taken only between neighbouring sessions (no return spans a gap). At least
   252 return observations are required, otherwise `insufficient_history` (422).
6. The actual estimation range is the first and last common session; the last one is the starting
   session `t0`.

## Model

- Factors: log returns of every asset (USD) and log change of USD/UAH (UAH per 1 USD), one sample.
- Sample mean and covariance (n − 1), correlation, volatilities. Non-finite values, an asymmetric
  matrix or a factor without variance (`zero_variance_factor`) are errors, never repaired.
- `numpy.random.default_rng(seed)`, `l = μ + L z`, Cholesky `Σ = L Lᵀ`. Historical means are used as
  they are. Same inputs and seed give identical results; the result does not depend on block size.
- If Cholesky fails: eigenvalues below `λ_max · √ε` (ε = float64 machine epsilon) are raised to that
  floor, the matrix is rescaled to the original variances and Cholesky is retried. The repair is
  reported (`model.covariance_correction` and a `covariance_corrected` warning with the minimum
  original and corrected eigenvalue and the Frobenius norm of the change). A second failure is
  `invalid_covariance` (422).

## Valuation and rebalancing

Capital is converted with the existing `convert_uah_to_usd` at the NBU rate selected by the existing
alignment for `t0`. Holdings start from the target weights at `t0` prices. For each simulated session:
value the carried holdings, then, on the first XNYS session of a month, reset to target weights at
that close. No fees, no taxes. `domain/monte_carlo.value_paths` repeats the arithmetic of
`domain/portfolio_engine.run_backtest` in the same order; a test confirms equality within 1e-12.
The backtest engine is not modified.

Future sessions come from `exchange_calendars` (`domain/session_projection.py`), because the backtest
calendar ends about one year ahead. Difference from `FINANCIAL_MODEL.md` §6: that text starts the
simulation from the final holdings of a backtest; this phase starts from target weights at `t0`, as
specified for phase 1.

## USD and UAH

`V_UAH = V_USD · X`, the rate applied once. With `R_A = V_USD,T / V_USD,0 − 1`, `R_FX = X_T / X_0 − 1`:
price = `C · R_A`, exchange rate = `C · R_FX`, interaction = `C · R_A · R_FX`; their sum is the UAH
profit or loss of every simulation (tested to 1e-9). Reported as the mean over all simulations and over
the UAH tail; the tail total equals `−CVaR_UAH`.

## VaR and CVaR (`domain/tail_risk.py`)

Loss = initial value − final value (positive = loss, never clamped). VaR = empirical quantile of the
losses at the confidence level, linear interpolation (NumPy default), so
`VaR = initial − Q_{1−c}(final)`. CVaR = mean of losses ≥ VaR; the tail count is reported. Calculated
separately for USD (against initial USD capital) and UAH. Distribution standard deviation uses n − 1.

## Limits

| Limit | Value | Where |
|---|---|---|
| Default / maximum simulations | 1 000 / 10 000 | `policy.py` |
| Default / maximum horizon | 252 / 2 520 sessions | `policy.py` |
| Minimum return observations | 252 | `policy.py` |
| `simulations × horizon_sessions × (assets + 1)` | ≤ 16 000 000 | `STRESS_MAX_ELEMENTS` (env) |

A request above a limit gets 422 `stress_limit_exceeded` with the violated limit, requested and
maximum values; nothing is reduced. Simulation runs in blocks of about 1 000 000 factor values;
retained memory is about 16 bytes × simulations × (horizon + 1).

## Errors (existing envelope)

`validation_error`, `invalid_allocation`, `unsupported_symbol`, `invalid_date_range`,
`date_range_too_large`, `stress_limit_exceeded`, `missing_market_data`, `missing_exchange_rate`,
`insufficient_history`, `zero_variance_factor`, `invalid_covariance`, `numerical_instability` (all 422);
provider failures keep their existing codes (502, 503, 504).

## Tests

`tests/test_monte_carlo.py`, `tests/test_tail_risk.py`, `tests/test_stress_api.py` (mocked Yahoo and
NBU transports, no network). `tests/test_foundation.py::test_only_approved_endpoints_exist` now lists
the new endpoint.

## Not done in this phase

- Frontend integration; `system/status` still lists Monte Carlo and VaR/CVaR as not implemented.
- The hosted backend must be redeployed before the endpoint exists there.
- A rate carried forward (no NBU rate dated on a session) yields a zero exchange-rate return, as the
  existing alignment rule prescribes; the count is in `coverage` (`carried_forward_sessions`).
