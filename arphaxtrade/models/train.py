"""Chronological holdout with horizon purging; research baseline only."""
import json
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor, HistGradientBoostingClassifier
from sklearn.metrics import mean_absolute_error, roc_auc_score
from arphaxtrade.features.engineering import FEATURES, build_features, build_labels


def train(prices: pd.DataFrame, horizon: int, out_dir: str | Path, minimum_rows: int = 250):
    labeled = build_labels(build_features(prices), horizon)
    data = labeled.dropna(subset=FEATURES + ["forward_return", "label_available_date"]).copy()
    days = sorted(data.trade_date.unique())
    if len(days) < 180 or len(data) < minimum_rows:
        raise ValueError("Insufficient clean historical observations")
    cutoff = days[int(len(days) * 0.8)]
    # Critical: exclude training labels not fully observed before the test window.
    tr = data[(data.trade_date < cutoff) & (data.label_available_date < cutoff)]
    te = data[data.trade_date >= cutoff]
    if len(tr) < minimum_rows or len(te) < 30:
        raise ValueError("Insufficient purged train/test rows")
    xtr, xte = tr[FEATURES], te[FEATURES]
    reg = HistGradientBoostingRegressor(max_iter=120, max_leaf_nodes=15, l2_regularization=5, random_state=42)
    reg.fit(xtr, tr.forward_return.clip(-0.5, 0.5))
    labels = (tr.forward_return > 0).astype(int)
    if labels.nunique() < 2:
        raise ValueError("Need both positive and negative outcomes in training")
    clf = HistGradientBoostingClassifier(max_iter=120, max_leaf_nodes=15, l2_regularization=5, random_state=42)
    clf.fit(xtr, labels)
    predicted = reg.predict(xte)
    probs = clf.predict_proba(xte)[:, 1]
    truth = (te.forward_return > 0).astype(int)
    metrics = {"horizon": horizon, "train_rows": len(tr), "test_rows": len(te), "holdout_begin": str(pd.Timestamp(cutoff).date()), "mae": float(mean_absolute_error(te.forward_return, predicted)), "auc": float(roc_auc_score(truth, probs)) if truth.nunique() == 2 else None, "note": "One chronological holdout only; further walk-forward validation required"}
    output = Path(out_dir); output.mkdir(parents=True, exist_ok=True)
    joblib.dump({"regressor": reg, "classifier": clf, "features": FEATURES, "horizon": horizon, "train_cutoff": str(pd.Timestamp(cutoff).date())}, output / f"model_{horizon}d.joblib")
    (output / f"metrics_{horizon}d.json").write_text(json.dumps(metrics, indent=2))
    return metrics


def predict_latest(prices: pd.DataFrame, model_path: str | Path, cost_bps: float = 35) -> pd.DataFrame:
    model = joblib.load(model_path)  # only load trusted local model artifacts
    data = build_features(prices).dropna(subset=model["features"])
    latest = data.groupby("instrument_id", as_index=False).tail(1).copy()
    if latest.empty:
        raise ValueError("No valid rows to predict")
    latest["predicted_return"] = model["regressor"].predict(latest[model["features"]])
    latest["probability_positive"] = model["classifier"].predict_proba(latest[model["features"]])[:, 1]
    latest["expected_net_return"] = latest.predicted_return - cost_bps / 10000
    latest["horizon_days"] = model["horizon"]
    return latest[["instrument_id", "trade_date", "close", "horizon_days", "predicted_return", "probability_positive", "expected_net_return"]].sort_values("expected_net_return", ascending=False)
