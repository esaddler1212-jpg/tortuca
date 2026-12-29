"""
Minimal FLOORA inference HTTP worker for the Dream Home wizard.

Set FLOORA_MODEL_PATH to a local Hugging Face checkout of floora-0.6b.
Without a model, returns 503 so you can verify auth and routing.
"""
from __future__ import annotations

import os
from typing import Optional

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="FLOORA inference for Dream Home")

MODEL_PATH = os.environ.get("FLOORA_MODEL_PATH", "").strip()
API_SECRET = os.environ.get("FLOORA_API_SECRET", "").strip()

_evaluator = None


class GenerateRequest(BaseModel):
    prompt: str = Field(min_length=1)
    max_new_tokens: int = Field(default=2048, ge=1, le=4096)


class GenerateResponse(BaseModel):
    dsl: str
    full_text: str


def _check_auth(authorization: Optional[str]) -> None:
    if not API_SECRET:
        return
    if not authorization or authorization != f"Bearer {API_SECRET}":
        raise HTTPException(status_code=401, detail="Unauthorized")


def _load_evaluator():
    global _evaluator
    if _evaluator is not None:
        return _evaluator
    if not MODEL_PATH:
        return None
    try:
        from floora.evaluator import FlooraEvaluator  # type: ignore
    except ImportError as exc:
        raise HTTPException(
            status_code=503,
            detail="Install AutodeskAILab/floora and set FLOORA_MODEL_PATH.",
        ) from exc
    _evaluator = FlooraEvaluator(MODEL_PATH)
    return _evaluator


@app.get("/health")
def health():
    return {"ok": True, "model_configured": bool(MODEL_PATH)}


@app.post("/v1/generate", response_model=GenerateResponse)
def generate(
    body: GenerateRequest,
    authorization: Optional[str] = Header(default=None),
):
    _check_auth(authorization)
    evaluator = _load_evaluator()
    if evaluator is None:
        raise HTTPException(
            status_code=503,
            detail="FLOORA_MODEL_PATH not set. See docker/floora/README.md.",
        )
    result = evaluator.run_inference(body.prompt, max_new_tokens=body.max_new_tokens)
    full_text = result if isinstance(result, str) else str(result)
    return GenerateResponse(dsl=full_text, full_text=full_text)