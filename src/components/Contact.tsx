import s from './Contact.module.scss'

export const EMAIL = 'jgkambire@gmail.com'
export const GITHUB = 'https://github.com/JonGaius'

export function Contact({ className = '', ...rest }: { className?: string; 'data-exit'?: boolean }) {
  return (
    <nav className={`${s.contact} ${className}`} aria-label="Contact" {...rest}>
      <a href={`mailto:${EMAIL}`} data-reveal>
        {EMAIL}
      </a>
      <a href={GITHUB} target="_blank" rel="noreferrer" data-reveal>
        @JonGaius on Github
      </a>
    </nav>
  )
}
