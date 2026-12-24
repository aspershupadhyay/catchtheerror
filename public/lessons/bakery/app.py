import json
from typing import Literal

from fastapi import FastAPI
from pydantic import BaseModel, Field

from model import predict

with open("model.json") as file:
    model = json.load(file)  # once, when the shop opens

class Day(BaseModel):
    day: Literal["Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    temperature: float = Field(ge=-25, le=42)
    rain: Literal["yes", "no"]
    feast: Literal["yes", "no"] = "no"

app = FastAPI(title="How many loaves?")

@app.post("/loaves")
def loaves(day: Day):
    return {"loaves": round(predict(model, day.model_dump())),
            "model": "2026-12-01"}

@app.get("/health")
def health():
    return {"ok": True}
