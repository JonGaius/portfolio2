// An interpreter for Paragraph, for the playground of the portfolio.
//
// The real compiler (github.com/JonGaius/paragraph) turns a program into x86-64 assembly. A browser cannot
// run that, so this file runs the tree the checker made, node by node, the way src/codegen.js writes it:
// the checker gives every variable a case (storage), every function a version checked for its types
// (spec.body), every call its values in order (resolvedArgs). What the C runtime does (show a value,
// compare two arrays, the error messages…) is written here again in JavaScript, with the same words.
//
// A value is: a number (int, decimal), a boolean, a string (text, letter), NOTHING, an array, a Map, a
// PObject, a Box (a union that is not "T or nothing"), a Callable (an action, a function as a value).
// The parts of the language that need the computer (files, network, dates, tasks, timers…) stop with a
// message that says to install Paragraph.

export const NOTHING = Symbol('nothing')

class Box {
  constructor(type, value) {
    this.type = type
    this.value = value
  }
}
class PObject {
  constructor(cls, size) {
    this.cls = cls
    this.f = Array.from({ length: size + 1 }, () => 0) // field k at f[k], from 1, as in the runtime
  }
}
/** An action or a function as a value: words[0] is its number, then the copies of what it reads. */
class Callable {
  constructor(words) {
    this.words = words
  }
}
/** A parameter written with "&": the variable of the caller. */
class Ref {
  constructor(get, set) {
    this.get = get
    this.set = set
  }
}

/** An error of the program: "Error at …: " + message (try_it can catch it). */
export class ProgramError extends Error {
  constructor(where, message) {
    super(message)
    this.where = where
  }
}
/** A part of the language this playground does not run. */
export class NotHere extends Error {}
class ReturnSignal {
  constructor(values) {
    this.values = values
  }
}
class LoopSignal {
  constructor(skip) {
    this.skip = skip
  }
}
class QuitSignal {}

// ---------- types ----------

const isText = (t) => t === 'text' || t === 'letter'
function isUnion(t) {
  if (typeof t !== 'string') return false
  if (t === 'anything' || t === 'nothing') return true
  let depth = 0
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '(') depth++
    else if (t[i] === ')') depth--
    else if (depth === 0 && t.startsWith(' or ', i)) return true
  }
  return false
}
function unionParts(t) {
  const parts = []
  let depth = 0
  let start = 0
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '(') depth++
    else if (t[i] === ')') depth--
    else if (depth === 0 && t.startsWith(' or ', i)) {
      parts.push(t.slice(start, i))
      start = i + 4
      i += 3
    }
  }
  parts.push(t.slice(start))
  return parts
}
const unwrap = (t) => (t.startsWith('(') && t.endsWith(')') ? t.slice(1, -1) : t)
const isArray = (t) => typeof t === 'string' && !isUnion(t) && /^(array|List|Set) of /.test(t)
const isMap = (t) => typeof t === 'string' && !isUnion(t) && t.startsWith('map of ')
const elementOf = (t) => unwrap(t.slice(t.indexOf(' of ') + 4))
function mapParts(t) {
  const rest = t.slice('map of '.length)
  // the key is a simple type: the first " to " ends it
  const cut = rest.indexOf(' to ')
  return { key: rest.slice(0, cut), value: unwrap(rest.slice(cut + 4)) }
}
const isCallableType = (t) => typeof t === 'string' && (t.startsWith('action') || t.startsWith('function#'))
const WIDE = new Set(['bigint', 'unsigned bigint', 'exact', 'float'])
const WHOLE = ['tinyint', 'smallint', 'int', 'bigint', 'unsigned tinyint', 'unsigned smallint', 'unsigned int', 'unsigned bigint']
const WHOLE_MIN = [-128, -32768, -2147483648, -9223372036854775808, 0, 0, 0, 0]
const WHOLE_MAX = [127, 32767, 2147483647, 2 ** 63, 255, 65535, 4294967295, 2 ** 64] // the 64-bit ends, as doubles
const WHOLE_RANGES = [
  '-128 to 127',
  '-32768 to 32767',
  'about -2.1 to 2.1 billion',
  'about -9.2 to 9.2 billion billion',
  '0 to 255',
  '0 to 65535',
  '0 to about 4.3 billion',
  '0 to about 18.4 billion billion',
]
/** The type a "kind" of the checker stands for: 0 a number, 1 text, 2 letter, 3 bool, "desc:T". */
function kindType(kind) {
  if (typeof kind === 'string' && kind.startsWith('desc:')) return kind.slice(5)
  return { 1: 'text', 2: 'letter', 3: 'bool' }[kind] ?? 'decimal'
}

// ---------- numbers and texts, written as the C runtime writes them ----------

const stripZeros = (s) => (s.includes('.') ? s.replace(/\.?0+$/, '') : s)

/** printf("%.15g") */
export function fmtG(x) {
  if (Number.isNaN(x)) return 'nan'
  if (!Number.isFinite(x)) return x < 0 ? '-inf' : 'inf'
  if (x === 0) return Object.is(x, -0) ? '-0' : '0'
  const [mantissa, exp] = x.toExponential(14).split('e')
  const e = Number(exp)
  if (e < -4 || e >= 15) return `${stripZeros(mantissa)}e${e < 0 ? '-' : '+'}${String(Math.abs(e)).padStart(2, '0')}`
  return stripZeros(x.toFixed(14 - e))
}

const letters = (s) => Array.from(s)
const letterCount = (s) => letters(s).length
/** strcmp on the letters (code points), as on UTF-8 bytes */
function compareText(a, b) {
  const x = letters(a)
  const y = letters(b)
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    const d = x[i].codePointAt(0) - y[i].codePointAt(0)
    if (d) return d < 0 ? -1 : 1
  }
  return x.length === y.length ? 0 : x.length < y.length ? -1 : 1
}

// ---------- the interpreter ----------

/**
 * Runs a checked program.
 * @param {object} checked  what check() gives: { program, slots, classes, choices, … }
 * @param {{ file: string, write: (stream: 'out' | 'err', text: string) => void, maxSteps?: number }} io
 * @returns {number} the exit code
 */
export function interpret(checked, io) {
  const { program, classes, choices } = checked
  const abilities = checked.abilities ?? new Map()
  const file = io.file
  const out = (text) => io.write('out', `${text}\n`)
  const err = (text) => io.write('err', `${text}\n`)
  const globals = new Map()
  const maxSteps = io.maxSteps ?? 20_000_000
  let steps = 0
  let frame = Array.from({ length: (checked.slots ?? 0) + 1 }, () => 0)
  let depth = 0

  const isClass = (t) => classes.has(t) || abilities.has(t)
  const whereOf = (node) => `Error at ${node.file ?? file}, line ${node.line}, column ${node.column}: `
  const fail = (node, message) => {
    throw new ProgramError(whereOf(node), message)
  }
  const notHere = (what) => {
    throw new NotHere(`${what} needs the real compiler: install Paragraph to try it (github.com/JonGaius/paragraph)`)
  }
  const tick = () => {
    if (++steps > maxSteps) throw new NotHere('the program runs for too long here (an endless loop?)')
  }

  // ----- showing values -----

  function describe(v, t, quoted) {
    if (t === 'text') return quoted ? `"${v}"` : v
    if (t === 'letter') return quoted ? `'${v}'` : v
    if (t === 'bool') return v ? 'true' : 'false'
    if (choices.has(t)) return choices.get(t).values[v]
    if (isUnion(t)) {
      if (v === NOTHING || t === 'nothing') return 'nothing'
      const parts = t === 'anything' ? [] : unionParts(t)
      if (parts.length === 2 && parts[1] === 'nothing') return describe(v, parts[0], quoted)
      return describe(v.value, v.type, quoted)
    }
    if (isCallableType(t)) return 'an action'
    if (isArray(t)) {
      const inside = v.map((item) => describe(item, elementOf(t), true)).join(', ')
      return t.startsWith('List') ? `List(${inside})` : t.startsWith('Set') ? `Set(${inside})` : `[${inside}]`
    }
    if (isMap(t)) {
      const { key, value } = mapParts(t)
      return `{${[...v].map(([k, x]) => `${describe(k, key, true)}: ${describe(x, value, true)}`).join(', ')}}`
    }
    if (isClass(t)) {
      const c = classes.get(v.cls) // what the object really is (a Student shown as a Person)
      const shown = []
      c.fields.forEach((f, k) => {
        if (f.visibility !== 'private') shown.push(`${f.name}: ${describe(v.f[k + 1], f.type, true)}`)
      })
      return `${v.cls}(${shown.join(', ')})`
    }
    if (WIDE.has(t)) notHere(`a number of type ${t}`)
    return fmtG(v)
  }
  /** a value inside a text: "{x}" */
  const toText = (v, t) => (isText(t) ? v : describe(v, t, false))

  // ----- comparing and copying -----

  function equal(a, b, t) {
    if (isText(t)) return a === b
    if (isUnion(t)) {
      if (t === 'nothing') return true
      if (a === NOTHING || b === NOTHING) return a === b
      const parts = t === 'anything' ? [] : unionParts(t)
      if (parts.length === 2 && parts[1] === 'nothing') return equal(a, b, parts[0])
      return a.type === b.type && equal(a.value, b.value, a.type)
    }
    if (isArray(t)) return a.length === b.length && a.every((x, k) => equal(x, b[k], elementOf(t)))
    if (isMap(t)) {
      if (a.size !== b.size) return false
      const { key, value } = mapParts(t)
      const x = [...a]
      const y = [...b]
      return x.every(([k, v], i) => equal(k, y[i][0], key) && equal(v, y[i][1], value))
    }
    if (isClass(t)) {
      if (a === b) return true
      if (a.cls !== b.cls) return false
      return classes.get(a.cls).fields.every((f, k) => equal(a.f[k + 1], b.f[k + 1], f.type))
    }
    return a === b
  }
  const same = (a, b, kind) => (typeof kind === 'string' ? equal(a, b, kindType(kind)) : a === b)
  function compare(a, b, kind) {
    if (kind === 1 || kind === 2) return compareText(a, b)
    const x = Number(a)
    const y = Number(b)
    return x < y ? -1 : x > y ? 1 : 0
  }
  function copyValue(v, t) {
    if (isArray(t)) {
      const inner = elementOf(t)
      return isArray(inner) || isMap(inner) ? v.map((x) => copyValue(x, inner)) : [...v]
    }
    if (isMap(t)) {
      const inner = mapParts(t).value
      return new Map([...v].map(([k, x]) => [k, isArray(inner) || isMap(inner) ? copyValue(x, inner) : x]))
    }
    return v
  }
  const copyIfNeeded = (copy, v, t) => (copy ? copyValue(v, t) : v)
  function copyObject(o) {
    const c = new PObject(o.cls, o.f.length - 1)
    c.f = [...o.f]
    return c
  }

  // ----- positions -----

  const nameOf = (expr, t) => (expr && expr.type === 'Variable' ? expr.name : isMap(t) ? 'the map' : isText(t) ? 'the text' : 'the array')
  function whole(n, node) {
    if (!Number.isInteger(n)) fail(node, `a position must be a whole number, found ${fmtG(n)}`)
    return n
  }
  function indexOf(a, n, node, name, extra = 0) {
    const i = whole(n, node)
    if (i < 1) fail(node, `positions start at 1, found ${i}`)
    if (i > a.length + extra) {
      if (a.length === 0) fail(node, `${name} is empty, there is no item ${i}`)
      fail(node, `${name} has ${a.length} item${a.length === 1 ? '' : 's'}, there is no item ${i}`)
    }
    return i - 1
  }
  function textIndex(s, n, node, name) {
    const i = whole(n, node)
    const size = letterCount(s)
    if (i < 1) fail(node, `positions start at 1, found ${i}`)
    if (i > size) fail(node, `${name} has ${size} letter${size === 1 ? '' : 's'}, there is no letter ${i}`)
    return i - 1
  }
  function slice(items, from, to, node, name, isTextValue) {
    const f = whole(from, node)
    const l = whole(to, node)
    const size = items.length
    if (l === f - 1 && f >= 1 && f <= size + 1) return isTextValue ? '' : []
    const i = isTextValue ? textIndex(items.join(''), from, node, name) : indexOf(items, from, node, name)
    const j = isTextValue ? textIndex(items.join(''), to, node, name) : indexOf(items, to, node, name)
    if (j < i) fail(node, `a part goes from a smaller position to a bigger one, found ${i + 1} to ${j + 1}`)
    const part = items.slice(i, j + 1)
    return isTextValue ? part.join('') : part
  }
  function stableSort(items, cmp) {
    return items
      .map((x, i) => [x, i])
      .sort((a, b) => cmp(a[0], b[0]) || a[1] - b[1])
      .map(([x]) => x)
  }
  function sortArray(a, kind, descending, key = (x) => x) {
    const sorted = stableSort(a, (x, y) => {
      const c = compare(key(x), key(y), kind)
      return descending ? -c : c
    })
    a.splice(0, a.length, ...sorted)
    return a
  }
  function sortByKeys(a, keys, kind, descending) {
    const order = stableSort(
      a.map((_, i) => i),
      (x, y) => {
        const c = compare(keys[x], keys[y], kind)
        return descending ? -c : c
      },
    )
    const items = order.map((i) => a[i])
    a.splice(0, a.length, ...items)
    return a
  }
  function firstN(items, count, fromEnd, node, what) {
    let n = whole(count, node)
    if (n < 0) fail(node, `cannot take ${n} ${what}`)
    if (n > items.length) n = items.length
    return fromEnd ? items.slice(items.length - n) : items.slice(0, n)
  }
  function top(a, count, biggest, kind, node, name, key) {
    const sorted = sortArray([...a], kind, biggest, key)
    if (count === undefined) {
      if (sorted.length === 0) fail(node, `${name} is empty`)
      return sorted[0]
    }
    return firstN(sorted, count, false, node, 'items')
  }
  function checkWhole(x, code, node) {
    if (x !== Math.floor(x)) fail(node, `${fmtG(x)} is not a whole number, it cannot go in ${code === 2 ? 'an' : 'a'} ${WHOLE[code]}`)
    if (x < WHOLE_MIN[code] || x > WHOLE_MAX[code]) {
      fail(node, `${fmtG(x)} does not fit in ${code === 2 || code >= 4 ? 'an' : 'a'} ${WHOLE[code]} (${WHOLE_RANGES[code]})`)
    }
    return x
  }
  function wrapWhole(x, code) {
    const bits = [8, 16, 32, 64, 8, 16, 32, 64][code]
    if (bits === 64) return Math.trunc(x)
    const big = BigInt.asUintN(bits, BigInt(Math.trunc(x)))
    return Number(code >= 4 ? big : BigInt.asIntN(bits, big))
  }

  // ----- variables -----

  function load(storage) {
    switch (storage.kind) {
      case 'env':
        return frame[storage.slot].words[storage.index]
      case 'global':
        return globals.get(storage.label) ?? 0
      case 'ref':
        return frame[storage.slot].get()
      default:
        return frame[storage.slot]
    }
  }
  function store(storage, v) {
    switch (storage.kind) {
      case 'global':
        globals.set(storage.label, v)
        return
      case 'ref':
        frame[storage.slot].set(v)
        return
      case 'env':
        frame[storage.slot].words[storage.index] = v
        return
      default:
        frame[storage.slot] = v
    }
  }
  function refTo(storage) {
    const f = frame
    switch (storage.kind) {
      case 'global':
        return new Ref(
          () => globals.get(storage.label) ?? 0,
          (v) => globals.set(storage.label, v),
        )
      case 'ref':
        return f[storage.slot]
      case 'env':
        return new Ref(
          () => f[storage.slot].words[storage.index],
          (v) => (f[storage.slot].words[storage.index] = v),
        )
      default:
        return new Ref(
          () => f[storage.slot],
          (v) => (f[storage.slot] = v),
        )
    }
  }
  function applyStore(node, v) {
    const plan = node.store
    if (!plan) return v
    if (plan.box) return v === NOTHING ? v : new Box(plan.box, v)
    if (plan.toWide || plan.wideTo || plan.fromWide || plan.scaleExact) notHere('a wide number (bigint, exact)')
    if (plan.check !== undefined) v = plan.wrap ? wrapWhole(v, plan.check) : checkWhole(v, plan.check, node)
    if (plan.toFloat) v = Math.fround(v)
    return v
  }

  // ----- expressions -----

  function ev(node) {
    let v = value(node)
    if (node.toWide || node.wideTo || node.toDouble) notHere('a wide number (bigint, exact)')
    if (node.deepCopy) v = copyValue(v, node.valueType)
    if (node.boxAs && v !== NOTHING) v = new Box(node.boxAs, v)
    return v
  }

  function value(node) {
    switch (node.type) {
      case 'Number':
        if (node.wideValue !== undefined || node.exactScaled) notHere('a wide number (bigint, exact)')
        return node.value
      case 'Boolean':
        return node.value
      case 'Variable': {
        if (node.functionRef) return new Callable([node.callableId])
        const v = load(node.storage)
        return node.unbox ? v.value : v
      }
      case 'Slot':
        return frame[node.slot]
      case 'My': {
        const v = load(node.storage)
        return node.unbox ? v.value : v
      }
      case 'Call':
      case 'MethodCall':
      case 'CallValue':
        return call(node)[0]
      case 'Action':
        if (!node.captures.length) return new Callable([node.actionId])
        return new Callable([node.actionId, ...node.captures.map((c) => copyIfNeeded(c.node.copy, ev(c.node), c.node.valueType))])
      case 'ArrayLiteral':
        return node.items.map(ev)
      case 'MapLiteral': {
        const m = new Map()
        for (const e of node.entries) m.set(ev(e.key), ev(e.value))
        return m
      }
      case 'New':
        if (node.form !== undefined || ['Document', 'File', 'Folder'].includes(node.valueType)) notHere(`new ${node.valueType}`)
        if (/^(List|Set) of /.test(node.valueType)) {
          const a = []
          for (const arg of node.args) {
            const v = ev(arg.value)
            if (!node.valueType.startsWith('Set') || !a.some((x) => same(x, v, node.kind))) a.push(v)
          }
          return a
        }
        return newObject(node)
      case 'Percent':
        return node.value
      case 'Factorial': {
        const x = ev(node.operand)
        if (x < 0 || x !== Math.floor(x)) fail(node, `the factorial needs a whole number, 0 or more, found ${fmtG(x)}`)
        let r = 1
        for (let k = 2; k <= x; k++) r *= k
        return r
      }
      case 'RandomBetween': {
        const a = ev(node.from)
        const b = ev(node.to)
        if (!Number.isInteger(a) || !Number.isInteger(b)) fail(node, `random between needs whole numbers`)
        return a + Math.floor(Math.random() * (b - a + 1))
      }
      case 'RandomDecimal':
        return Math.random()
      case 'As':
        return conversion(node)
      case 'Field': {
        if (node.docField || node.momentField || node.durationField !== undefined) notHere('this field')
        return ev(node.object).f[node.fieldIndex]
      }
      case 'ChoiceValue':
        return node.index
      case 'Index':
        return index(node)
      case 'Library':
        return library(node)
      case 'Each': {
        const c = ev(node.collection)
        const items = isText(node.collectionType) ? letters(c) : [...c]
        const result = []
        for (const item of items) {
          tick()
          store(node.storage, item)
          result.push(ev(node.body))
        }
        return result
      }
      case 'Nothing':
        return NOTHING
      case 'Safe':
        try {
          return ev(node.expression)
        } catch (e) {
          if (e instanceof ProgramError) return NOTHING
          throw e
        }
      case 'AbilityTest':
        return objectCan(ev(node.operand), node.ability)
      case 'TypeTest': {
        const v = ev(node.operand)
        if (node.objectTest) {
          if (abilities.has(node.objectTest)) return objectCan(v, node.objectTest)
          for (let c = v.cls; c; c = classes.get(c).parent) if (c === node.objectTest) return true
          return false
        }
        const t = node.operandType
        const parts = t === 'anything' ? [] : unionParts(t)
        const boxed = !(parts.length === 2 && parts[1] === 'nothing')
        if (node.testType === 'nothing' || !boxed) return node.testType === 'nothing' ? v === NOTHING : v !== NOTHING
        return v !== NOTHING && v.type === node.testType
      }
      case 'TextTest': {
        const s = ev(node.operand)
        return node.test === 'letter' ? /^\p{L}+$/u.test(s) : /^[0-9]+$/.test(s)
      }
      case 'Cut': {
        const a = load(node.targetStorage)
        const name = node.target.name
        if (node.to) {
          const i = indexOf(a, ev(node.from), node, name)
          const j = indexOf(a, ev(node.to), node, name)
          if (j < i) fail(node, `a part goes from a smaller position to a bigger one, found ${i + 1} to ${j + 1}`)
          return a.splice(i, j - i + 1)
        }
        const i = indexOf(a, ev(node.from), node, name)
        return a.splice(i, 1)[0]
      }
      case 'Join': {
        const a = ev(node.array)
        const sep = ev(node.separator)
        return a.map((x) => toText(x, kindType(node.kind))).join(sep)
      }
      case 'Split': {
        const s = ev(node.text)
        const sep = ev(node.separator)
        return sep === '' ? letters(s) : s.split(sep)
      }
      case 'Letter':
        return node.value
      case 'Text': {
        const parts = node.parts.filter((p) => p !== '')
        return parts.map((p) => (typeof p === 'string' ? p : toText(ev(p), p.valueType))).join('')
      }
      case 'Unary': {
        if (node.variableAddress || node.operator === '@') notHere('addresses (unsafe)')
        const v = ev(node.operand)
        if (node.operator === 'empty') {
          const t = node.operandType
          return isMap(t) ? v.size === 0 : isText(t) ? v === '' : v.length === 0
        }
        if (node.operator === 'not') return !v
        return -v
      }
      case 'Binary':
        return binary(node)
      default:
        return notHere(`"${describeNode(node)}"`)
    }
  }

  function describeNode(node) {
    const words = {
      Duration: 'a duration',
      Between: 'dates',
      Ask: '"ask"',
      Task: 'a task (in_background)',
      WaitFor: 'a task',
      TaskDone: 'a task',
      When: '"when … changes"',
      Every: '"every"',
      Read: 'reading a file',
      Get: 'the network ("get")',
      System: 'the values of the system ($…)',
      Exists: 'files',
      Under: 'files and folders',
      Above: 'files and folders',
      LinkTest: 'links',
    }
    return words[node.type] ?? node.type
  }

  function objectCan(o, ability) {
    for (let c = o.cls; c; c = classes.get(c).parent) {
      if ((classes.get(c).node.abilities ?? []).some((a) => a.name === ability)) return true
    }
    return false
  }

  function newObject(node) {
    const info = classes.get(node.className)
    const o = new PObject(node.className, info.fields.length)
    node.inits.forEach((init, i) => {
      if (init.value) {
        let v = ev(init.value)
        v = applyStore(init.value, v)
        o.f[i + 1] = copyIfNeeded(init.copy, v, init.value.valueType)
      } else {
        o.f[i + 1] = zeroValue(init.zero)
      }
    })
    if (node.create) {
      invoke(node.create.spec, [o, ...node.create.args.map((arg) => argument(arg))])
    }
    return o
  }
  function zeroValue(t) {
    if (t === undefined || t === null) return 0
    if (typeof t !== 'string') return t
    if (t === 'text' || t === 'letter') return ''
    if (t === 'bool') return false
    if (isUnion(t)) return NOTHING
    if (isArray(t)) return []
    if (isMap(t)) return new Map()
    return 0
  }

  function index(node) {
    const t = node.collectionType
    const name = nameOf(node.collection, t)
    const c = ev(node.collection)
    if (isMap(t)) {
      const key = ev(node.from)
      const found = findKey(c, key, node.kind)
      if (found === undefined) fail(node, `${name} has no key ${describe(key, kindType(node.kind), true)}`)
      return c.get(found)
    }
    if (isText(t)) {
      const from = ev(node.from)
      if (node.to) return slice(letters(c), from, ev(node.to), node, name, true)
      return letters(c)[textIndex(c, from, node, name)]
    }
    const from = ev(node.from)
    if (node.to) return slice(c, from, ev(node.to), node, name, false)
    return c[indexOf(c, from, node, name)]
  }
  /** the key of a map equal to `key` (a box or an array as a key: by content) */
  function findKey(m, key, kind) {
    if (m.has(key)) return key
    if (typeof kind !== 'string') return undefined
    for (const k of m.keys()) if (same(k, key, kind)) return k
    return undefined
  }
  function mapPut(m, key, v, kind) {
    const found = findKey(m, key, kind)
    m.set(found === undefined ? key : found, v)
  }

  function library(node) {
    const t = node.argType
    const name = nameOf(node.arg, t)
    if (node.where) return whereLoop(node, name)
    const a = () => ev(node.arg)
    switch (node.name) {
      case 'position': {
        const c = a()
        const v = ev(node.value)
        if (node.collection === 'text') {
          const at = c.indexOf(v)
          return at < 0 ? 0 : letterCount(c.slice(0, at)) + 1
        }
        return c.findIndex((x) => same(x, v, node.kind)) + 1
      }
      case 'rounded': {
        const x = a()
        const d = node.digits ? ev(node.digits) : 0
        if (d < 0 || d !== Math.floor(d) || d > 15) fail(node, `round to 0 to 15 digits after the dot, found ${fmtG(d)}`)
        const p = 10 ** d
        return roundHalfAway(x * p) / p
      }
      case 'floor':
        return Math.floor(a())
      case 'ceil':
        return Math.ceil(a())
      case 'abs':
        return Math.abs(a())
      case 'root': {
        const x = a()
        if (x < 0) fail(node, `a negative number has no square root, found ${fmtG(x)}`)
        return Math.sqrt(x)
      }
      case 'code': {
        const s = a()
        if (s === '') fail(node, `${name} is empty: it has no letter`)
        return s.codePointAt(0)
      }
      case 'upper':
        return a().replace(/[a-z]/g, (c) => c.toUpperCase())
      case 'lower':
        return a().replace(/[A-Z]/g, (c) => c.toLowerCase())
      case 'capitalize':
        return a().replace(/^[a-z]/, (c) => c.toUpperCase())
      case 'trim':
        return a().replace(/^[ \t\n\r]+|[ \t\n\r]+$/g, '')
      case 'random': {
        const c = a()
        if (c.length === 0) fail(node, `${name} is empty, there is nothing to pick`)
        return c[Math.floor(Math.random() * c.length)]
      }
      case 'next':
      case 'previous': {
        const c = a()
        const v = ev(node.value)
        const k = c.findIndex((x) => same(x, v, node.kind))
        if (k < 0) fail(node, `${describe(v, kindType(node.kind), true)} is not in ${name}`)
        const n = node.name === 'next' ? k + 1 : k - 1
        if (n < 0 || n >= c.length)
          fail(node, `there is no item ${node.name === 'next' ? 'after' : 'before'} ${describe(v, kindType(node.kind), true)} in ${name}`)
        return c[n]
      }
      case 'size': {
        if (t === 'Document') notHere('documents')
        const c = a()
        return isMap(t) ? c.size : isText(t) ? letterCount(c) : c.length
      }
      case 'first':
      case 'last': {
        const c = a()
        const end = node.name === 'last'
        if (isText(t)) {
          const l = letters(c)
          if (node.count) return firstN(l, ev(node.count), end, node, 'letters').join('')
          if (l.length === 0) fail(node, `${name} is empty, it has no ${node.name} letter`)
          return end ? l[l.length - 1] : l[0]
        }
        if (node.count) return firstN(c, ev(node.count), end, node, 'items')
        if (c.length === 0) fail(node, `${name} is empty, it has no ${node.name} item`)
        return end ? c[c.length - 1] : c[0]
      }
      case 'top':
      case 'bottom': {
        const c = a()
        const biggest = node.name === 'top'
        if (node.keys) {
          const keys = ev(node.keys)
          const order = sortByKeys(
            c.map((_, i) => i),
            keys,
            node.kind,
            biggest,
          )
          const sorted = order.map((i) => c[i])
          const count = node.count ? ev(node.count) : undefined
          if (count === undefined) {
            if (sorted.length === 0) fail(node, `${name} is empty`)
            return sorted[0]
          }
          return firstN(sorted, count, false, node, 'items')
        }
        const key = node.by ? (o) => o.f[node.by.index] : undefined
        return top(c, node.count ? ev(node.count) : undefined, biggest, node.kind, node, name, key)
      }
      case 'sum': {
        if (WIDE.has(elementOf(t))) notHere('a wide number (bigint, exact)')
        return a().reduce((s, x) => s + x, 0)
      }
      case 'average': {
        const c = a()
        if (c.length === 0) fail(node, `${name} is empty, it has no average`)
        return c.reduce((s, x) => s + x, 0) / c.length
      }
      case 'sorted': {
        const c = [...a()]
        if (node.keys) return sortByKeys(c, ev(node.keys), node.kind, false)
        if (node.by) return sortArray(c, node.kind, false, (o) => o.f[node.by.index])
        return sortArray(c, node.kind, false)
      }
      case 'reversed':
        return [...a()].reverse()
      case 'unique': {
        const out = []
        for (const x of a()) if (!out.some((y) => same(x, y, node.kind))) out.push(x)
        return out
      }
      case 'copy': {
        const c = a()
        if (isClass(t)) return copyObject(c)
        return isMap(t) ? new Map(c) : [...c]
      }
      case 'keys':
        if (t === 'Document') notHere('documents')
        return [...a().keys()]
      case 'values':
        if (t === 'Document') notHere('documents')
        return [...a().values()]
      default:
        return notHere(`"${node.name} of"`)
    }
  }
  /** round() in C: halves go away from zero */
  const roundHalfAway = (x) => (x < 0 ? -Math.round(-x) : Math.round(x))

  function whereLoop(node, name) {
    const c = ev(node.arg)
    const items = [...c]
    const order = node.name === 'last' ? [...items.keys()].reverse() : [...items.keys()]
    const all = []
    let count = 0
    for (const k of order) {
      tick()
      frame[node.itSlot] = items[k]
      if (!ev(node.where)) continue
      if (node.name === 'all') all.push(items[k])
      else if (node.name === 'count') count++
      else return items[k]
    }
    if (node.name === 'all') return all
    if (node.name === 'count') return count
    return fail(node, `no item of ${name} matches the condition of "where"`)
  }

  function conversion(node) {
    const from = node.fromType
    const to = node.valueType
    if ((WIDE.has(from) || WIDE.has(to)) && from !== to && to !== 'text') notHere('a wide number (bigint, exact, float)')
    const v = () => ev(node.value)
    switch (node.mode) {
      case 'same':
        return v()
      case 'text':
        return toText(v(), from)
      case 'whole':
        return Math.trunc(v())
      case 'parse_whole':
      case 'parse_number':
      case 'parse_check': {
        const s = v()
        const n = parseNumber(s)
        if (n === undefined) fail(node, `"${s}" is not a number`)
        if ((node.mode === 'parse_whole' || node.mode === 'parse_check') && !Number.isInteger(n)) fail(node, `"${s}" is not a whole number`)
        return node.mode === 'parse_check' ? (node.wrap ? wrapWhole(n, node.code) : checkWhole(n, node.code, node)) : n
      }
      case 'parse_bool': {
        const s = v()
        if (s === 'true') return true
        if (s === 'false') return false
        return fail(node, `"${s}" is not true or false`)
      }
      case 'parse_letter': {
        const s = v()
        if (letterCount(s) !== 1) fail(node, `"${s}" is not one letter`)
        return s
      }
      case 'code_letter': {
        const x = v()
        if (!Number.isInteger(x) || x < 1 || x > 0x10ffff || (x >= 0xd800 && x <= 0xdfff)) fail(node, `${fmtG(x)} is not the code of a letter (1 to 1114111)`)
        return String.fromCodePoint(x)
      }
      case 'hex':
      case 'binary': {
        const x = v()
        if (x !== Math.floor(x)) fail(node, `${fmtG(x)} is not a whole number, it has no ${node.mode === 'binary' ? 'binary' : 'hexadecimal'} writing`)
        const digits = BigInt(Math.abs(x))
          .toString(node.mode === 'hex' ? 16 : 2)
          .toUpperCase()
        return x < 0 ? `-${digits}` : digits
      }
      case 'check': {
        let x = v()
        if (!WHOLE.includes(from)) x = Math.trunc(x)
        return node.wrap ? wrapWhole(x, node.code) : checkWhole(x, node.code, node)
      }
      case 'to_float':
        return Math.fround(v())
      default:
        return notHere(`"as ${to}"`)
    }
  }
  function parseNumber(s) {
    const m = /^ *([+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?|[+-]?(inf|infinity|nan)) *$/i.exec(s)
    return m ? Number(m[1].replace(/^([+-]?)inf(inity)?$/i, '$1Infinity')) : undefined
  }

  function binary(node) {
    const op = node.operator
    if (op === 'and') return ev(node.left) ? ev(node.right) : false
    if (op === 'or') return ev(node.left) ? true : ev(node.right)
    const a = ev(node.left)
    const b = ev(node.right)
    if (node.time || node.durationCompare) notHere('dates and durations')
    const lt = node.left.valueType
    const rt = node.right.valueType
    if (WIDE.has(lt) || WIDE.has(rt) || node.exact) notHere('a wide number (bigint, exact)')
    if (node.nothingTest) {
      const r = (a === NOTHING) === (b === NOTHING)
      return op === '==' ? r : !r
    }
    if (node.addressMath || node.descType === 'address') notHere('addresses (unsafe)')
    if (op === 'starts_with') return a.startsWith(b)
    if (op === 'ends_with') return a.endsWith(b)
    if (op === 'matches') notHere('"matches"')
    if (node.percentOf) return op === '+' ? a * (1 + b) : a * (1 - b)
    if (op === 'contains') {
      if (node.collection === 'text') return a.includes(b)
      if (node.collection === 'map') return findKey(a, b, node.kind) !== undefined
      if (node.collection === 'array') return a.some((x) => same(x, b, node.kind))
      return notHere('documents')
    }
    if (isClass(lt) || isArray(lt) || node.descType === 'Document' || isUnion(node.descType)) {
      if (op === '+') return [...a, ...b]
      const r = equal(a, b, node.descType ?? lt)
      return op === '!=' ? !r : r
    }
    if (isText(lt)) {
      if (op === '+') return a + b
      const c = compareText(a, b)
      return { '==': c === 0, '!=': c !== 0, '<': c < 0, '>': c > 0, '<=': c <= 0, '>=': c >= 0 }[op]
    }
    switch (op) {
      case '+':
        return a + b
      case '-':
        return a - b
      case '*':
        return a * b
      case '/':
        if (b === 0) fail(node, 'cannot divide by zero')
        return a / b
      case 'mod':
        if (b === 0) fail(node, 'cannot use "mod" with zero')
        return a % b
      case '^':
        return a ** b
      case '<':
        return a < b
      case '>':
        return a > b
      case '<=':
        return a <= b
      case '>=':
        return a >= b
      case '==':
        return a === b
      case '!=':
        return a !== b
      case '~': {
        const limit = Math.max(Math.abs(a), Math.abs(b), 1) * 1e-6
        return Math.abs(a - b) <= limit
      }
      default:
        return notHere(`the operator ${op}`)
    }
  }

  // ----- calls -----

  function argument(arg) {
    if (arg.byRef) return refTo(arg.value.storage)
    return copyIfNeeded(arg.copy, ev(arg.value), arg.value.valueType)
  }

  /** f(…), o.f(…), action(…): the results (several for "return a, b") */
  function call(node) {
    let spec = node.spec
    if (node.valueDispatch) {
      const c = ev(node.callee)
      frame[node.calleeSlot] = c
      const found = node.valueDispatch.find((d) => d.id === c.words[0])
      if (!found) fail(node, `${node.name ?? 'the action'} holds an unknown action`)
      spec = found.spec
    }
    if (node.dispatch) {
      const o = ev(node.object)
      frame[node.objectSlot] = o
      const found = node.dispatch.find((d) => d.className === o.cls)
      if (!found) fail(node, `${node.name} has no version for ${o.cls}`)
      spec = found.spec
    }
    return invoke(spec, node.resolvedArgs.map(argument))
  }

  function invoke(spec, args) {
    if (!spec.body) notHere(`"${spec.name}"`)
    if (++depth > 2000) {
      depth = 0
      throw new NotHere('too many calls inside each other here (a function that never stops calling itself?)')
    }
    const saved = frame
    frame = Array.from({ length: (spec.slots ?? args.length) + 1 }, () => 0)
    args.forEach((v, i) => (frame[i] = v))
    try {
      block(spec.body)
      return []
    } catch (e) {
      if (e instanceof ReturnSignal) return e.values
      throw e
    } finally {
      frame = saved
      depth--
    }
  }

  // ----- statements -----

  function block(body) {
    for (const node of body) {
      if (node.type === 'Define' || node.type === 'Description') continue
      statement(node)
    }
  }
  function loopBody(body) {
    try {
      block(body)
    } catch (e) {
      if (e instanceof LoopSignal) {
        if (e.skip) return 'next'
        return 'end'
      }
      throw e
    }
    return 'next'
  }

  function statement(node) {
    tick()
    switch (node.type) {
      case 'Show': {
        if (node.bold || node.color || node.table) notHere('show with a style')
        const v = ev(node.expression)
        out(toText(v, node.expression.valueType))
        return
      }
      case 'Repeat': {
        let left = Math.trunc(ev(node.count))
        while (left > 0) {
          left--
          if (loopBody(node.body) === 'end') break
        }
        return
      }
      case 'While':
        while (Boolean(ev(node.condition)) !== Boolean(node.until)) {
          if (loopBody(node.body) === 'end') break
        }
        return
      case 'ForEach': {
        const start = ev(node.from)
        let end = ev(node.to)
        const step = node.step ? ev(node.step) : 1
        if (step === 0) fail(node.step ?? node, 'the step of a range cannot be zero')
        end += step * 1e-9
        for (let k = 0; ; k++) {
          const v = start + k * step
          frame[node.slot] = v
          if (step > 0 ? v > end : v < end) break
          if (loopBody(node.body) === 'end') break
        }
        return
      }
      case 'ForEachItem': {
        if (node.choiceCount !== undefined) {
          for (let i = 0; i < node.choiceCount; i++) {
            store(node.storage, i)
            if (loopBody(node.body) === 'end') break
          }
          return
        }
        const c = ev(node.collection)
        const items = isText(node.collectionType) ? letters(c) : [...c]
        for (const item of items) {
          store(node.storage, item)
          if (loopBody(node.body) === 'end') break
        }
        return
      }
      case 'EndHere':
        throw new LoopSignal(false)
      case 'Skip':
        throw new LoopSignal(true)
      case 'Hum':
        err(`hum (${file}, line ${node.line}): ${ev(node.message)}`)
        return
      case 'Oops':
        throw new ProgramError(whereOf(node), ev(node.message))
      case 'Check':
        if (!ev(node.condition)) throw new ProgramError(whereOf(node), node.message ? ev(node.message) : `check failed: ${node.text}`)
        return
      case 'TryIt':
        tryIt(node)
        return
      case 'Retry': {
        const tryNode = node.tryNode
        const count = Math.trunc(ev(node.count))
        if (tryNode.retries < count) {
          tryNode.retries++
          throw new RetrySignal(tryNode)
        }
        if (tryNode.anywayBody) block(tryNode.anywayBody)
        throw tryNode.problemError
      }
      case 'Test':
        return
      case 'DependingOn':
        dependingOn(node)
        return
      case 'If': {
        for (const branch of node.branches) {
          if (ev(branch.condition)) {
            block(branch.body)
            return
          }
        }
        if (node.elseBody) block(node.elseBody)
        return
      }
      case 'Assign':
      case 'Constant': {
        let v = ev(node.expression)
        v = applyStore(node.expression, v)
        store(node.storage, copyIfNeeded(node.copy, v, node.expression.valueType))
        return
      }
      case 'Declare':
        for (const d of node.declarations) {
          if (!d.expression) continue
          let v = ev(d.expression)
          v = applyStore(d.expression, v)
          store(d.storage, copyIfNeeded(d.copy, v, d.expression.valueType))
        }
        return
      case 'Round': {
        const x = load(node.targetStorage)
        const d = node.digits ? ev(node.digits) : 0
        if (d < 0 || d !== Math.floor(d) || d > 15) fail(node, `round to 0 to 15 digits after the dot, found ${fmtG(d)}`)
        const p = 10 ** d
        let r = roundHalfAway(x * p) / p
        if (node.targetType === 'float') r = Math.fround(r)
        store(node.targetStorage, r)
        return
      }
      case 'Shuffle': {
        const a = node.targetPath ? ev(node.targetPath) : load(node.targetStorage)
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1))
          ;[a[i], a[j]] = [a[j], a[i]]
        }
        return
      }
      case 'Swap': {
        const a = ev(node.a)
        const b = ev(node.b)
        storeInto(node.a, b)
        storeInto(node.b, a)
        return
      }
      case 'Convert':
        store(node.storage, conversion(node.as))
        return
      case 'Quit':
        if (node.message) out(toText(ev(node.message), node.message.valueType))
        throw new QuitSignal()
      case 'HasAssign':
        store(node.storage, ev(node.expression))
        return
      case 'FieldAssign': {
        if (node.document) notHere('documents')
        let v = ev(node.expression)
        v = applyStore(node.expression, v)
        v = copyIfNeeded(node.copy, v, node.expression.valueType)
        ev(node.target.object).f[node.target.fieldIndex] = v
        return
      }
      case 'ClassDef':
        if (node.kind === 'object') store(node.storage, ev(node.newNode))
        return
      case 'ChoiceDef':
      case 'AbilityDef':
      case 'Bof':
      case 'Authorize':
      case 'Use':
        return
      case 'Take':
        node.assigns.forEach(statement)
        return
      case 'MultiAssign': {
        const values = call(node.expression)
        node.names.forEach((_, i) => store(node.storages[i], values[i]))
        return
      }
      case 'CallStatement':
        call(node.call)
        return
      case 'Add':
      case 'Remove':
      case 'RemovePick':
      case 'Replace':
      case 'Put':
      case 'IndexAssign':
      case 'Clear':
      case 'Reverse':
      case 'Sort':
      case 'Truncate':
        collectionStatement(node)
        return
      case 'Return':
        throw new ReturnSignal(node.values.map(ev))
      case 'DoIt':
        call(node.call)
        return
      default:
        notHere(`"${statementWord(node)}"`)
    }
  }

  function statementWord(node) {
    const words = {
      FilePut: 'put … in a file',
      Launch: 'launch',
      Wait: 'wait',
      WaitUntil: 'wait until',
      WaitForStatement: 'wait for',
      BackgroundStatement: 'when / every / in_background',
      Control: 'pause / resume / stop',
      Pause: 'pause',
      Unsafe: 'unsafe',
      Link: 'links (&)',
      Unlink: 'unlink',
      Lock: 'lock',
      Unlock: 'unlock',
      RunTests: 'test',
    }
    return words[node.type] ?? node.type
  }

  function storeInto(target, v) {
    if (target.type === 'Variable') {
      store(target.storage, v)
      return
    }
    const a = ev(target.collection)
    a[indexOf(a, ev(target.from), target, nameOf(target.collection, target.collectionType))] = v
  }

  function collectionStatement(node) {
    const name = node.target.name
    const target = () => (node.targetPath ? ev(node.targetPath) : load(node.targetStorage))
    switch (node.type) {
      case 'Add': {
        if (node.mode === 'file') notHere('files')
        if (node.mode === 'text') {
          const s = load(node.targetStorage)
          store(node.targetStorage, s + ev(node.value))
          return
        }
        const a = target()
        if (node.mode === 'near') {
          const v = ev(node.value)
          const ref = ev(node.reference)
          const k = a.findIndex((x) => same(x, ref, node.kind))
          if (k < 0) fail(node.reference, `${describe(ref, kindType(node.kind), true)} is not in ${name}`)
          a.splice(k + (node.near === 'behind' ? 1 : 0), 0, v)
          return
        }
        if (node.mode === 'set') {
          const v = ev(node.value)
          if (!a.some((x) => same(x, v, node.kind))) a.push(v)
          return
        }
        if (node.mode === 'set_extend') {
          for (const v of ev(node.value)) if (!a.some((x) => same(x, v, node.kind))) a.push(v)
          return
        }
        if (node.mode === 'extend') {
          a.push(...ev(node.value))
          return
        }
        if (node.at) {
          const v = ev(node.value)
          const i = indexOf(a, ev(node.at), node.at, name, 1)
          a.splice(i, 0, v)
          return
        }
        a.push(ev(node.value))
        return
      }
      case 'Remove': {
        const a = target()
        const v = ev(node.value)
        if (node.mode === 'map') {
          const k = findKey(a, v, node.kind)
          if (k === undefined) fail(node.value, `${name} has no key ${describe(v, kindType(node.kind), true)}`)
          a.delete(k)
          return
        }
        let removed = 0
        const kept = a.filter((x) => {
          if ((node.all || removed === 0) && same(x, v, node.kind)) {
            removed++
            return false
          }
          return true
        })
        if (removed === 0 && !node.all) fail(node.value, `${describe(v, kindType(node.kind), true)} is not in ${name}`)
        a.splice(0, a.length, ...kept)
        return
      }
      case 'RemovePick': {
        const a = target()
        const i = indexOf(a, ev(node.from), node.from, name)
        const j = indexOf(a, ev(node.to ?? node.from), node.from, name)
        if (j < i) fail(node.from, `a part goes from a smaller position to a bigger one, found ${i + 1} to ${j + 1}`)
        a.splice(i, j - i + 1)
        return
      }
      case 'Replace': {
        const a = target()
        const from = ev(node.from)
        const to = ev(node.to)
        let replaced = 0
        for (let k = 0; k < a.length; k++) {
          if (same(a[k], from, node.kind)) {
            a[k] = to
            replaced++
            if (!node.all) break
          }
        }
        if (replaced === 0 && !node.all) fail(node.from, `${describe(from, kindType(node.kind), true)} is not in ${name}`)
        return
      }
      case 'Put': {
        const m = target()
        mapPut(m, ev(node.key), ev(node.value), node.kind)
        return
      }
      case 'IndexAssign': {
        const c = target()
        if (node.mode === 'map') {
          mapPut(c, ev(node.index), ev(node.value), node.kind)
          return
        }
        const n = ev(node.index)
        const v = ev(node.value)
        c[indexOf(c, n, node.index, name)] = v
        return
      }
      case 'Clear': {
        const c = target()
        if (c instanceof Map) c.clear()
        else c.length = 0
        return
      }
      case 'Reverse':
        target().reverse()
        return
      case 'Sort': {
        const a = target()
        if (node.keys) sortByKeys(a, ev(node.keys), node.kind, node.descending)
        else if (node.by) sortArray(a, node.kind, node.descending, (o) => o.f[node.by.index])
        else sortArray(a, node.kind, node.descending)
        return
      }
      case 'Truncate': {
        if (node.mode === 'text') {
          const s = load(node.targetStorage)
          store(node.targetStorage, firstN(letters(s), ev(node.count), false, node.count, 'letters').join(''))
          return
        }
        const a = target()
        const n = whole(ev(node.count), node.count)
        if (n < 0) fail(node.count, `cannot keep ${n} items`)
        if (n < a.length) a.length = n
        return
      }
    }
  }

  class RetrySignal {
    constructor(tryNode) {
      this.tryNode = tryNode
    }
  }

  function tryIt(node) {
    node.retries = 0
    for (;;) {
      try {
        block(node.body)
      } catch (e) {
        if (e instanceof RetrySignal && e.tryNode === node) continue
        if (!(e instanceof ProgramError)) throw e
        node.problemError = e
        if (node.wrongBody) {
          if (node.problem) store(node.problem.storage, e.message)
          try {
            block(node.wrongBody)
          } catch (inner) {
            if (inner instanceof RetrySignal && inner.tryNode === node) continue
            throw inner
          }
        } else {
          if (node.anywayBody) block(node.anywayBody)
          throw e
        }
        if (node.anywayBody) block(node.anywayBody)
        return
      }
      if (node.goodBody) block(node.goodBody)
      if (node.anywayBody) block(node.anywayBody)
      return
    }
  }

  function dependingOn(node) {
    const subject = ev(node.subject)
    const textual = isText(node.subjectType)
    for (const branch of node.branches) {
      const hit = branch.choices.some((choice) => {
        if (choice.value) {
          const v = ev(choice.value)
          return textual ? v === subject : v === subject
        }
        return subject >= ev(choice.from) && subject <= ev(choice.to)
      })
      if (hit) {
        block(branch.body)
        return
      }
    }
    if (node.otherwiseBody) block(node.otherwiseBody)
  }

  // ----- the main program -----

  try {
    block(program.body)
    return 0
  } catch (e) {
    if (e instanceof QuitSignal) return 0
    if (e instanceof ProgramError) {
      err(`${e.where}${e.message}`)
      return 1
    }
    if (e instanceof RangeError) {
      err('Error: the program went too deep (a function that never stops calling itself?)')
      return 1
    }
    throw e
  }
}
