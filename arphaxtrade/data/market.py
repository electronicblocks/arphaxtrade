"""CSV ingestion adapter. Replace with a licensed NSE/broker source in production."""
from pathlib import Path
import pandas as pd

REQUIRED = {"instrument_id", "trade_date", "open", "high", "low", "close", "volume"}

def load_candles(path: str | Path) -> pd.DataFrame:
    df = pd.read_csv(path)
    missing = REQUIRED.difference(df.columns)
    if missing:
        raise ValueError(f"Missing fields: {sorted(missing)}")
    df["trade_date"] = pd.to_datetime(df["trade_date"]).dt.normalize()
    if df.duplicated(["instrument_id", "trade_date"]).any():
        raise ValueError("Duplicate instrument_id/trade_date keys")
    for c in ["open", "high", "low", "close", "volume"]:
        df[c] = pd.to_numeric(df[c], errors="raise")
    if (df[["open", "high", "low", "close"]] <= 0).any().any() or (df.volume < 0).any():
        raise ValueError("Invalid OHLCV")
    if (df.high < df[["open", "close", "low"]].max(axis=1)).any() or (df.low > df[["open", "close", "high"]].min(axis=1)).any():
        raise ValueError("Inconsistent daily high/low")
    if "adjusted_close" not in df:
        df["adjusted_close"] = df["close"]  # suitable for unadjusted demo ONLY
    return df.sort_values(["instrument_id", "trade_date"]).reset_index(drop=True)
