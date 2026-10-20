"""Paper-only demo API. Localhost default; no production authentication."""
import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from arphaxtrade.execution.paper import PaperBroker

app = FastAPI(title="ArphaxTrade Paper API", version="0.1.0")

class PaperOrder(BaseModel):
    intent_id: str = Field(min_length=4, max_length=128)
    instrument_id: str = Field(min_length=1, max_length=128)
    side: str
    quantity: int = Field(gt=0)
    reference_price: float = Field(gt=0)

@app.get("/health")
def health():
    return {"status": "ok", "mode": "paper_only"}

@app.get("/paper/orders")
def orders():
    return PaperBroker(os.environ.get("ARPHAX_PAPER_DB", "runtime/paper.db")).list_orders()

@app.post("/paper/orders")
def submit_order(order: PaperOrder):
    try:
        return PaperBroker(os.environ.get("ARPHAX_PAPER_DB", "runtime/paper.db")).submit(**order.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
