from typing import Literal

from app.schemas.common import SCHEMA_VERSION, ApiModel


class HealthResponse(ApiModel):
    schema_version: Literal["1"] = SCHEMA_VERSION
    status: Literal["ok"] = "ok"
    backend: Literal["available"] = "available"
    api_version: str
    app_version: str
    stage: Literal["foundation"] = "foundation"
    # Only historical backtesting exists; tax, Monte Carlo and risk are not implemented.
    financial_engine: Literal["historical_backtesting"] = "historical_backtesting"
