# Self-hosted FLOORA 0.6B inference worker

The Dream Home wizard proxies layout generation to this worker via `FLOORA_INFERENCE_URL`.

## Contract

**POST** `{FLOORA_INFERENCE_URL}/v1/generate`

Headers:

- `Content-Type: application/json`
- Optional: `Authorization: Bearer {FLOORA_INFERENCE_SECRET}` (must match server env)

Body:

```json
{
  "prompt": "Architectural brief text…",
  "max_new_tokens": 2048
}
```

Response `200`:

```json
{
  "dsl": "…FLOORA DSL…",
  "full_text": "…raw model output…"
}
```

Errors: JSON `{ "error": "message" }` with appropriate HTTP status.

## Reference worker (`server.py`)

This folder includes a minimal FastAPI stub. On a GPU host with [AutodeskAILab/floora](https://github.com/AutodeskAILab/floora) installed:

```bash
python -m venv .venv && source .venv/bin/activate
pip install fastapi uvicorn
# Follow floora repo for torch + transformers + model download (floora-0.6b on Hugging Face)
export FLOORA_MODEL_PATH=/path/to/floora-0.6b
export FLOORA_API_SECRET=your-shared-secret
uvicorn server:app --host 0.0.0.0 --port 8080
```

Point the Next.js app at:

```env
FLOORA_INFERENCE_URL=http://127.0.0.1:8080
FLOORA_INFERENCE_SECRET=your-shared-secret
```

For production, run the worker on a small GPU VM (Render, Fly.io, etc.) and set the same env vars in Netlify.

## Rate limits

The Next.js proxy applies a light per-IP limit (6 requests / minute). Add your own limits on the worker if the endpoint is public.