/** Travaux IA — tous issus de la thèse (proof of concept). Chiffres = faits du manuscrit, pas des scores. */
export type AiFigure = { src: string; caption: string }
export type AiWork = {
  slug: string
  title: string
  summary: string
  steps: string[]
  stack: string[]
  figures: AiFigure[]
  example?: { fr: string; dy: string }
}

export const aiWorks: AiWork[] = [
  {
    slug: 'patient-dialogue',
    title: 'Medical dialogue model',
    summary:
      'The brain of the virtual patient. Given a patient profile and the conversation so far, it answers the way a patient would — and says what it does and how it feels.',
    steps: [
      'Role-play sessions between medical students produce realistic consultations.',
      'Dialogues are cleaned, annotated with clinical, emotional and behavioural metadata, then converted to JSONL.',
      'Mistral-7B-Instruct v0.3 is fine-tuned on this corpus — the most prevalent pathologies in Burkina Faso.',
      'Every answer comes back as { text, action, emotion }, ready to drive the 3D body.',
      'First prototype: a custom GPT-2 trained on 36M tokens and 8,326 simulated dialogues.',
    ],
    stack: ['Mistral-7B-Instruct v0.3', 'GPT-2 (prototype)', 'fine-tuning', 'Python', 'JSONL'],
    figures: [
      { src: '/img/thesis/dataset.jpg', caption: 'a training sample — profile, history, structured answer' },
      { src: '/img/thesis/flow.jpg', caption: 'student ⇄ simulator ⇄ model' },
    ],
  },
  {
    slug: 'emotion-recognition',
    title: 'Facial emotion recognition',
    summary:
      'Reads the learner’s face through the webcam and recognises seven basic emotions — so the consultation can react to how the student behaves, not only to what they say.',
    steps: [
      'Trained on FER-2013: ~35,887 faces, seven emotions — angry, disgust, fear, happy, sad, surprise, neutral.',
      'A convolutional network built on ConvNeXt blocks.',
      'On the patient side, each emotion is turned into facial blendshape values that animate the 3D face.',
    ],
    stack: ['ConvNeXt', 'FER-2013', 'PyTorch', 'blendshapes'],
    figures: [],
  },
  {
    slug: 'voice-dioula',
    title: 'French ⇄ Dioula/Bambara voice chain',
    summary:
      'So doctor and patient can talk across languages: speech is transcribed, translated and spoken back — for a language with very few digital resources.',
    steps: [
      'Speech recognition — Whisper, fine-tuned for Dioula/Bambara.',
      'Translation — NLLB-200, fine-tuned in both directions.',
      'Speech synthesis — SpeechT5, to give the patient a Dioula voice.',
    ],
    stack: ['Whisper', 'NLLB-200', 'SpeechT5', 'Transformers'],
    figures: [
      { src: '/img/thesis/voice-fr-dy.jpg', caption: 'French → Dioula/Bambara' },
      { src: '/img/thesis/voice-dy-fr.jpg', caption: 'Dioula/Bambara → French' },
    ],
    example: { fr: 'Bonjour, comment vas-tu ?', dy: 'I ni sogoma, i ka kɛnɛ ?' },
  },
]
