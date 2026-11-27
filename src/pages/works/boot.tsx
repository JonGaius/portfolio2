import type { ReactNode } from 'react'
import { logoAscii } from '@/features/terminal/ascii'
import s from '@/features/terminal/Terminal.module.scss'
import { bootLine, ls, Prompt } from './output'

const BOOT = [
  'JK-OS 1.0 (tty1) — paper edition',
  '[ ok ] mounting /home/jonathan',
  '[ ok ] loading curiosity.ko',
  '[ ok ] loading creativity.ko',
  '[ ok ] brewing coffee',
  '[ ok ] starting portfolio daemon',
]

type Boot = {
  print: (node: ReactNode, className?: string) => void
  wait: (ms: number) => Promise<unknown>
  /** where we come from: a sub-folder (`cd ..`), outside the terminal (full boot), or neither */
  from: { sub: string | null; outside: boolean; home: boolean }
  onRun: (cmd: string) => void
}

/**
 * The opening of the terminal: back from a folder, a single `cd ..`; from outside, the BIOS-like
 * boot and the .Ꝁ logo in ASCII. Then the greeting and the folders.
 */
export async function playBoot({ print, wait, from, onRun }: Boot) {
  if (from.sub !== null) {
    print(
      <>
        <Prompt dir={from.sub} />
        <span className={s.cmd}>cd ..</span>
      </>,
    )
  } else if (from.outside) {
    if (from.home) {
      // the shell line has just slid up: it becomes the terminal's first line
      print(
        <>
          <Prompt dir="~" />
          <span className={s.cmd}>cd ./my-works</span>
        </>,
      )
    }
    await wait(from.home ? 950 : 1050) // the terminal slides up / the CRT screen turns on
    for (const l of BOOT) {
      print(bootLine(l), s.boot)
      await wait(90)
    }
    await wait(180)
    for (const l of logoAscii(30)) {
      print(<span>{l || ' '}</span>, s.ascii)
      await wait(26)
    }
    await wait(120)
  }
  print(
    <span>
      <span className={s.accent}>my-works</span> — four folders, four moods. type <span className={s.helpCmd}>help</span>, or pick one:
    </span>,
    s.gap,
  )
  print(ls(false, onRun), s.folders)
}
