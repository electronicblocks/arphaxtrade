"""Synthetic prices for smoke testing, not investment research."""
import numpy as np
import pandas as pd

def generate(seed=123, n_stocks=12, n_days=850):
    rng = np.random.default_rng(seed)
    dates = pd.bdate_range(end=pd.Timestamp.today().normalize(), periods=n_days)
    records = []
    for k in range(n_stocks):
        price = 100 + k * 12
        for d in dates:
            overnight = rng.normal(0, 0.009)
            op = max(1.0, price * (1 + overnight))
            cl = max(1.0, op * (1 + rng.normal(0.0003, 0.017)))
            hi = max(op, cl) * (1 + rng.uniform(0, 0.012))
            lo = min(op, cl) * (1 - rng.uniform(0, 0.012))
            records.append((f"DEMO{k+1:03d}", d, op, hi, lo, cl, int(rng.integers(150000, 2000000)), cl))
            price = cl
    return pd.DataFrame(records, columns=["instrument_id", "trade_date", "open", "high", "low", "close", "volume", "adjusted_close"])
