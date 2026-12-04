// Copies the front of the Paragraph compiler (lexer, parser, checker) and its standard library into
// src/features/paragraph/compiler/, where the playground runs them in the browser.
//
//   node scripts/sync-paragraph.mjs [path to the paragraph repository]
//
// By default the repository is ../mpackages/paragraph (next to this app).
import { copyFileSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

const app = resolve(import.meta.dirname, '..')
const repo = resolve(process.argv[2] ?? join(app, '..', 'mpackages', 'paragraph'))
const out = join(app, 'src', 'features', 'paragraph', 'compiler')
mkdirSync(out, { recursive: true })
for (const file of ['lexer.js', 'parser.js', 'checker.js', 'errors.js', 'french.js']) copyFileSync(join(repo, 'src', file), join(out, file))
copyFileSync(join(repo, 'src', 'library', 'core.parag'), join(out, 'core.parag'))
console.log(`copied the Paragraph compiler from ${repo}`)
