import numpy as np
import pandas as pd

FEATURES = ["ret_5d", "ret_20d", "ret_60d", "sma_20_ratio", "sma_50_ratio", "vol_20d", "volume_ratio_20d", "atr_14_pct", "rsi_14"]

def build_features(prices: pd.DataFrame) -> pd.DataFrame:
    df = prices.sort_values(["instrument_id", "trade_date"]).copy()
    g = df.groupby("instrument_id", sort=False, group_keys=False)
    px = df["adjusted_close"].astype(float)
    daily = g["adjusted_close"].pct_change()
    for n in (5, 20, 60):
        df[f"ret_{n}d"] = g["adjusted_close"].pct_change(n)
    for n in (20, 50):
        rolling = g["adjusted_close"].transform(lambda s: s.rolling(n, min_periods=n).mean())
        df[f"sma_{n}_ratio"] = px / rolling - 1
    df["vol_20d"] = daily.groupby(df.instrument_id).transform(lambda s: s.rolling(20, min_periods=20).std()) * np.sqrt(252)
    avg_vol = g["volume"].transform(lambda s: s.rolling(20, min_periods=20).mean())
    df["volume_ratio_20d"] = df.volume / avg_vol.replace(0, np.nan)
    previous_close = g["close"].shift(1)
    true_range = pd.concat([df.high - df.low, (df.high - previous_close).abs(), (df.low - previous_close).abs()], axis=1).max(axis=1)
    atr = true_range.groupby(df.instrument_id).transform(lambda s: s.rolling(14, min_periods=14).mean())
    df["atr_14_pct"] = atr / df.close
    change = g["adjusted_close"].diff()
    gain = change.clip(lower=0).groupby(df.instrument_id).transform(lambda s: s.rolling(14, min_periods=14).mean())
    loss = (-change.clip(upper=0)).groupby(df.instrument_id).transform(lambda s: s.rolling(14, min_periods=14).mean())
    rs = gain / loss.replace(0, np.nan)
    df["rsi_14"] = (100 - 100 / (1 + rs)).where(loss > 0, 100).where(gain > 0, 0)
    return df

def build_labels(features: pd.DataFrame, horizon: int) -> pd.DataFrame:
    """Next-open entry, open after h sessions exit; non-tradable labels are dropped."""
    df = features.sort_values(["instrument_id", "trade_date"]).copy()
    g = df.groupby("instrument_id", sort=False)
    df["entry_price"] = g["open"].shift(-1)
    df["exit_price"] = g["open"].shift(-(horizon + 1))
    df["forward_return"] = df.exit_price / df.entry_price - 1
    df["label_available_date"] = g["trade_date"].shift(-(horizon + 1))
    return df
