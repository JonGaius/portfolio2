import { aiWorks } from './aiWorks'
import { webApps } from './webApps'

export type WorkCategory = {
  slug: string
  /** nom du dossier dans le terminal */
  dir: string
  title: string
  /** contenu du README.md affiché dans le terminal — TODO(jonathan) : à réécrire avec tes mots */
  readme: string
  tags: string[]
  /** projets du dossier (affichés dans l'arbre) — TODO(jonathan) : à remplir */
  projects?: { slug: string; name: string }[]
  /** mis en avant dans le terminal (premier, avec une étiquette) */
  featured?: string
}

export const categories: WorkCategory[] = [
  {
    slug: 'smolbrain',
    dir: 'smolbrain/',
    title: 'smolbrain — a deep learning library that reads like a book',
    readme:
      'A deep learning library built from scratch, and a book that builds it chapter by chapter, in English and French: autograd, CNNs, transformers, a small GPT, a real pretrained LLM with LoRA and QLoRA, autoencoders, graph networks, GANs and diffusion, on the processor or an NVIDIA card. Made for learning: for serious projects, PyTorch, and the book ends with the bridge. On PyPI (0.2.0): pip install smolbrain.',
    tags: ['deep learning', 'Python', 'LLM', 'education', 'PyPI'],
    projects: [{ slug: 'replays', name: 'replays' }],
    featured: 'new · pip install',
  },
  {
    slug: 'paragraph',
    dir: 'paragraph/',
    title: 'Paragraph — my programming language',
    readme:
      'A programming language that reads like a text, built from scratch: a compiler to x86-64 assembly, a runtime in C, and a second compiler written in Paragraph that compiles itself. Try it in the playground.',
    tags: ['compiler', 'x86-64', 'self-hosting', 'language design'],
    projects: [{ slug: 'playground', name: 'playground' }],
    featured: 'try it',
  },
  {
    slug: 'ai',
    dir: 'ai/',
    title: 'AI Development & Design',
    readme: 'Models, agents and conversational systems — from medical dialogue simulation to intelligent virtual patients.',
    tags: ['LLM', 'NLP', 'agents', 'medical AI'],
    projects: aiWorks.map((w) => ({ slug: w.slug, name: w.slug })),
  },
  {
    slug: 'web-app',
    dir: 'web-app/',
    title: 'Web & App Design / Development',
    readme: 'Products for the web and mobile, from the first interface sketch to production code.',
    tags: ['React', 'TypeScript', 'mobile', 'telemedicine'],
    projects: webApps.map((w) => ({ slug: w.slug, name: w.slug })),
  },
  {
    slug: 'ui-ux',
    dir: 'ui-ux/',
    title: 'UI/UX & Graphic Design',
    readme: 'Interfaces, identities, typography and visual composition — design as a way of thinking.',
    tags: ['interface', 'identity', 'typography'],
  },
  {
    slug: 'draft',
    dir: 'draft/',
    title: "Draft — when I'm bored",
    readme: 'Experiments, sketches and small things made for the fun of it. Nothing serious, everything sincere.',
    tags: ['experiments', 'drawing', 'play'],
  },
]

export const categoryBySlug = (slug?: string) => categories.find((c) => c.slug === slug)
