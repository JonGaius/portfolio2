export type Stream = 'out' | 'err' | 'note'
export function runParagraph(
  source: string,
  options: { file?: string; core: string; maxSteps?: number; write: (stream: Stream, text: string) => void },
): { status: number; warnings: string[] }
export const KEYWORDS: Set<string>
export const TYPES: Set<string>
export const LIBRARY: Set<string>
export const FRENCH: Record<string, string>
