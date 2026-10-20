"""Simple long-only next-open momentum baseline; for validation of mechanics, NOT production simulation."""
import pandas as pd
from arphaxtrade.features.engineering import build_features

def momentum_baseline(prices: pd.DataFrame, cost_bps: float=35) -> pd.DataFrame:
    df = build_features(prices).sort_values(["instrument_id", "trade_date"]).copy()
    g = df.groupby("instrument_id", sort=False)
    df["next_open"] = g.open.shift(-1)
    df["following_open"] = g.open.shift(-2)
    df["trade_ret"] = df.following_open / df.next_open - 1 - cost_bps/10000
    df["signal"] = (df.ret_20d > 0) & (df.sma_20_ratio > 0)
    return df.loc[df.signal & df.trade_ret.notna(), ["instrument_id", "trade_date", "trade_ret"]]
