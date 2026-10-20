# ArphaxTrade — Indian Equities Swing-Trading Research Starter

**Status: locally runnable MVP / research prototype; PAPER-ONLY.** No live trading adapter, no broker credentials, no guaranteed returns. Generated demo prices are **synthetic**, not NSE market data. The API records *pending simulated orders*, it does not fill them or track actual cash/P&L.

## What is implemented
- Validated OHLCV CSV ingestion; sample synthetic price generator
- Daily momentum/volatility/RSI/ATR feature engineering
- Next-session-open to future-open labels (5/10/20 trading sessions)
- Chronological 80/20 holdout with purging of training labels that overlap testing; sklearn HistGradientBoosting baseline (works without a GPU)
- Forecast ranking after assumed round-trip trading costs
- Position-sizing constraints and signal screening
- Idempotent SQLite paper-order journal and FastAPI endpoints
- Starter Unity Catalog/Delta Lake DDL, example Databricks MERGE
- Pytest tests

## Setup — Windows PowerShell
Open PowerShell inside `C:\Users\arphaxad\arphaxtrade_source_code\arphaxtrade` after extracting the zip there.

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -e ".[test]"
pytest -q
```

If PowerShell script execution is restricted, use `cmd.exe` and `.venv\Scripts\activate.bat` instead.

## Run demo end-to-end

```powershell
arphax demo-data --out runtime/demo_prices.csv
arphax train --csv runtime/demo_prices.csv --out-dir runtime/models
arphax forecast --csv runtime/demo_prices.csv --model runtime/models/model_10d.joblib --out runtime/forecasts.csv
```

Start local paper-only API:

```powershell
uvicorn arphaxtrade.api.main:app --host 127.0.0.1 --port 8000
```

Browse http://127.0.0.1:8000/docs. Example **PowerShell** API call:

```powershell
$body = @{ intent_id="demo-001"; instrument_id="DEMO001"; side="BUY"; quantity=1; reference_price=100 } | ConvertTo-Json
Invoke-RestMethod -Uri http://127.0.0.1:8000/paper/orders -Method Post -ContentType 'application/json' -Body $body
```

Orders remain `PENDING_SIMULATION`; a realistic fill engine with spread/latency/fees/holdings accounting is **not** included. Do not deploy the unauthenticated API to the public internet.

## Real-data CSV contract
Fields: `instrument_id,trade_date,open,high,low,close,volume,adjusted_close` (adjusted_close optional only for synthetic demo; for real research it must be properly adjusted). Format dates `YYYY-MM-DD`. Use consistently adjusted research prices and **unadjusted, executable** OHLC for next-open fill and P&L labels. Verify split ratios, dividends, symbol changes, delistings, point-in-time index membership and legally licensed datasets. Missing sessions or halted trading need explicit handling.

> A reliable historical universe and calendar are *not* bundled. Do not use this project for money-backed decisions until these are implemented and audited.

## Production development tasks (not shipped)
1. Licensed NSE/broker ingestion with stable internal security IDs, data watermarks, checksums, calendar and corporate-action history.
2. Operational ETL: convert the local pandas feature calculation into tested incremental PySpark Delta jobs with point-in-time availability constraints; workflows + observability.
3. More complete walk-forward cross-sectional backtesting: embargo, point-in-time universe, signal publication cutoffs, next-open execution, partial fills, slippage, brokerage/fees/Indian taxes, cash/holdings/sector accounting, corporate actions, suspensions and delistings.
4. Probability calibration, baseline comparison, market regime analysis, model/feature versioning with MLflow, model governance and drift monitoring.
5. Risk engine: evaluate existing holdings, pending orders, sector data, available free cash, liquidity, stale quote, max drawdown, gaps and kill switch.
6. Real execution: broker-compliant API authentication, static egress IP where applicable, human authorization, rate limiting, order reconciliation, error recovery, secure secrets, audit trail, broker/exchange compliance.
7. Authenticated dashboard and real-time position monitoring.

## Data leakage notes
- Features are based on data at **the close** of day t; signals are only eligible next session.
- Label uses next-day open and the open after `h+1` sessions (an `h`-session holding period); training samples whose exit overlaps the test period are purged.
- This is a *single* chronological holdout, **not** a sufficient out-of-sample evaluation. Current classifier probabilities are **uncalibrated**.
- `adjusted_close` is used for rolling-return features, but labels use unadjusted tradeable opens. The code does not adjust holdings/cash for intervening corporate actions. **This must be resolved before real-data backtesting.**
- Synthetic training and a good metric cannot demonstrate a real-market trading advantage.

## Cost notes
Local CPU demo is free aside from your PC; for production, add your selected market-data license, optional Databricks jobs/DBUs and AWS VM/DB/storage/logging costs. Keep ingestion and execution separate; avoid 24/7 GPU or Kafka for a once-a-day strategy.

## SQL / Databricks
Run `sql/01_delta_schema.sql` in Databricks with Unity Catalog permissions. The `scripts/databricks_ingest.py` file illustrates a MERGE but assumes `source_csv` widget and **already verified** licensed/adjusted data. It is not wired into the local CLI.

## Security
This is a personal research MVP and its API is localhost-only by default. Do not expose to the internet without authentication, authorization, TLS, audit logging, rate limits, and secrets management. No functionality places actual NSE orders.
