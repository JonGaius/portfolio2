/** draft/ — « when I'm bored » : open source, expériences, illustrations, affiches (tableau jiro). */
export type DraftProject = {
  slug: string
  title: string
  description: string
  images: { src: string; label: string; ratio?: number }[]
}

export const draftProjects: DraftProject[] = [
  {
    slug: 'jmd-editor',
    title: 'jmd editor',
    description: 'An open-source Markdown editor that works like Word.',
    images: [
      {
        src: '/img/draft/jmd-editor/b01.jpg',
        label: 'the page view',
        ratio: 1.5111,
      },
      {
        src: '/img/draft/jmd-editor/b02.jpg',
        label: 'dark theme · Insert tab',
        ratio: 1.5111,
      },
      {
        src: '/img/draft/jmd-editor/b03.jpg',
        label: 'cropping an image',
        ratio: 1.5111,
      },
      {
        src: '/img/draft/jmd-editor/b04.jpg',
        label: 'export: PDF, Word, LaTeX',
        ratio: 1.5111,
      },
      {
        src: '/img/draft/jmd-editor/b05.jpg',
        label: 'settings',
        ratio: 1.5111,
      },
      {
        src: '/img/draft/jmd-editor/b06.jpg',
        label: 'start screen',
        ratio: 1.5111,
      },
    ],
  },
  {
    slug: 'fashion-poster',
    title: 'City Fashion Week — posters',
    description: 'A poster series for a fashion event.',
    images: [
      {
        src: '/img/draft/fashion-poster/b01.jpg',
        label: 'poster 01',
        ratio: 0.6818,
      },
      {
        src: '/img/draft/fashion-poster/b02.jpg',
        label: 'poster 02',
        ratio: 0.6818,
      },
      {
        src: '/img/draft/fashion-poster/b03.jpg',
        label: 'poster 03',
        ratio: 0.6818,
      },
      {
        src: '/img/draft/fashion-poster/b04.jpg',
        label: 'poster 04',
        ratio: 0.6818,
      },
      {
        src: '/img/draft/fashion-poster/b05.jpg',
        label: 'poster 05',
        ratio: 0.6818,
      },
      {
        src: '/img/draft/fashion-poster/b06.jpg',
        label: 'poster 06',
        ratio: 0.6818,
      },
      {
        src: '/img/draft/fashion-poster/b07.jpg',
        label: 'poster 07',
        ratio: 0.6819,
      },
      {
        src: '/img/draft/fashion-poster/b08.jpg',
        label: 'poster 08',
        ratio: 0.6819,
      },
      {
        src: '/img/draft/fashion-poster/b09.jpg',
        label: 'poster 09',
        ratio: 0.6819,
      },
      {
        src: '/img/draft/fashion-poster/b10.jpg',
        label: 'poster 10',
        ratio: 0.6819,
      },
      {
        src: '/img/draft/fashion-poster/b11.jpg',
        label: 'poster 11',
        ratio: 0.6819,
      },
      {
        src: '/img/draft/fashion-poster/b12.jpg',
        label: 'poster 12',
        ratio: 0.6819,
      },
    ],
  },
  {
    slug: 'illustrations',
    title: 'Illustration collection',
    description: 'Character illustrations and digital drawings.',
    images: [
      {
        src: '/img/draft/illustrations/b01.jpg',
        label: 'illustration 01',
        ratio: 0.7071,
      },
      {
        src: '/img/draft/illustrations/b02.jpg',
        label: 'illustration 02',
        ratio: 0.7071,
      },
      {
        src: '/img/draft/illustrations/b03.jpg',
        label: 'illustration 03',
        ratio: 1.2727,
      },
      {
        src: '/img/draft/illustrations/b04.jpg',
        label: 'illustration 04',
        ratio: 1.7766,
      },
      {
        src: '/img/draft/illustrations/b05.jpg',
        label: 'illustration 05',
        ratio: 1.0,
      },
      {
        src: '/img/draft/illustrations/b06.jpg',
        label: 'illustration 06',
        ratio: 0.7502,
      },
      {
        src: '/img/draft/illustrations/b07.jpg',
        label: 'illustration 07',
        ratio: 1.0,
      },
    ],
  },
]

/** projets open source (github.com/JonGaius), dans l'ordre des épingles du profil */
export type Repo = { name: string; lang: string; note: string; url: string }
const gh = (name: string) => `https://github.com/JonGaius/${name}`
export const repos: Repo[] = [
  {
    name: 'jmd-editor',
    lang: 'Electron · React · Tiptap',
    note: 'A Markdown editor that feels like Word — pages, a ribbon, floating images, equations, PDF/Word/LaTeX export. Files stay plain .md.',
    url: gh('jmd-editor'),
  },
  {
    name: 'rtc-ai-bench',
    lang: 'Electron · WebRTC · ONNX',
    note: 'What an AI model costs a live video call — and what the call costs the model — on modest machines.',
    url: gh('rtc-ai-bench'),
  },
  { name: 'quand', lang: 'TypeScript', note: 'Dates the way people say them: “demain 9h”, “next monday at 2pm”. French and English.', url: gh('quand') },
  { name: 'brin', lang: 'TypeScript · JSX', note: 'A tiny reactive UI framework: signals and JSX straight to the real DOM. ~850 lines.', url: gh('brin') },
  { name: 'formule', lang: 'TypeScript', note: 'Spreadsheet formulas that speak English and French — SUM or SOMME, “,” or “;”.', url: gh('formule') },
  { name: 'texplain', lang: 'TypeScript', note: 'LaTeX errors explained in plain words, and an instant HTML preview. No TeX needed.', url: gh('texplain') },
  {
    name: 'react-vim-buffer',
    lang: 'React · Electron',
    note: 'A real vim buffer for React — modes, counts, dd yy p u, :w :q — with a pure engine.',
    url: gh('react-vim-buffer'),
  },
  {
    name: 'netsim-webrtc',
    lang: 'TypeScript · WebRTC',
    note: 'Make a real video call behave like weak rural 3G, from the browser. No proxy, no root.',
    url: gh('netsim-webrtc'),
  },
  {
    name: 'use-handedness',
    lang: 'React',
    note: 'Left- or right-handed? Hand, motion and text-size preferences as a hook and CSS attributes.',
    url: gh('use-handedness'),
  },
  {
    name: 'use-dual-screen',
    lang: 'React · SCSS',
    note: 'Foldables and the Surface Duo: when the page spans two screens, and where the hinge is.',
    url: gh('use-dual-screen'),
  },
]

/** post-it — TODO(jonathan) : tes idées, envies, notes */
export const stickies: { text: string; color: 'yellow' | 'pink' | 'blue' | 'green' }[] = [
  { text: 'drag the board · ⌘/ctrl + scroll to zoom', color: 'yellow' },
  { text: 'things I make when I’m bored — no brief, no client', color: 'pink' },
  { text: 'open source · side projects · drawings', color: 'blue' },
  { text: 'ideas welcome →\njgkambire\u200b@gmail.com', color: 'green' },
]
