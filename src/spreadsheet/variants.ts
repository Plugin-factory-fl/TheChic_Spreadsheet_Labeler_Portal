const JUNK = /^(sale\s*now|several\s*colou?rs?|0|-|—)$/i

function unique(values: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const value of values) {
    const key = value.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(value)
  }
  return out
}

function tidy(part: string): string {
  return part.replace(/^colou?rs?:\s*/i, '').replace(/\s+/g, ' ').trim()
}

function isJunkColor(part: string): boolean {
  const n = tidy(part)
  if (!n || n.length >= 40) return true
  if (JUNK.test(n)) return true
  return /^(sale\s*now)([,\s/]+sale\s*now)*$/i.test(n)
}

function splitColors(text: string): string[] {
  return text
    .split(/\s*(?:,|\band\b)\s*/i)
    .map(tidy)
    .filter((part) => part.length > 0 && !isJunkColor(part))
}

/** Pull available color variants from BridalLive Description / Long Description. */
export function parseVariantColors(
  description: string,
  longDescription: string,
  chosenColor: string,
): string[] {
  const chosen = tidy(chosenColor)
  const fallback = chosen && !isJunkColor(chosen) ? [chosen] : []
  const source = [description, longDescription].filter(Boolean).join(' | ')
  if (!source) return fallback

  const colorsMatch = source.match(/colou?rs?:\s*([^|]+)/i)
  const chunk = colorsMatch?.[1] ?? (longDescription || description)
  const parsed = splitColors(chunk)
  if (parsed.length) return unique(parsed)
  return fallback
}
