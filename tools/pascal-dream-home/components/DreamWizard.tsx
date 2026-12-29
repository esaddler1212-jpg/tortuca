'use client'

import { Download, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { generateDreamScene } from '@/lib/generate-dream-scene'
import {
  DEFAULT_BRIEF,
  type DreamBrief,
  type DreamStyle,
  PROPERTY_COPY,
  type PropertyType,
} from '@/lib/types'
import { applyPropertyType } from '@/lib/property-type'
import { ArchitectPanel } from './ArchitectPanel'
import { DreamPreview } from './DreamPreview'
import { FlooraPanel } from './FlooraPanel'
import { OpenPlanHandoffPanel } from './OpenPlanHandoffPanel'
import { PropertyTypePicker } from './PropertyTypePicker'

const STYLES: { id: DreamStyle; label: string }[] = [
  { id: 'modern', label: 'Modern' },
  { id: 'craftsman', label: 'Craftsman' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'coastal', label: 'Coastal' },
  { id: 'farmhouse', label: 'Farmhouse' },
  { id: 'industrial', label: 'Industrial' },
]

type Step = 'type' | 'brief' | 'preview'

export default function DreamWizard() {
  const [step, setStep] = useState<Step>('type')
  const [brief, setBrief] = useState<DreamBrief>(DEFAULT_BRIEF)

  const sceneGraph = useMemo(() => generateDreamScene(brief), [brief])

  function selectType(propertyType: PropertyType) {
    setBrief((b) => applyPropertyType(b, propertyType))
    setStep('brief')
  }

  function changePropertyType(propertyType: PropertyType, preserveFieldTuning: boolean) {
    setBrief((b) => applyPropertyType(b, propertyType, { preserveFieldTuning }))
  }

  function downloadScene() {
    const payload = {
      nodes: sceneGraph.nodes,
      rootNodeIds: sceneGraph.rootNodeIds,
      installedPlugins: [{ id: 'builtin', apiVersion: 1 }],
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    const slug =
      brief.projectName.trim().replace(/\s+/g, '-').toLowerCase() || 'dream-home'
    anchor.download = `${slug}-pascal.json`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10">
      <header className="space-y-2 text-center">
        <p className="font-medium text-indigo-600 text-sm tracking-wide uppercase">
          {step === 'type' ? 'Pascal building wizard' : 'Pascal Dream Home'}
        </p>
        <h1 className="font-semibold text-3xl text-slate-900 tracking-tight sm:text-4xl">
          {step === 'type'
            ? 'Design your space in Pascal'
            : brief.propertyType === 'home'
              ? 'Shape your dream home'
              : brief.propertyType === 'warehouse'
                ? 'Shape your work / live space'
                : `Shape your dream ${PROPERTY_COPY[brief.propertyType].title.toLowerCase()}`}
        </h1>
        <p className="mx-auto max-w-2xl text-slate-600 text-base leading-relaxed">
          Pick a property type, describe what matters, and preview a parametric 3D massing you can
          refine in the full Pascal editor or hand to an AI agent over MCP.
        </p>
      </header>

      {step === 'type' && (
        <PropertyTypePicker
          onChange={(key) => selectType(key)}
          showSelection={false}
          value={brief.propertyType}
          variant="cards"
        />
      )}

      {step === 'brief' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-slate-900 text-xl">Your brief</h2>
              <button
                className="text-indigo-600 text-sm hover:underline"
                onClick={() => setStep('type')}
                type="button"
              >
                Back to property types
              </button>
            </div>
            <PropertyTypePicker
              onChange={(key) => changePropertyType(key, true)}
              value={brief.propertyType}
              variant="compact"
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-slate-700">Project name</span>
              <input
                className="rounded-lg border border-slate-200 px-3 py-2"
                onChange={(e) => setBrief((b) => ({ ...b, projectName: e.target.value }))}
                value={brief.projectName}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-slate-700">Approx. square feet</span>
              <input
                className="rounded-lg border border-slate-200 px-3 py-2"
                min={brief.propertyType === 'warehouse' ? 1200 : 400}
                onChange={(e) =>
                  setBrief((b) => ({
                    ...b,
                    squareFeet: Number.parseInt(e.target.value, 10) || b.squareFeet,
                  }))
                }
                step={100}
                type="number"
                value={brief.squareFeet}
              />
            </label>
            {(brief.propertyType !== 'warehouse' || PROPERTY_COPY.warehouse.maxBedrooms > 0) && (
              <>
                <label className="flex flex-col gap-1.5 text-sm">
                  <span className="font-medium text-slate-700">
                    {brief.propertyType === 'warehouse' ? 'Bedrooms (living quarter)' : 'Bedrooms'}
                  </span>
                  <input
                    className="rounded-lg border border-slate-200 px-3 py-2"
                    max={PROPERTY_COPY[brief.propertyType].maxBedrooms}
                    min={0}
                    onChange={(e) =>
                      setBrief((b) => ({
                        ...b,
                        bedrooms: Number.parseInt(e.target.value, 10) || 0,
                      }))
                    }
                    type="number"
                    value={brief.bedrooms}
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm">
                  <span className="font-medium text-slate-700">Bathrooms</span>
                  <input
                    className="rounded-lg border border-slate-200 px-3 py-2"
                    max={6}
                    min={1}
                    onChange={(e) =>
                      setBrief((b) => ({
                        ...b,
                        bathrooms: Number.parseInt(e.target.value, 10) || 1,
                      }))
                    }
                    type="number"
                    value={brief.bathrooms}
                  />
                </label>
              </>
            )}
            {brief.propertyType === 'home' && (
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-medium text-slate-700">Stories</span>
                <select
                  className="rounded-lg border border-slate-200 px-3 py-2"
                  onChange={(e) =>
                    setBrief((b) => ({ ...b, stories: Number.parseInt(e.target.value, 10) || 1 }))
                  }
                  value={brief.stories}
                >
                  <option value={1}>Single story</option>
                  <option value={2}>Two story</option>
                  <option value={3}>Three story</option>
                </select>
              </label>
            )}
            <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
              <span className="font-medium text-slate-700">Style</span>
              <div className="flex flex-wrap gap-2">
                {STYLES.map((style) => (
                  <button
                    className={[
                      'rounded-full border px-3 py-1.5 text-sm transition',
                      brief.style === style.id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300',
                    ].join(' ')}
                    key={style.id}
                    onClick={() => setBrief((b) => ({ ...b, style: style.id }))}
                    type="button"
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </label>
            <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
              <span className="font-medium text-slate-700">Must-haves (optional)</span>
              <textarea
                className="min-h-[88px] rounded-lg border border-slate-200 px-3 py-2"
                onChange={(e) => setBrief((b) => ({ ...b, mustHaves: e.target.value }))}
                placeholder={
                  brief.propertyType === 'warehouse'
                    ? 'e.g. 12 ft roll-up to yard, mezzanine later, kiln vent, ADA bath…'
                    : 'e.g. walk-in closet, double-height entry, south-facing studio…'
                }
                value={brief.mustHaves}
              />
            </label>
          </div>
          <div className="mt-8 flex flex-wrap justify-end gap-3">
            <button
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 font-medium text-sm text-white shadow-sm transition hover:bg-indigo-700"
              onClick={() => setStep('preview')}
              type="button"
            >
              <Sparkles className="size-4" />
              Generate 3D preview
            </button>
          </div>
        </section>
      )}

      {step === 'preview' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-3">
              <h2 className="font-semibold text-slate-900 text-xl">{brief.projectName}</h2>
              <PropertyTypePicker
                onChange={(key) => changePropertyType(key, true)}
                value={brief.propertyType}
                variant="compact"
              />
              <p className="text-slate-600 text-sm">
                ~{brief.squareFeet.toLocaleString()} ft² · {brief.style}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-slate-700 text-sm hover:bg-slate-50"
                onClick={() => setStep('brief')}
                type="button"
              >
                Edit brief
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-slate-700 text-sm hover:bg-slate-50"
                onClick={downloadScene}
                type="button"
              >
                <Download className="size-4" />
                Download Pascal JSON
              </button>
            </div>
          </div>
          <DreamPreview sceneGraph={sceneGraph} />
          <FlooraPanel brief={brief} sceneGraph={sceneGraph} />
          <OpenPlanHandoffPanel brief={brief} sceneGraph={sceneGraph} />
          <ArchitectPanel brief={brief} sceneGraph={sceneGraph} />
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 text-sm leading-relaxed">
            <strong className="font-medium text-slate-900">Other paths:</strong> openPlan3D JSON for
            the free editor fork, FLOORA DSL when your worker is set, Pascal JSON for{' '}
            <code className="rounded bg-white px-1 py-0.5 text-xs">Load Build</code>, or optional
            Architect when <code className="rounded bg-white px-1 py-0.5 text-xs">PASCAL_API_KEY</code>{' '}
            is configured.
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white/80 px-5 py-4 text-sm text-slate-700 leading-relaxed shadow-sm">
        <h2 className="font-semibold text-slate-900">What we are borrowing next</h2>
        <p className="mt-1 text-slate-600">
          Short list from other tools we are tracking in{' '}
          <code className="rounded bg-slate-100 px-1 text-xs">docs/ROADMAP.md</code>.
        </p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>
            <strong className="font-medium text-slate-800">Pascal Architect</strong> — hosted generative
            handoff from the preview step (needs <code className="rounded bg-slate-100 px-1 text-xs">PASCAL_API_KEY</code>).
          </li>
          <li>
            <strong className="font-medium text-slate-800">Plancio-style chat brief</strong> — describe
            the space in plain language in-wizard.
          </li>
          <li>
            <strong className="font-medium text-slate-800">Luw.ai-style validation</strong> — door-swing
            and clearance checks after generate.
          </li>
          <li>
            <strong className="font-medium text-slate-800">openPlan3D fork</strong> — handoff JSON on
            preview; long-term main editor (MIT).
          </li>
          <li>
            <strong className="font-medium text-slate-800">FLOORA DSL → massing</strong> — apply
            generated layouts back into the wizard scene.
          </li>
          <li>
            <strong className="font-medium text-slate-800">Live-work tuning</strong> — dimension overlays
            between studio and living quarter (not rack or inventory math).
          </li>
        </ul>
      </section>
    </div>
  )
}
