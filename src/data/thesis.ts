/** Thèse de doctorat — données extraites du manuscrit (version finale) */
export const thesis = {
  titleFr:
    "Conception et intégration d'un patient virtuel dans une plateforme de télé-enseignement médical dotée d'un assistant vocal pour la traduction en langue locale des échanges pendant la consultation médicale simulée",
  headline: 'An African virtual patient that listens, feels — and speaks Dioula.',
  university: 'Université Nazi BONI · Burkina Faso',
  school: 'École Doctorale Sciences de la Santé (ED-SDS)',
  field: 'Medical Informatics & Health Information Systems',
  defended: 'Defended on June 16, 2026',
  supervisor: 'Pr. Golo Seydou BARRO',
  abstract:
    'Medical education in low-resource African settings faces structural constraints — limited teaching infrastructure, scarce clinical training sites, little supervised practice — compounded by linguistic diversity. This work designs and assesses the technical feasibility of a simulation platform for distance medical education, integrating an intelligent virtual patient, a clinical dialogue model, 3D modelling, facial emotion recognition and a French–Dioula/Bambara voice chain.',
  keywords: ['virtual patient', 'medical e-learning', 'artificial intelligence', 'medical simulation', 'voice assistant', 'local language', 'Burkina Faso'],
}

/** le pipeline de la plateforme, dans l'ordre du trajet d'un échange */
export const pipeline = [
  {
    id: 'voice',
    label: 'Voice',
    sub: 'FR ⇄ Dioula/Bambara',
    tech: 'Microphone · doctor speaks',
    detail: 'A consultation can happen in French or in Dioula/Bambara — a local language with very few digital resources.',
  },
  {
    id: 'asr',
    label: 'ASR',
    sub: 'speech → text',
    tech: 'Whisper (fine-tuned)',
    detail: 'Automatic transcription of Dioula/Bambara speech.',
    metric: { value: '12.12 %', label: 'WER' },
  },
  {
    id: 'nmt',
    label: 'Translation',
    sub: 'FR ⇄ DY',
    tech: 'NLLB-200 (fine-tuned)',
    detail: 'Neural machine translation in both directions.',
    metric: { value: '28.12 / 32.94', label: 'BLEU FR→DY / DY→FR' },
  },
  {
    id: 'llm',
    label: 'Dialogue',
    sub: 'virtual patient',
    tech: 'Mistral-7B-Instruct v0.3 (fine-tuned)',
    detail: 'Generates the patient’s answer as a structured triplet: text, action, emotion.',
    metric: { value: '100 %', label: 'valid actions & emotions' },
  },
  {
    id: 'tts',
    label: 'Speech',
    sub: 'text → voice',
    tech: 'SpeechT5',
    detail: 'Voice synthesis in Dioula/Bambara.',
  },
  {
    id: 'avatar',
    label: '3D patient',
    sub: 'body + emotions',
    tech: 'Blender · Mixamo · React Three Fiber · CNN on FER-2013',
    detail: 'An animated African 3D patient whose face expresses seven basic emotions.',
    metric: { value: '73 %', label: 'emotion recognition accuracy' },
  },
] as const

/** résultats (chapitre 4) */
export const results = [
  { value: 73, unit: '%', label: 'Facial emotion recognition', note: 'overall accuracy · 7 emotions (FER-2013)', max: 100 },
  { value: 100, unit: '%', label: 'Structured output validity', note: 'actions & emotions, strict', max: 100 },
  { value: 4.52, unit: '/5', label: 'Medical safety', note: 'human evaluation', max: 5, decimals: 2 },
  { value: 3.58, unit: '/5', label: 'Composite score', note: 'human evaluation of the dialogue model', max: 5, decimals: 2 },
  { value: 2.81, unit: '/5', label: 'Naturalness', note: 'the next thing to improve', max: 5, decimals: 2 },
  { value: 32.94, unit: '', label: 'BLEU · Dioula → French', note: 'chrF 51.30', max: 60, decimals: 2 },
  { value: 28.12, unit: '', label: 'BLEU · French → Dioula', note: 'chrF 47.28', max: 60, decimals: 2 },
  { value: 12.12, unit: '%', label: 'Word error rate (ASR)', note: 'lower is better · low-resource language', max: 40, decimals: 2, inverse: true },
]

/**
 * Consultation d'illustration — SCRIPT écrit pour la page, PAS une sortie réelle du modèle.
 * Elle montre le format de réponse décrit dans la thèse (texte · action · émotion).
 */
export const demo = [
  { who: 'doctor', text: 'Bonjour, qu’est-ce qui vous amène aujourd’hui ?' },
  { who: 'patient', text: 'Bonjour docteur… j’ai de la fièvre depuis trois jours, et des frissons la nuit.', action: 'touch_forehead', emotion: 'sad' },
  { who: 'doctor', text: 'Avez-vous mal à la tête, ou des vomissements ?' },
  { who: 'patient', text: 'Oui, la tête me fait très mal… et j’ai vomi hier soir.', action: 'hold_head', emotion: 'fear' },
  { who: 'doctor', text: 'D’accord. Nous allons faire un test rapide du paludisme.' },
  { who: 'patient', text: 'Merci docteur, ça me rassure un peu.', action: 'nod', emotion: 'neutral' },
] as const
