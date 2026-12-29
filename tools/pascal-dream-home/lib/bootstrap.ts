import { type AnyNodeDefinition, nodeRegistry, registerNode } from '@pascal-app/core'
import { renderPlugin } from '@pascal-app/nodes/render'
import { configureViewer } from '@pascal-app/viewer'

configureViewer({
  assetsBaseUrl: process.env.NEXT_PUBLIC_ASSETS_CDN_URL ?? 'https://editor.pascal.app',
  storageUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
})

let builtinsLoaded = false

export function loadBuiltins(): void {
  if (builtinsLoaded) return
  builtinsLoaded = true
  for (const def of renderPlugin.nodes ?? []) {
    registerNode(def as AnyNodeDefinition)
  }
  if (typeof console !== 'undefined') {
    const kinds = Array.from(nodeRegistry.entries(), ([k]) => k)
    console.info(`[dream-home] Pascal registry: ${renderPlugin.id} (${kinds.length} node kinds)`)
  }
}

loadBuiltins()
