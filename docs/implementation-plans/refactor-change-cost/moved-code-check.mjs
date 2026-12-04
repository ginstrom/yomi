#!/usr/bin/env node
// R1's check that code moved out of scripts/simulate.ts is unchanged.
// Usage (from the repository root): node docs/implementation-plans/refactor-change-cost/moved-code-check.mjs <base-commit>
// Compares every top-level declaration of scripts/simulate.ts at <base-commit> with the declaration of the same
// name now in scripts/simulate.ts or scripts/campaign/*.ts: its text (a leading `export ` ignored) and the
// comments before it (the base's must end the new ones, so a new file header may precede them).
// Prints each difference, each declaration lost, duplicated or new, and exits 1 if there is any.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const ts = createRequire(import.meta.url)(process.cwd() + '/node_modules/typescript')

const base = process.argv[2]
if (!base) throw new Error('usage: moved-code-check.mjs <base-commit>')

function declarations(file, text) {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
  const out = []
  for (const st of sf.statements) {
    let names = []
    if (ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st) || ts.isInterfaceDeclaration(st) || ts.isTypeAliasDeclaration(st)) names = [st.name?.text]
    else if (ts.isVariableStatement(st)) names = st.declarationList.declarations.map((d) => d.name.getText(sf))
    if (!names.length) continue
    const body = st.getText(sf).replace(/^export /, '')
    const comments = (ts.getLeadingCommentRanges(text, st.getFullStart()) ?? []).map((r) => text.slice(r.pos, r.end))
    out.push({ key: names.join(','), file, body, comments })
  }
  return out
}

const before = declarations('scripts/simulate.ts@base', execFileSync('git', ['show', `${base}:scripts/simulate.ts`], { encoding: 'utf8' }))
const files = ['scripts/simulate.ts', ...(existsSync('scripts/campaign') ? readdirSync('scripts/campaign').filter((f) => f.endsWith('.ts')).map((f) => `scripts/campaign/${f}`) : [])]
const after = files.flatMap((f) => declarations(f, readFileSync(f, 'utf8')))
const byKey = new Map()
for (const d of after) byKey.set(d.key, [...(byKey.get(d.key) ?? []), d])

let problems = 0
const report = (line) => { problems++; console.log(line) }
for (const d of before) {
  const found = byKey.get(d.key) ?? []
  if (found.length === 0) { report(`lost: ${d.key}`); continue }
  if (found.length > 1) report(`duplicated: ${d.key} in ${found.map((f) => f.file).join(', ')}`)
  const now = found[0]
  if (now.body !== d.body) report(`changed: ${d.key} (${now.file})`)
  const tail = now.comments.slice(now.comments.length - d.comments.length)
  if (d.comments.length > now.comments.length || tail.join('\n') !== d.comments.join('\n')) report(`comment changed: ${d.key} (${now.file})`)
}
const known = new Set(before.map((d) => d.key))
for (const d of after) if (!known.has(d.key)) report(`new: ${d.key} (${d.file})`)
console.log(problems ? `${problems} problem(s)` : `ok: ${before.length} declarations unchanged across ${files.length} files`)
process.exit(problems ? 1 : 0)
