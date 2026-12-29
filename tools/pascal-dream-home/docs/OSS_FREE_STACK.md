# Open-source path: free service + 3D preview

How to run **Pascal Dream Home** (or a fork) as a **$0 hosted** product: no Pascal Architect API key, no per-turn credits, preview works on more browsers.

## Executive recommendation

| Layer | Pick | Why |
|-------|------|-----|
| **Whole-product clone** | [laanlabs/openPlan3D](https://github.com/laanlabs/openPlan3D) (MIT) | Already a free 2D/3D floor-plan app in the browser (Three.js, JSON export, walkthrough). Closest to “RoomSketcher but OSS.” |
| **Embeddable engine (stay Next.js)** | [areaform/areaform](https://github.com/areaform/areaform) (MIT packages) | Document model + `@areaform/render-3d` (Three.js) + optional MCP — similar wedge to Pascal, npm-friendly. |
| **AI layout (optional server)** | [AutodeskAILab/floora](https://github.com/AutodeskAILab/floora) (Apache-2.0) | HF models `ADSKAILab/floora-0.6b` / `1.7b`; text → floor-plan DSL; self-host on your GPU/CPU. |
| **Research / 2D-only gen** | DiffPlanner, CE2EPlan, GSDiff, TLC-PLAN | Academic RPLAN pipelines; vector floor plans; heavier ops; GPU training optional if you use released weights. |
| **3D preview (this repo, now)** | **WebGL massing tab** + optional Pascal WebGPU | Shipped: `SimpleMassingPreview` (Three.js). Pascal `@pascal-app/viewer` stays optional for BIM-grade preview. |
| **BIM / IFC import later** | [IFC-Lite](https://ifclite.dev/docs/) (MPL-2.0) or [Open BIM Suite](https://github.com/OpenAEC-Foundation/open-bim-suite) (LGPL) | When you need IFC, not for first wizard slice. |

**Pascal Editor** ([pascalorg/editor](https://github.com/pascalorg/editor), MIT) is already open source; cost today is **hosted Architect + GPU**, not the npm viewer packages.

## “Completely free service” architecture

```mermaid
flowchart LR
  subgraph browser [Browser - no account]
    W[Wizard brief]
    P[Procedural massing]
    GL[WebGL preview]
    DL[JSON download]
  end
  subgraph optional [Optional self-host - $0 software]
    F[FLOORA inference]
    OP[OpenPlan3D embed]
  end
  W --> P
  P --> GL
  P --> DL
  W -.->|brief text| F
  F -.->|vector plan JSON| P
```

**Tier 0 (default, free forever):** Keep `generateDreamScene()` + WebGL massing + JSON export. No external APIs.

**Tier 1 (free software, your infra):** Small GPU worker (or CPU with `floora-0.6b`) that returns plan JSON; wizard imports into massing or OpenPlan3D interchange.

**Tier 2 (fork):** Replace wizard UI with OpenPlan3D embedded or link-out with shared JSON schema (`docs/ROADMAP.md` OpenPlan3D row).

Remove or demote **Pascal Architect** to “optional paid upgrade” when Tier 1 is live.

## Clone candidates (detail)

### 1. openPlan3D — best full-app clone (MIT)

- **Repo:** https://github.com/laanlabs/openPlan3D  
- **Live:** https://app.openplan3d.com/  
- **Stack:** SvelteKit + Three.js + TypeScript  
- **Fit:** Matches roadmap (no account, JSON, DXF/PDF exports).  
- **Integration:** Fork → rebrand → host on Netlify; or iframe/embed `app` and pass interchange JSON from our wizard.  
- **Hygiene:** Run [MAYA Sentinel](https://github.com/MAYA-Platform/MAYA-Sentinel) before `npm ci` per Tortuca `AGENTS.md`.

### 2. Areaform — best npm engine (MIT)

- **Packages:** `@areaform/core`, `@areaform/render-3d`, `@areaform/view`, `@areaform/mcp`  
- **Fit:** Work/live, retail, office shells; MCP for agents without Pascal hosted.  
- **Cost:** Self-host MCP + static app only.

### 3. FLOORA — best OSS **generative model** (Apache-2.0)

- **Repo:** https://github.com/AutodeskAILab/floora  
- **Models:** Hugging Face `ADSKAILab/floora-0.6b` (smaller, CPU-friendly), `floora-1.7b`  
- **Run:** `uv run python run_inference.py --model_name_or_path ADSKAILab/floora-0.6b`  
- **Fit:** Replace `ask_architect` with a Netlify **background function** or small VPS endpoint; map DSL output → walls/zones (new adapter).  
- **Not in-browser:** Model runs server-side; browser stays free client.

### 4. Floor-plan diffusion (research)

| Project | License | Output |
|---------|---------|--------|
| [DiffPlanner](https://github.com/shidong-wang/DiffPlanner) | Check repo | Vector RPLAN |
| [CE2EPlan](https://github.com/shidong-wang/CE2EPlan) | Check repo | Controllable vector |
| [GSDiff](https://github.com/sizhehu/gsdiff) | GPL-3.0 | Graph diffusion |
| [TLC-PLAN](https://github.com/rosolose/TLC-PLAN) | Other | Eurographics 2026 SOTA |

Use when you have ML ops; FLOORA is the pragmatic first server model.

### 5. 3D preview libraries

| Library | License | WebGPU | WebGL | Notes |
|---------|---------|--------|-------|-------|
| **Three.js** (current massing tab) | MIT | Via renderer | Yes | Works on SwiftShader more often than Pascal WebGPU viewer. |
| **openPlan3D** built-in | MIT | No | Yes | Full furnish + walkthrough. |
| **@areaform/render-3d** | MIT | No | Yes | Space document from Areaform core. |
| **@pascal-app/viewer** | MIT | Yes | No | Richest BIM preview; GPU required. |
| **@bimworks/viewer3d-auto** | Check package | Fallback | Yes | IFC-focused. |
| **xeokit-sdk** | AGPL-3.0 | No | Yes | Strong IFC; license viral for SaaS. |

## Suggested sequencing (Tortuca)

1. **Shipped:** WebGL massing tab; **openPlan3D handoff v1** export on preview (`lib/to-openplan-handoff.ts`); **FLOORA proxy** `POST /api/floora/generate` + preview **Generate layout** when `FLOORA_INFERENCE_URL` is set (`docker/floora/README.md`).  
2. **Next:** Fork `laanlabs/openPlan3D` into `tools/openplan3d` and deploy as standalone Netlify site (wizard = thin entry).  
3. **Next:** Map FLOORA DSL → walls/zones (refresh massing after generate).  
4. **Product:** Standalone public Netlify deploy for `tools/pascal-dream-home`; Architect stays optional when `PASCAL_API_KEY` is set.

## Licensing checklist for “free service”

- MIT / Apache-2.0: safe for public SaaS (Apache still needs NOTICE).  
- LGPL (Open BIM Suite): SaaS use allowed; linking rules apply if you modify viewer core.  
- AGPL (xeokit): avoid for multi-tenant hosted unless you open-source the service.  
- GPL (GSDiff): same caution for networked use.

## References

- Existing borrow list: `docs/ROADMAP.md`  
- Usability / current stack: `docs/USABILITY.md`  
- Pascal Architect (paid): `README.md` § Pascal Architect  