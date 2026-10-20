-- Execute in a Databricks SQL workspace with Unity Catalog permissions.
CREATE CATALOG IF NOT EXISTS arphaxtrade;
CREATE SCHEMA IF NOT EXISTS arphaxtrade.bronze;
CREATE SCHEMA IF NOT EXISTS arphaxtrade.silver;
CREATE SCHEMA IF NOT EXISTS arphaxtrade.gold;
CREATE SCHEMA IF NOT EXISTS arphaxtrade.ops;

CREATE TABLE IF NOT EXISTS arphaxtrade.bronze.market_candles_raw (
 provider STRING, instrument_id STRING, exchange STRING, interval STRING,
 candle_ts TIMESTAMP, raw_payload STRING, ingest_ts TIMESTAMP,
 batch_id STRING, payload_hash STRING
) USING DELTA;

CREATE TABLE IF NOT EXISTS arphaxtrade.silver.equity_daily (
 instrument_id STRING NOT NULL, trade_date DATE NOT NULL,
 open DOUBLE, high DOUBLE, low DOUBLE, close DOUBLE, volume BIGINT,
 adj_factor DOUBLE, adjusted_close DOUBLE, is_complete BOOLEAN,
 source STRING, available_at TIMESTAMP, updated_at TIMESTAMP
) USING DELTA;

CREATE TABLE IF NOT EXISTS arphaxtrade.silver.universe_membership (
 instrument_id STRING, index_name STRING, effective_from DATE,
 effective_to DATE, source STRING, available_at TIMESTAMP
) USING DELTA;

CREATE TABLE IF NOT EXISTS arphaxtrade.gold.daily_features (
 instrument_id STRING NOT NULL, as_of_date DATE NOT NULL,
 feature_available_at TIMESTAMP, ret_5d DOUBLE, ret_20d DOUBLE,
 ret_60d DOUBLE, rsi_14 DOUBLE, sma_20_ratio DOUBLE,
 sma_50_ratio DOUBLE, vol_20d DOUBLE, volume_ratio_20d DOUBLE,
 atr_14_pct DOUBLE, feature_version STRING
) USING DELTA;

CREATE TABLE IF NOT EXISTS arphaxtrade.gold.forward_labels (
 instrument_id STRING, as_of_date DATE, horizon_days INT,
 entry_date DATE, exit_date DATE, entry_price DOUBLE, exit_price DOUBLE,
 forward_return DOUBLE, label_available_at TIMESTAMP, label_version STRING
) USING DELTA;

CREATE TABLE IF NOT EXISTS arphaxtrade.gold.model_forecasts (
 signal_date DATE, instrument_id STRING, horizon_days INT,
 predicted_return DOUBLE, probability_positive DOUBLE,
 estimated_cost_bps DOUBLE, expected_net_return DOUBLE,
 model_version STRING, generated_at TIMESTAMP
) USING DELTA;

CREATE TABLE IF NOT EXISTS arphaxtrade.gold.trade_signals (
 signal_id STRING, signal_date DATE, instrument_id STRING,
 side STRING, intended_quantity BIGINT, expires_at TIMESTAMP,
 risk_approved BOOLEAN, model_version STRING, created_at TIMESTAMP
) USING DELTA;

CREATE TABLE IF NOT EXISTS arphaxtrade.ops.pipeline_runs (
 run_id STRING, pipeline_name STRING, started_at TIMESTAMP,
 completed_at TIMESTAMP, status STRING, records_processed BIGINT,
 error_message STRING
) USING DELTA;

CREATE TABLE IF NOT EXISTS arphaxtrade.ops.model_runs (
 run_id STRING, model_version STRING, horizon_days INT,
 train_end_date DATE, test_start_date DATE, metrics_json STRING,
 artifact_uri STRING, approved BOOLEAN
) USING DELTA;

CREATE TABLE IF NOT EXISTS arphaxtrade.ops.trade_audit (
 event_id STRING, intent_id STRING, broker_order_id STRING,
 event_type STRING, event_ts TIMESTAMP, details_json STRING
) USING DELTA;
