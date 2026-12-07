'use client'

import { useEffect, useRef, useState } from 'react'

interface RevealProps {
  children: React.ReactNode
  className?: string
  as?: 'div' | 'ul' | 'ol' | 'section'
}

export function Reveal({ children, className = '', as = 'div' }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null)
  const [armed, setArmed] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    setArmed(true)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.disconnect()
            break
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const cls = [
    className,
    'reveal',
    armed ? 'is-armed' : '',
    visible ? 'is-visible' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const Tag = as
  return (
    <Tag ref={(node: HTMLElement | null) => { ref.current = node }} className={cls}>
      {children}
    </Tag>
  )
}
