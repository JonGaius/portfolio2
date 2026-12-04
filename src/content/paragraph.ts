/** paragraph/ — my programming language, and the programs of its playground. */

export const paragraph = {
  name: 'Paragraph',
  tagline: 'A programming language that reads like a text.',
  repo: 'https://github.com/JonGaius/paragraph',
  /** what the language is, in a few lines (shown next to the editor) */
  about: [
    'Paragraph is a programming language I designed and built from scratch: plain English words, one idea per line, errors that say where and why.',
    'Its compiler, written in JavaScript with no dependency, turns a program into x86-64 assembly for macOS and Linux, linked with a small runtime in C.',
    'A second compiler, written in Paragraph itself, compiles its own source: compiled by itself, it writes exactly the same assembly — the fixed point of self-hosting.',
  ],
  facts: [
    ['compiler', 'JavaScript → x86-64 asm'],
    ['runtime', 'C, garbage collector'],
    ['self-hosted', '216 659 lines'],
    ['tests', '882, macOS & Linux'],
    ['docs', '18 chapters + reference'],
  ] as [string, string][],
}

export type Example = { slug: string; title: string; note: string; code: string }

/** the programs of the playground — each one checked against the real compiler */
export const examples: Example[] = [
  {
    slug: 'hello',
    title: 'hello.parag',
    note: 'texts, values inside texts, a loop',
    code: `name = "world"
show "Hello, {name}!"

for_each i in 1 to 5: show "{i} × 7 = {i * 7}"

if size of name > 3: show "{name} has {size of name} letters"
`,
  },
  {
    slug: 'books',
    title: 'books.parag',
    note: 'classes, arrays, each … becomes',
    code: `this is class Book with :
  title is text, pages is int,
close_class

library = [new Book("Dune", 412), new Book("The Little Prince", 96)]
add new Book("1984", 328) to library

for_each book in library: show "{book.title}: {book.pages} pages"
show "In all: {sum of (each b of library becomes b.pages)} pages"
show "Longest: {(top of library by pages).title}"
show library[2]
`,
  },
  {
    slug: 'functions',
    title: 'functions.parag',
    note: 'functions, default values, several results, actions',
    code: `define greet with name = "friend", count = 1 to_do
  "Says hello, several times if asked."
  repeat count times: show "Hello {name}!"
end

define fact with n to_do
  if n <= 1: return 1
  return n * fact(n - 1)
end

define min_max with a, b to_do
  if a < b: return a, b
  return b, a
end

greet()
greet("Ana", count: 2)
show "10! = {fact(10)}"

low, high = min_max(42, 7)
show "From {low} to {high}"

double = to_do with x: return x * 2
show each n of [1, 2, 3] becomes double(n)
`,
  },
  {
    slug: 'collections',
    title: 'collections.parag',
    note: 'arrays, maps, sorting, where',
    code: `scores = [12, 7, 15, 9, 18]
show sorted of scores
show top 3 of scores
show all of scores where it >= 10
show "average: {average of scores}"

ages = {"Ana": 31, "Tom": 25}
put 40 in ages at "Lea"
for_each name in keys of ages: show "{name} is {ages[name]}"

words = split "the cat and the hat" by " "
show unique of words
show join words with "-"
`,
  },
  {
    slug: 'errors',
    title: 'errors.parag',
    note: 'try_it, oops, check — and the messages of the runtime',
    code: `define divide with a, b to_do
  check b != 0, "cannot share between nobody"
  return a / b
end

try_it do
  show divide(10, 4)
  show divide(1, 0)
if_wrong with problem do
  show "Problem: {problem}"
end

items = [1, 2, 3]
show items[5]
`,
  },
  {
    slug: 'objects',
    title: 'objects.parag',
    note: 'inheritance, choices, my, polymorphism',
    code: `this is choice Status between: to_read, reading, finished

this is class Book with :
  title is text, pages is int = 0,
  status is Status = Status.to_read,
  define describe: return "{my title} ({my pages} pages)"
close_class

this is class Comic from Book with :
  artist is text = "unknown"
  define describe: return "{my title}, drawn by {my artist}"
close_class

dune has new Book("Dune", 412)
dune.status = Status.reading
shelf = [dune, new Comic("Tintin", 62, artist: "Hergé")]

for_each book in shelf do
  depending_on book.status do
    is Status.reading: show "reading  {book.describe()}"
    otherwise: show "to read  {book.describe()}"
  end
end
`,
  },
  {
    slug: 'french',
    title: 'en-francais.parag',
    note: 'the same language, written in French',
    code: `bof
  langue = "fr"
fin

âge = 17
si âge < 18 faire
  montre "mineur"
sinon faire
  montre "majeur"
fin

notes = [12, 7, 15]
pour_chaque n dans notes : montre "- {n}"
montre trié de notes
montre tous de notes où il > 10

définis double avec n : rends n * 2
montre chaque x de notes devient double(x)
`,
  },
  {
    slug: 'mistake',
    title: 'mistake.parag',
    note: 'a mistake: what the compiler says',
    code: `price = 12
total = price + "3"
show total
`,
  },
]
