"""Simple paper order journal. Does not simulate real brokerage fills or claim live execution."""
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

class PaperBroker:
    def __init__(self, db_path="runtime/paper.db"):
        self.path = Path(db_path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self._connect() as c:
            c.execute("""CREATE TABLE IF NOT EXISTS paper_orders (
                id TEXT PRIMARY KEY, intent_id TEXT NOT NULL UNIQUE,
                instrument_id TEXT NOT NULL, side TEXT NOT NULL,
                quantity INTEGER NOT NULL, reference_price REAL NOT NULL,
                status TEXT NOT NULL, created_at TEXT NOT NULL
            )""")

    def _connect(self):
        return sqlite3.connect(self.path)

    def submit(self, instrument_id: str, side: str, quantity: int, reference_price: float, intent_id: str):
        if side not in ("BUY", "SELL") or quantity <= 0 or reference_price <= 0 or not instrument_id or not intent_id:
            raise ValueError("Invalid paper order")
        with self._connect() as c:
            existing = c.execute("SELECT id,status FROM paper_orders WHERE intent_id=?", (intent_id,)).fetchone()
            if existing:
                return {"order_id": existing[0], "status": existing[1], "duplicate": True}
            order_id = str(uuid4())
            c.execute("INSERT INTO paper_orders VALUES (?, ?, ?, ?, ?, ?, ?, ?)", (order_id, intent_id, instrument_id, side, quantity, reference_price, "PENDING_SIMULATION", datetime.now(timezone.utc).isoformat()))
        return {"order_id": order_id, "status": "PENDING_SIMULATION", "duplicate": False}

    def list_orders(self):
        with self._connect() as c:
            rows = c.execute("SELECT id,intent_id,instrument_id,side,quantity,reference_price,status,created_at FROM paper_orders ORDER BY created_at DESC").fetchall()
        return [dict(zip(["order_id", "intent_id", "instrument_id", "side", "quantity", "reference_price", "status", "created_at"], r)) for r in rows]
