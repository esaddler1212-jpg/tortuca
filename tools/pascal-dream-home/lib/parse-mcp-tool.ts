type TextBlock = { type: 'text'; text: string }

export function parseMcpToolPayload(content: unknown): Record<string, unknown> {
  if (!Array.isArray(content)) return {}
  for (const block of content) {
    if (!block || typeof block !== 'object') continue
    const text = (block as TextBlock).text
    if (typeof text !== 'string') continue
    try {
      const parsed = JSON.parse(text) as unknown
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>
      }
    } catch {
      // Some errors return plain text
      return { message: text }
    }
  }
  return {}
}

export function mcpToolErrorMessage(content: unknown, fallback = 'Pascal MCP tool failed'): string {
  const payload = parseMcpToolPayload(content)
  if (typeof payload.message === 'string') return payload.message
  if (typeof payload.error === 'object' && payload.error) {
    const err = payload.error as Record<string, unknown>
    if (typeof err.message === 'string') return err.message
    if (typeof err.code === 'string') return err.code
  }
  if (Array.isArray(content)) {
    const texts = content
      .filter((b): b is TextBlock => !!b && typeof b === 'object' && (b as TextBlock).type === 'text')
      .map((b) => b.text)
    if (texts.length) return texts.join('\n')
  }
  return fallback
}

export function absoluteEditorUrl(editorUrl: unknown): string | null {
  if (typeof editorUrl !== 'string' || !editorUrl) return null
  if (editorUrl.startsWith('http://') || editorUrl.startsWith('https://')) return editorUrl
  const base = process.env.PASCAL_PUBLIC_URL ?? 'https://editor.pascal.app'
  return `${base.replace(/\/$/, '')}${editorUrl.startsWith('/') ? '' : '/'}${editorUrl}`
}