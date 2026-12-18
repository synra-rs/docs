import { existsSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = join(dirname(fileURLToPath(import.meta.url)), '..')

/** Section directories that must exist in both languages. */
const SECTIONS = ['guide', 'plugins', 'reference'] as const

interface PagePair {
  en: string
  zh: string | null
}

/** Reads a `key: value` pair out of YAML frontmatter, without a YAML dependency. */
export function frontmatter(text: string): Record<string, string> {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!match)
    return {}

  const out: Record<string, string> = {}
  for (const line of match[1].split(/\r?\n/)) {
    // A literal space after the colon rather than `\s*`: the two would overlap (`.*` can also
    // match spaces), which is what makes a regex backtrack, and `frontmatter` is called on every
    // page. No space means no value.
    const kv = line.match(/^([A-Z][\w-]*): (.*)$/i)
    if (kv)
      out[kv[1]] = kv[2].trim()
  }
  return out
}

/** Every page that exists in both halves, plus any that do not. */
export function collect(): PagePair[] {
  const out: PagePair[] = []

  for (const section of SECTIONS) {
    const enDir = join(root, section)
    if (!existsSync(enDir))
      continue

    for (const name of readdirSync(enDir)) {
      if (!name.endsWith('.md'))
        continue
      const zhPath = join(root, 'zh', section, name)
      out.push({ en: `${section}/${name}`, zh: existsSync(zhPath) ? `zh/${section}/${name}` : null })
    }
  }

  return out
}
