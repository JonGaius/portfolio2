import { useRef } from 'react'
import { Page } from '@/features/navigation/Page'
import { useEnterLock } from '@/features/navigation/lock'
import { PathLabel } from '@/features/navigation/PathLabel'
import { TypeLine } from '@/components/TypeLine'
import { useStreamText } from './useStreamText'
import s from '@/styles/inner-page.module.scss'

export default function WhoAmI() {
  useEnterLock('who', 2.4)
  const body = useRef<HTMLDivElement>(null)
  // le titre finit de se taper vers ~2 s, puis la « réponse » s'écrit
  useStreamText(body, { delay: 2.2 })

  return (
    <Page className={s.page}>
      <article className={s.column}>
        <PathLabel to="/who-am-i" text="./who-am-i" className={s.path} />
        <TypeLine data-exit delay={1050} className={s.titleMono} prefix="> " text="Hi! I am Jonathan" />

        <div ref={body} className={s.prose} data-exit>
          <p data-stream>
            My name <strong>KAMBIRE Jonathan Gaius</strong>. I am a researcher in Medical Informatics and a Computer
            Engineer specializing in Information Systems, with a deep appreciation for design, drawing, and creative
            expression.
          </p>
          <p data-stream>
            My journey lies at the intersection of science, technology, and creativity. With a PhD in Medical
            Informatics, my research focuses on exploring how artificial intelligence and digital technologies can
            reshape healthcare, enhance medical education, and make healthcare more accessible.
          </p>
          <p data-stream>
            As an engineer, I enjoy understanding how things work, solving complex problems, and transforming abstract
            ideas into functional digital solutions. My work spans artificial intelligence, software engineering,
            telemedicine tools, intelligent virtual patients, and human-centered digital health systems.
          </p>
          <p data-stream>
            Beyond the world of research and engineering, there is another side of me — one that finds inspiration in
            art, drawing, typography, shapes, and visual composition. I see design as more than aesthetics; it is a way
            of thinking, communicating, and bringing ideas to life.
          </p>
          <p data-stream>
            I am fascinated by the relationship between logic and imagination, complexity and simplicity,
            functionality and beauty. I believe that science and art are not opposing disciplines, but complementary
            ways of exploring and understanding the world.
          </p>
          <p data-stream>
            Whether I am developing a system, conducting research, designing an interface, or simply drawing on a piece
            of paper, I am driven by the same curiosity: the desire to understand, imagine, and create.
            <br />
            At the end of the day, I am someone who enjoys building things that make sense, serve a purpose, and carry
            a little bit of creativity.
          </p>
        </div>
      </article>
    </Page>
  )
}
