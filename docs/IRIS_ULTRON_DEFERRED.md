# Iris Ultron add-ons — deferred (list C)

Items we **did not** ship in the PWA or sidecar. Kept as explicit non-goals.

| Item | Source | Reason |
|------|--------|--------|
| Prometheus / runtime Python synthesis | AbuZar | Hot-load code conflicts with guardrails + review |
| Ghost Pilot / full computer control | AbuZar | Unsafe; wrong trust surface |
| Gesture control (webcam) | AbuZar | Hardware-specific; low ROI on Iris PWA |
| Meeting recording + WAV archive | AbuZar | Consent + PII; keep `prepare_meeting` only |
| Public ModelScope 80k+ skill catalog in app | ModelScope | AGENTS.md — no marketplace in PWA |
| MCU voice DSP warp | AbuZar Deep-Vocal | IRIS sonic identity is JARVIS/FRIDAY |
| SFT / Trajectory self-training loop | ModelScope | VPS/Twinkle project, not voice v1 |
| Three.js Ultron orb default | SAGAR / AbuZar | Optional WebGL tier per `IRIS_PERSONA_UI.md` |
| LAN port scanner / BLE airspace | AbuZar | Offensive tooling — not fleet-default |
| iOS-hosted Ultron server | — | iPhones are clients only (`IRIS_FLEET_AND_GOALS_OPTIMIZATION.md`) |