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

function splitColors(text: string): string[] {
  return text
    .split(/\s*(?:,|\band\b)\s*/i)
    .map((part) => part.replace(/^colou?rs?:\s*/i, '').trim())
    .filter((part) => part.length > 0 && part.length < 40 && !JUNK.test(part))
}

/** Pull available color variants from BridalLive Description / Long Description. */
export function parseVariantColors(
  description: string,
  longDescription: string,
  chosenColor: string,
): string[] {
  const source = [description, longDescription].filter(Boolean).join(' | ')
  if (!source) {
    return chosenColor && !JUNK.test(chosenColor) ? [chosenColor] : []
  }

  const colorsMatch = source.match(/colou?rs?:\s*([^|]+)/i)
  const chunk = colorsMatch?.[1] ?? (longDescription || description)
  const parsed = splitColors(chunk)
  if (parsed.length) return unique(parsed)
  return chosenColor && !JUNK.test(chosenColor) ? [chosenColor] : []
}
