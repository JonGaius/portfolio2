import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { useGSAP } from '@gsap/react'

export function registerGsap() {
  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, useGSAP)
  gsap.defaults({ ease: 'power3.out', duration: 0.8 })
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  (document.documentElement.dataset.motion === 'reduce' || window.matchMedia('(prefers-reduced-motion: reduce)').matches)

/** glyphs used by the terminal scramble */
export const SCRAMBLE_CHARS = './-_<>{}[]|=+*#01'

export { gsap, ScrollTrigger, SplitText, useGSAP }
