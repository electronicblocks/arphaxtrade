from math import floor

def position_size(equity: float, cash: float, entry: float, stop: float, held_value: float=0, max_position_fraction: float=0.05, risk_fraction: float=0.005) -> int:
    if min(equity, cash, entry, stop) <= 0 or stop >= entry:
        return 0
    by_risk = floor(equity * risk_fraction / (entry - stop))
    by_exposure = floor(max(0, equity * max_position_fraction - held_value) / entry)
    by_cash = floor(cash / entry)
    return max(0, min(by_risk, by_exposure, by_cash))

def select_candidates(forecasts, config):
    eligible = forecasts[(forecasts.probability_positive >= config["minimum_probability"]) & (forecasts.expected_net_return >= config["minimum_net_return"])].copy()
    return eligible.sort_values("expected_net_return", ascending=False).head(config["max_active_positions"])
