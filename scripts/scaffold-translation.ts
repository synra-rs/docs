/**
 * Generates a structurally-mirrored Chinese stub from an English page.
 *
 * Why this exists: `check-structure.ts` requires the two languages to agree on heading levels and
 * order, and on container types and order, whether or not a page has been translated. That rule is
 * what keeps a translation from drifting into a different outline. It also means a stub cannot be a
 * single `# heading` — it has to have the shape of the page it will become.
 *
 * So the stub is generated rather than hand-written: same `##`/`###` in the same order, same
 * containers in the same places, headings translated, body replaced by a note, and
 * `translated: false` in the frontmatter so the checker skips code and table comparison and
 * `check-public-content.ts` reports the page as outstanding.
 *
 * A scaffolding tool for writing translations, not part of the build. Run it, edit what it produced,
 * then delete the `translated: false` line.
 *
 * Usage: esno scripts/scaffold-translation.ts guide/installation.md
 *        esno scripts/scaffold-translation.ts --all-untranslated
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { HEADING_MAP } from './heading-translations'
import { collect, frontmatter, root } from './translation-pages'

/** The note that stands in for a body until someone writes the real thing. */
const STUB_NOTE = [
  '本页正在撰写中。主题已经确定，说明内容尚未发布。',
  '',
  '在它完成之前，它所描述的行为现在就可以访问：',
  '',
  '- 命令行可以查询：`synra --help`',
  '- 内核的契约在 schema 与 `synra-core` 里',
  '- 这里有不清晰的地方，欢迎在 <https://github.com/synra-rs/docs/issues> 提 issue',
].join('\n')

/** Builds the mirror. Reports headings with no translation. */
function build(english: string): { text: string, missing: string[] } {
  const lines = english.split('\n')
  const out: string[] = []
  const missing: string[] = []

  // Frontmatter, with `translated: false` inserted before the closing delimiter.
  const fmEnd = lines.findIndex((line, i) => i > 0 && line.trim() === '---')
  const fm = lines.slice(0, fmEnd + 1)
  fm.splice(fm.length - 1, 0, 'translated: false')
  out.push(...fm, '')

  let index = fmEnd + 1
  let sawH1 = false

  /**
   * Fenced code is skipped wholesale. Without this, a fence carrying a label — ```` ```bash [Arch] ````
   * inside a `code-group` — reads as a level-3 heading, and the mirror picks up structure the
   * English page does not have.
   */
  let inFence = false

  while (index < lines.length) {
    const line = lines[index]

    if (/^\s*```/.test(line)) {
      inFence = !inFence
      index++
      continue
    }

    if (inFence) {
      index++
      continue
    }

    // A literal space after the hashes, not `\s+`: the two overlap with `.*`, which is what makes a
    // regex backtrack. `## heading` is the only form Markdown produces.
    const heading = line.match(/^(#{1,6}) (.*)$/)
    if (heading) {
      const original = heading[2].trim()
      const translated = HEADING_MAP[original]
      if (translated === undefined && heading[1].length <= 3)
        missing.push(original)

      out.push(`${heading[1]} ${translated ?? original}`)

      // The page title gets the stub note. Later headings get nothing: repeating the note under
      // every heading would be noise.
      if (!sawH1) {
        out.push('', STUB_NOTE)
        sawH1 = true
      }

      index++
      continue
    }

    // Containers are mirrored by type so the structure check sees the same sequence. Their bodies
    // are dropped along with the rest of the prose.
    const container = line.match(/^:::\s*(tip|info|warning|danger|details)\b(.*)$/)
    if (container) {
      const [, type, rawLabel] = container
      const label = rawLabel.trim()
      const translated = HEADING_MAP[label] ?? label
      out.push('', `::: ${type} ${translated}`, '待补充。', ':::', '')

      index++
      while (index < lines.length && !/^:::\s*$/.test(lines[index])) index++
      index++
      continue
    }

    index++
  }

  const text = `${out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`
  return { text, missing }
}

/** Every English page whose Chinese side is missing or still flagged. */
function untranslated(): string[] {
  return collect()
    .filter(({ zh }) => !zh || frontmatter(readFileSync(join(root, zh), 'utf8')).translated === 'false')
    .map(({ en }) => en)
}

const args = process.argv.slice(2)
const targets = args.includes('--all-untranslated')
  ? untranslated()
  : args.filter(a => a.endsWith('.md'))

if (!targets.length) {
  console.error('usage: esno scripts/scaffold-translation.ts [--all-untranslated | <page.md> …]')
  process.exit(2)
}

let written = 0
const allMissing = new Set<string>()

for (const target of targets) {
  const enPath = join(root, target)
  if (!existsSync(enPath)) {
    console.error(`${target}: no such English page`)
    process.exitCode = 1
    continue
  }

  const { text, missing } = build(readFileSync(enPath, 'utf8'))
  for (const m of missing) allMissing.add(m)

  const zhPath = join(root, 'zh', target)
  mkdirSync(dirname(zhPath), { recursive: true })
  writeFileSync(zhPath, text)
  written++
  console.log(`zh/${target}`)
}

console.log('-'.repeat(60))
console.log(`${written} stub(s) written`)

if (allMissing.size) {
  console.log('')
  console.log('These headings have no translation in HEADING_MAP and were left in English:')
  for (const m of [...allMissing].sort()) console.log(`  ${m}`)
  console.log('Add them to HEADING_MAP, then run this script again.')
}
