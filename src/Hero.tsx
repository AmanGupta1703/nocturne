import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowDown, Maximize } from 'lucide-react'
import { works, exhibitions, sections, art } from './data'
import { Logo, Sound, ease, LinkButton, Pager } from './ui'

export function Header({ menu }: { menu: () => void }) {
  const [scrolled, setScrolled] = useState(false)
  const [active, select] = useState('Exhibitions')
  useEffect(() => {
    function update() {
      setScrolled(window.scrollY > 60)
      const current = sections
        .filter(
          (s) =>
            (document.getElementById(s.toLowerCase())?.getBoundingClientRect().top ?? Infinity) <
            innerHeight * 0.4,
        )
        .pop()
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4)
        select('Journal')
      else if (current) select(current)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <header className={scrolled ? 'compact' : ''}>
      <Logo />
      <nav aria-label="Main">
        {sections
          .filter((s) => s !== 'Timeline')
          .map((s) => (
            <a key={s} aria-current={active === s ? 'location' : undefined} href={'#' + s.toLowerCase()}>
              {s}
            </a>
          ))}
      </nav>
      <div className="flex items-center header-tools">
        <Sound />
        <button aria-label="Open menu" onClick={menu} className="menu-icon">
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}

export function Hero({
  open,
  blocked,
  loading,
}: {
  open: (path: string) => void
  blocked: boolean
  loading: boolean
}) {
  const [index, select] = useState(0)
  const hero = useRef<HTMLElement>(null)
  const start = useRef([0, 0])
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '21%'])
  const opacity = useTransform(scrollYProgress, [0, 0.63], [1, 0])
  const reduce = useReducedMotion()
  const change = (step: number) => select((i) => (i + step + exhibitions.length) % exhibitions.length)
  const show = exhibitions[index],
    work = works[index]
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (blocked || window.scrollY > innerHeight * 0.65 || e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') change(e.key === 'ArrowLeft' ? -1 : 1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [blocked])
  return (
    <section
      id="exhibitions"
      aria-label="Featured exhibitions"
      aria-roledescription="carousel"
      ref={hero}
      onTouchStart={(e) => {
        start.current = [e.touches[0].clientX, e.touches[0].clientY]
      }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - start.current[0],
          dy = e.changedTouches[0].clientY - start.current[1]
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) change(dx < 0 ? 1 : -1)
      }}
    >
      <motion.div className="absolute inset-0" style={{ y: reduce ? 0 : y }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            className={'scene scene-' + work.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease }}
          >
            <motion.img
              className="hero-image"
              src={art(work.id)}
              alt={work.alt}
              fetchPriority="high"
              initial={reduce ? false : { scale: 1.05 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.7, ease }}
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <div className="shading absolute inset-0" />
      <motion.div className="hero-copy" style={{ opacity: reduce ? 1 : opacity }}>
        <span className="kicker">Featured exhibition</span>
        <div aria-live="polite" aria-atomic="true">
          <AnimatePresence mode="wait">
            <motion.h1 key={index} exit={{ opacity: 0, transition: { duration: 0.16 } }}>
              {show.title.map((word, i) => (
                <motion.span
                  key={word}
                  initial={reduce ? false : { y: 34, opacity: 0 }}
                  animate={{ y: loading ? 34 : 0, opacity: loading ? 0 : 1 }}
                  transition={{ duration: 0.83, delay: i * 0.09, ease }}
                >
                  {word}
                  {i === 0 ? ' ' : ''}
                </motion.span>
              ))}
            </motion.h1>
          </AnimatePresence>
        </div>
        <LinkButton action={() => open('exhibition/' + show.slug)}>View exhibition</LinkButton>
      </motion.div>
      <div className="hero-bottom">
        <Pager index={index} total={exhibitions.length} label="exhibition" change={change} />
        <a className="scroll-hint" href="#collection">
          <ArrowDown size={16} />
          Scroll to explore
        </a>
        <button className="caption" onClick={() => open('work/' + work.id)}>
          <motion.span
            className="text-right"
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45 }}
          >
            <span className="block">
              {work.title}, {work.year}
            </span>
            <span className="block artist-credit">{show.artist}</span>
          </motion.span>
          <span className="sr-only">View artwork details</span>
          <Maximize size={21} />
        </button>
      </div>
    </section>
  )
}
