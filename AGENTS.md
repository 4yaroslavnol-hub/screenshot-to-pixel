<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Financial calculations live only in the separate Python FastAPI backend; the frontend displays API results. Why: single authoritative, testable engine (see docs/LOVABLE_PROJECT_INSTRUCTIONS.md).
- Work follows docs/IMPLEMENTATION_PLAN.md one part at a time; never start the next part automatically. Why: owner-controlled incremental delivery.
- UI text in Ukrainian, code and API fields in English. Why: owner requirement.
- Styling uses only semantic tokens from src/styles.css (docs/DESIGN_SYSTEM.md); extend shadcn primitives in src/components/ui with variants instead of duplicating them. Why: one consistent dark terminal design.
- Frontend structure follows docs/FRONTEND_ARCHITECTURE.md: features under src/features/<name>, never importing each other; approved asset catalog only in src/config/assets.ts. Why: independent modules, single source for the catalog.
- Synthetic demo data lives only in src/lib/demo-fixtures.ts (toggle DEMO_MODE_ENABLED) and every view of it carries the DEMO label; never mix it with API responses or fall back to it silently. Why: data policy forbids presenting fabricated results as real.
- Cross-feature shared widgets (DemoLabel) go in src/components/, display formatting in src/lib/format.ts. Why: features must not import each other.
- Backend layers: api/ (HTTP only) → services/ → domain/, schemas/ for Pydantic models, core/ for config and errors; binding model parameters stay in backend/app/policy.py. Why: routes stay thin and financial logic testable.
- All backend errors use the {"error": {code, message, request_id, details}} envelope via core/errors.py. Why: one predictable contract for the frontend.
- All browser requests to the backend go through src/lib/api/client.ts; the backend indicator shows "connected" only after a valid /health response. Why: no false success and no fabricated data.
- Custom type-scale utilities must be registered in tailwind-merge in src/lib/utils.ts. Why: otherwise cn() drops them next to text-color classes.
- Market data providers live in backend/app/providers and return only validated observations; missing or invalid rows are dropped and reported as warnings, never filled. Why: no fabricated source data.
- Yahoo prices are fetched with httpx from the chart API, not yfinance. Why: no extra dependency, fully mockable in tests.
- Calendar alignment and forward-filling belong in a separate future service, never in providers. Why: prevents look-ahead and hidden fills.

- Historical backtests are orchestrated in services/backtest.py; pure numerical accounting is in domain/portfolio_engine.py and session alignment in services/alignment.py using domain/calendar.py. Why: independently testable calculations and explicit past-only source selection.
- Real backtest UI stays in features/backtest with runtime DTO validation in lib/api/backtest-schema.ts and existing central transport. Why: no cross-feature imports or fabricated fallback to dashboard demos.
- Backend deploys as a Docker image (backend/Dockerfile) via render.yaml or backend/railway.json; APP_ENV=production requires explicit https FRONTEND_ORIGINS. Why: portable hosting with no wildcard or localhost CORS in production (docs/BACKEND_DEPLOYMENT.md).
- Risk & drawdown metrics are computed in backend/app/domain/risk.py from the engine's valuation series only (assumptions in policy.py: 252 sessions, rf 0, MAR 0); the response `risk` block is optional on the frontend. Why: never alter return calculations, and older deployed backends must still render.
- Monte Carlo stress tests are orchestrated in services/stress_test.py with pure math in domain/monte_carlo.py and domain/tail_risk.py; they reuse market data, alignment and convert_uah_to_usd and never change the backtest engine (docs/STRESS_PHASE_1_MONTE_CARLO.md). Why: one valuation rule set, proven equal by test.
