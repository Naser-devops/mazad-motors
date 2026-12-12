import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Scope animations to Home and clean them up when the page unmounts.
export function useHomeMotion(pageRef) {
    useEffect(() => {
        if (!pageRef.current) return

        const media = gsap.matchMedia()

        media.add('(prefers-reduced-motion: no-preference)', () => {
            const hero = pageRef.current.querySelector('[data-hero-copy]')

            if (hero) {
                gsap.from(hero, {
                    y: 20,
                    duration: 0.75,
                    ease: 'power2.out',
                })
            }

            for (const section of pageRef.current.querySelectorAll('[data-scene]')) {
                const elements = section.querySelectorAll('[data-reveal]')
                if (!elements.length) continue

                gsap.from(elements, {
                    y: 26,
                    opacity: 0.65,
                    duration: 0.65,
                    stagger: 0.08,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: section,
                        start: 'top 85%',
                        once: true,
                    },
                })
            }
        }, pageRef.current)

        return () => media.revert()
    }, [pageRef])
}
