import pandas as pd
import pytest
from arphaxtrade.data.demo import generate
from arphaxtrade.data.market import load_candles
from arphaxtrade.features.engineering import build_features, build_labels
from arphaxtrade.portfolio.risk import position_size
from arphaxtrade.execution.paper import PaperBroker
from arphaxtrade.models.train import train, predict_latest

@pytest.fixture(scope="module")
def prices():
    return generate(n_stocks=4, n_days=340)

def test_features_and_labels(prices):
    features = build_features(prices)
    labeled = build_labels(features, 10)
    assert features["ret_20d"].notna().sum() > 0
    row = labeled[labeled.instrument_id == "DEMO001"].iloc[100]
    assert row.entry_price > 0 and row.exit_price > 0
    assert row.label_available_date > row.trade_date

def test_position_cap():
    assert position_size(100000, 100000, 100, 95) == 50
    assert position_size(100000, 100000, 100, 110) == 0

def test_paper_order_idempotent(tmp_path):
    broker = PaperBroker(tmp_path / "orders.db")
    a = broker.submit("DEMO001", "BUY", 2, 100, "unique-intent")
    b = broker.submit("DEMO001", "BUY", 2, 100, "unique-intent")
    assert a["order_id"] == b["order_id"] and b["duplicate"]
    assert a["status"] == "PENDING_SIMULATION"

def test_reject_duplicate_csv(tmp_path, prices):
    path = tmp_path / "prices.csv"
    pd.concat([prices.iloc[:1], prices.iloc[:1]]).to_csv(path, index=False)
    with pytest.raises(ValueError):
        load_candles(path)

def test_train_predict(tmp_path, prices):
    metrics = train(prices, 5, tmp_path, minimum_rows=250)
    assert metrics["test_rows"] > 0
    ranked = predict_latest(prices, tmp_path / "model_5d.joblib")
    assert len(ranked) == 4
