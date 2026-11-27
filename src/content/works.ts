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
}

export const categories: WorkCategory[] = [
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
