/**
 * Projets web & app — captures réalisées sur les projets eux-mêmes (sites lancés en local,
 * cfrtm-akili.org en ligne, jBrain dans un profil de test). Descriptions à relire.
 */
export type WebApp = {
  slug: string
  title: string
  type: string
  year: number
  description: string
  /** 1 à 3 images */
  images: string[]
  link?: string
  status: 'online' | 'soon' | 'prototype' | 'research'
  stack: string[]
  /** fiche projet — TODO(jonathan) : relire (rédigé depuis les README / docs des projets) */
  context: string
  role: string
  features: string[]
  outcome: string
}

export const webApps: WebApp[] = [
  {
    slug: 'cfrtm-akili',
    title: 'CFRTM-Akili',
    type: 'Website · Design & Development',
    year: 2026,
    description:
      'The website of CFRTM-Akili, a non-profit for training, research and innovation in health technologies in Bobo-Dioulasso: activities, projects, publications, news — in French and English.',
    images: ['/img/webapp/cfrtm-akili/01.jpg', '/img/webapp/cfrtm-akili/02.jpg', '/img/webapp/cfrtm-akili/03.jpg'],
    link: 'https://cfrtm-akili.org',
    status: 'online',
    stack: ['React', 'TypeScript', 'SSR', 'Docker'],
    context:
      'CFRTM-Akili is a non-profit in Bobo-Dioulasso working on safer, more accessible health care through training, research and innovation in health technologies. It needed a bilingual home for its activities, projects and publications — and a back office its team could run alone.',
    role: 'Design and full-stack development — interface, design system, server, deployment.',
    features: [
      'Bilingual site (FR / EN) with breadcrumbs, search and accessibility options',
      'Five activity areas, projects with their real status, publications, news and events',
      'Light and dark themes, cookie-less-by-default audience measurement',
      'Admin, member, catalogue and provider interfaces on the same platform',
    ],
    outcome: "Online at cfrtm-akili.org — run by the association's team from its own back office.",
  },
  {
    slug: 'keneya-sira',
    title: 'Keneya Sira',
    type: 'Telemedicine platform · Design & Development',
    year: 2026,
    description:
      'The telemedicine platform of CFRTM-Akili: accompanied teleconsultation, tele-expertise, remote monitoring and tele-assistance — five interfaces (front desk, antenna, doctor, patient, portal) kept in sync in real time.',
    images: ['/img/webapp/keneya-sira/01.jpg', '/img/webapp/keneya-sira/02.jpg', '/img/webapp/keneya-sira/03.jpg'],
    status: 'prototype',
    stack: ['React', 'TypeScript', 'socket.io', 'pnpm monorepo'],
    context:
      'In Burkina Faso, specialists work mostly in university hospitals while patients first go to local health centres. Keneya Sira — « the path to health » in Dioula — links the two: the patient stays near home with a nurse, the specialist joins from a distance with the record in front of them.',
    role: 'Product design, UX writing and development of the whole prototype.',
    features: [
      'Four telemedicine modes in one product: accompanied teleconsultation, tele-expertise, remote monitoring, tele-assistance',
      'Five synchronised interfaces: front desk, antenna, doctor, patient (mobile-first), portal',
      'Patient identity with a national health ID and mandatory search before creation, duplicate detection',
      'FHIR-inspired record: consents, vitals, reports, prescriptions, documents, graded confidentiality',
    ],
    outcome:
      "A complete care pathway, end to end: from booking at the front desk to the specialist's report and the patient's follow-up at home — five interfaces, one platform.",
  },
  {
    slug: 'health-meet',
    title: 'Health Meet',
    type: 'Video consultation · Development',
    year: 2026,
    description:
      'The video room of Keneya Sira, built from scratch, with no third-party service: peer-to-peer WebRTC, live vitals, measurement requests, translation, shared viewer and the consultation report beside the call.',
    images: ['/img/webapp/health-meet/01.jpg', '/img/webapp/health-meet/02.jpg', '/img/webapp/health-meet/03.jpg'],
    status: 'prototype',
    stack: ['WebRTC', 'PeerJS', 'socket.io', 'React'],
    context:
      'Video is the heart of a teleconsultation, but a generic video call knows nothing about the patient, the record or the nurse in the room. Health Meet is the video room of Keneya Sira, built from scratch so the call and the care happen in the same place.',
    role: 'Architecture and development of the video room and its signalling.',
    features: [
      'Peer-to-peer WebRTC through a self-hosted PeerServer — no third-party service',
      'Same room for teleconsultation, tele-expertise and tele-assistance; only the panels change',
      'Live vitals and measurement requests from the specialist to the antenna',
      'Translation, shared viewer, background blur, consultation report written during the call',
    ],
    outcome: 'A complete call between an antenna and a cardiologist, end to end, in the Keneya Sira prototype.',
  },
  {
    slug: 'educato',
    title: 'Educato',
    type: 'Tele-teaching platform · Design & Development',
    year: 2026,
    description:
      'A tele-teaching platform for medical faculties — courses, chapters written in Markdown, promotions, staff — and the clinical simulator where students consult a 3D virtual patient. Built for my PhD.',
    images: ['/img/webapp/educato/01.jpg', '/img/webapp/educato/02.jpg', '/img/webapp/educato/03.jpg'],
    status: 'research',
    stack: ['React', 'TypeScript', 'Node.js', 'React Three Fiber'],
    context:
      'Medical schools in low-resource settings lack teachers, training sites and supervised practice. Educato is the tele-teaching platform built during my PhD to host courses and a clinical simulator where students consult an African virtual patient.',
    role: 'Research, design and development — platform, simulator and integration of the AI models.',
    features: [
      'Faculties, departments, promotions, staff and teaching units',
      'Chapters written in Markdown or rich text, with live preview',
      'Clinical simulator: a 3D virtual patient, consultation report sections, admission and examination forms',
      'Hooks for the AI models: dialogue (Mistral-7B), facial emotions, French ⇄ Dioula voice chain',
    ],
    outcome: 'Proof of concept defended in my PhD thesis (June 2026).',
  },
  {
    slug: 'jbrain',
    title: 'jBrain',
    type: 'Desktop app · Design & Development',
    year: 2026,
    description:
      'My second brain for macOS: notes, brainstorm boards, tasks, agenda and projects, all linked in one encrypted .kjg file — written with zero third-party runtime dependency.',
    images: ['/img/webapp/jbrain/01.jpg', '/img/webapp/jbrain/02.jpg', '/img/webapp/jbrain/03.jpg'],
    status: 'soon',
    stack: ['Electron', 'TypeScript', 'zero runtime deps'],
    context:
      'My work used to be scattered across too many tools: notes in one place, ideas on a whiteboard, tasks on a board, code somewhere else. jBrain brings them together in a single graph — a sticky note becomes a task, the task belongs to a project, the project has its notes, its events and its code. Everything stays on my Mac, private and encrypted.',
    role: 'Design and development — from the file format to the editor.',
    features: [
      'Today view, notes (block editor with Markdown shortcuts, / menu, [[mentions]] and backlinks)',
      'Brainstorm boards, Kanban, agenda with reminders, projects and a graph view',
      'One encrypted .kjg vault, Touch ID, recovery key, backups (local, folder, Google Drive)',
      'Integrated tools: servers, browser, requests, voice notes, assistant',
    ],
    outcome: 'In daily use; packaged builds for macOS — coming soon.',
  },
  {
    slug: 'sobimes',
    title: 'SOBIMES',
    type: 'Website · Design & Development',
    year: 2026,
    description:
      'The platform of the Burkinabè Society of Medical Informatics and e-Health: public site, thematic groups, membership, member space and conference site.',
    images: ['/img/webapp/sobimes/01.jpg', '/img/webapp/sobimes/02.jpg', '/img/webapp/sobimes/03.jpg'],
    status: 'soon',
    stack: ['React Router', 'TypeScript', 'microservices'],
    context:
      'SOBIMES, the Burkinabè Society of Medical Informatics and e-Health, brings together professionals around digital health. It needed a public site, a membership flow and a member space, plus a site for its conferences.',
    role: 'Design and full-stack development.',
    features: [
      'Public site with five thematic groups, activities, events, news and public documents',
      'Online membership request and member space',
      'Separate conference site sharing the same account',
      'Bilingual content managed from an admin interface',
    ],
    outcome: 'Coming online soon.',
  },
  {
    slug: 'eben-ezer',
    title: 'Temple Eben-Ezer',
    type: 'Church platform · Design & Development',
    year: 2026,
    description:
      'The platform of the Eben-Ezer temple in Bobo-Dioulasso: public site, weekly programme, sermons and meditations, news, forum, member space, pastoral and admin interfaces — on a microservice backend.',
    images: ['/img/webapp/eben-ezer/01.jpg', '/img/webapp/eben-ezer/02.jpg', '/img/webapp/eben-ezer/03.jpg'],
    status: 'soon',
    stack: ['React 19', 'Vite', 'microservices', 'Docker'],
    context:
      'The Eben-Ezer temple (Assemblées de Dieu, Sarfalao, Bobo-Dioulasso) wanted one platform for its public life and its community: services, sermons, news, prayer requests, members and pastoral care.',
    role: 'Design and full-stack development.',
    features: [
      'Public site and news rendered at each visit with the latest published content',
      'Weekly programme, sermons and meditations, events, donations and prayer requests',
      'Forum, member space, page editor, admin and a pastoral platform',
      'Every text in French and English, checked at compile time',
    ],
    outcome: 'Coming online soon.',
  },
]
