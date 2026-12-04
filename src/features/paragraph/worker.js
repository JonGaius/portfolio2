// Runs one program away from the page: an endless loop does not freeze the site, and the page can stop it.
import { runParagraph } from './run.js'
import core from './compiler/core.parag?raw'

self.onmessage = (event) => {
  const { source, file } = event.data
  let chunks = []
  let size = 0
  const flush = () => {
    if (chunks.length) self.postMessage({ type: 'out', chunks })
    chunks = []
  }
  const started = performance.now()
  let status = 0
  try {
    status = runParagraph(source, {
      core,
      file,
      write: (stream, text) => {
        size += text.length
        if (size > 200_000) throw new Error('too much output')
        chunks.push([stream, text])
        if (chunks.length >= 200) flush()
      },
    }).status
  } catch (error) {
    chunks.push(['note', error.message === 'too much output' ? 'stopped: the program writes too much here\n' : `the playground failed: ${error.message}\n`])
    status = 3
  }
  flush()
  self.postMessage({ type: 'done', status, ms: performance.now() - started })
}
