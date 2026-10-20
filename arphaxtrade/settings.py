from pathlib import Path
import yaml
ROOT = Path(__file__).resolve().parent.parent

def settings(config_path: str | None = None) -> dict:
    path = Path(config_path) if config_path else ROOT / "config" / "strategy.yaml"
    data = yaml.safe_load(path.read_text(encoding="utf-8"))["strategy"]
    if data.get("paper_only") is not True:
        raise ValueError("This starter project permits paper trading only")
    return data
