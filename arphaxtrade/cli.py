import argparse
from pathlib import Path
from arphaxtrade.settings import settings
from arphaxtrade.data.demo import generate
from arphaxtrade.data.market import load_candles
from arphaxtrade.models.train import train, predict_latest
from arphaxtrade.portfolio.risk import select_candidates


def main():
    parser = argparse.ArgumentParser(description="ArphaxTrade research CLI (paper-only)")
    sub = parser.add_subparsers(dest="command", required=True)
    demo = sub.add_parser("demo-data")
    demo.add_argument("--out", default="runtime/demo_prices.csv")
    run = sub.add_parser("train")
    run.add_argument("--csv", required=True)
    run.add_argument("--out-dir", default="runtime/models")
    forecast = sub.add_parser("forecast")
    forecast.add_argument("--csv", required=True)
    forecast.add_argument("--model", default="runtime/models/model_10d.joblib")
    forecast.add_argument("--out", default="runtime/forecasts.csv")
    args = parser.parse_args()
    if args.command == "demo-data":
        path = Path(args.out); path.parent.mkdir(parents=True, exist_ok=True)
        generate().to_csv(path, index=False)
        print(f"Synthetic demo CSV created: {path}")
    elif args.command == "train":
        prices = load_candles(args.csv)
        for horizon in settings()["horizons"]:
            print(train(prices, horizon, args.out_dir, settings()["min_training_rows"]))
    elif args.command == "forecast":
        predictions = predict_latest(load_candles(args.csv), args.model, settings()["estimated_roundtrip_cost_bps"])
        chosen = select_candidates(predictions, settings())
        path = Path(args.out); path.parent.mkdir(parents=True, exist_ok=True)
        predictions.to_csv(path, index=False)
        print("Top eligible candidates (not trade advice):")
        print(chosen.to_string(index=False) if len(chosen) else "No candidates meet configured thresholds")
        print(f"All predictions saved: {path}")

if __name__ == "__main__":
    main()
