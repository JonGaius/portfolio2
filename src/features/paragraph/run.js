// Runs a Paragraph program in the browser: the lexer, the parser and the checker of the real compiler
// (copied in ./compiler by scripts/sync-paragraph.mjs), then ./interpreter.js instead of the assembler.
import { tokenize } from './compiler/lexer.js'
export { KEYWORDS, TYPES, LIBRARY } from './compiler/lexer.js'
export { FRENCH } from './compiler/french.js'
import { parse } from './compiler/parser.js'
import { check } from './compiler/checker.js'
import { ParagraphError, formatError } from './compiler/errors.js'
import { languageOf, frenchMessage } from './compiler/french.js'
import { interpret, NotHere } from './interpreter.js'

/** Calls `visit` on every node (object with a line) of a tree. */
function walk(node, visit) {
  if (Array.isArray(node)) {
    for (const item of node) walk(item, visit)
    return
  }
  if (!node || typeof node !== 'object') return
  if (typeof node.line === 'number') visit(node)
  for (const key of Object.keys(node)) {
    const child = node[key]
    if (child && typeof child === 'object') walk(child, visit)
  }
}

/**
 * The standard library (core.parag) linked to the program, as src/modules.js does: its functions are
 * renamed core.max…, and every public name is an alias. "use" needs files: not here.
 */
function link(ast, coreSource) {
  for (const node of ast.body) {
    if (node.type === 'Use') throw new NotHere(`line ${node.line}: "use" reads other files, which the playground does not have: install Paragraph to try it`)
  }
  const tree = parse(tokenize(coreSource))
  walk(tree, (node) => {
    if (!node.file) node.file = 'core.parag'
  })
  const functions = new Set(tree.body.filter((n) => n.type === 'Define').map((n) => n.name))
  const defs = tree.body.filter((n) => ['Define', 'Constant', 'ClassDef', 'ChoiceDef'].includes(n.type))
  for (const def of defs) {
    walk(def, (node) => {
      if (node.type === 'Call' && functions.has(node.name)) node.name = `core.${node.name}`
    })
  }
  const aliases = []
  for (const def of defs) {
    if (def.type === 'Define' || def.type === 'Constant') {
      if (def.exported) aliases.push([def.name, `core.${def.name}`])
      def.name = `core.${def.name}`
    }
    def.module = 'core'
  }
  ast.body = [...defs, ...ast.body]
  ast.modules = ['core']
  ast.aliases = aliases
  return ast
}

/**
 * @param {string} source
 * @param {{ file?: string, core: string, maxSteps?: number, write: (stream: 'out' | 'err', text: string) => void }} options
 * @returns {{ status: number, warnings: string[] }}
 */
export function runParagraph(source, options) {
  const file = options.file ?? 'main.parag'
  let checked
  try {
    const ast = link(parse(tokenize(source)), options.core)
    checked = check(ast, { file, exists: () => false })
  } catch (error) {
    if (error instanceof NotHere) {
      options.write('note', `${error.message}\n`)
      return { status: 2, warnings: [] }
    }
    if (!(error instanceof ParagraphError)) throw error
    if (languageOf(source) === 'fr') {
      for (const e of [error, ...(error.others ?? [])]) e.message = frenchMessage(e.message)
    }
    options.write('err', `${formatError(error, source, file)}\n`)
    return { status: 1, warnings: [] }
  }
  for (const warning of checked.warnings) options.write('err', `hum: ${warning}\n`)
  try {
    return { status: interpret(checked, { file, write: options.write, maxSteps: options.maxSteps }), warnings: checked.warnings }
  } catch (error) {
    if (error instanceof NotHere) {
      options.write('note', `${error.message}\n`)
      return { status: 2, warnings: checked.warnings }
    }
    throw error
  }
}
