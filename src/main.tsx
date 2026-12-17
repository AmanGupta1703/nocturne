import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react'
import { Header, Hero } from './Hero'
import { Logo, ease } from './ui'
import { Gallery } from './Gallery'
import { layerFor, Overlay } from './Overlay'
import { exhibitions } from './data'
import './style.css'
import './gallery.css'

function firstVisit() {
  try {
    if (sessionStorage.getItem('seen')) return false
    sessionStorage.setItem('seen', 'yes')
  } catch {
    /* Storage can be disabled in private browsing. */
  }
  return true
}

function App() {
  const reduce = useReducedMotion()
  const [loading, setLoading] = useState(() => !reduce && !location.hash && firstVisit())
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 900)
    return () => clearTimeout(timer)
  }, [loading])
  const [path, setPath] = useState(() => location.hash.slice(1))
  const layer = layerFor(path)
  useEffect(() => {
    const update = () => setPath(location.hash.slice(1))
    window.addEventListener('popstate', update)
    return () => window.removeEventListener('popstate', update)
  }, [])
  function open(target: string, replace = false) {
    if (replace) history.replaceState(history.state, '', '#' + target)
    else {
      const parent =
        layer === 'exhibition' ? exhibitions.findIndex((s) => path.endsWith(s.slug)) : undefined
      history.pushState({ depth: (history.state?.depth ?? 0) + 1, fromShow: parent }, '', '#' + target)
    }
    setPath(target)
  }
  function close(all: boolean) {
    const depth = history.state?.depth
    if (depth) history.go(all ? -depth : -1)
    else {
      history.replaceState(null, '', location.pathname + location.search)
      setPath('')
    }
  }
  const [destination, goTo] = useState('')
  function jump(id: string) {
    history.replaceState(null, '', '#' + id)
    goTo(id)
    setPath(id)
  }
  function afterExit() {
    if (!destination) return
    const section = document.getElementById(destination)
    section?.scrollIntoView()
    section?.setAttribute('tabindex', '-1')
    section?.focus({ preventScroll: true })
    goTo('')
  }
  return (
    <MotionConfig
      reducedMotion="user"
      skipAnimations={!!reduce}
      transition={{ duration: reduce ? 0 : 0.5, ease }}
    >
      <AnimatePresence>
        {loading && (
          <motion.div
            className="intro"
            aria-hidden
            inert
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            initial={{ clipPath: 'inset(0 0 0% 0)' }}
            transition={{ duration: 0.64, ease }}
          >
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Logo />
            </motion.div>
            <motion.div
              className="intro-line"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.85, ease }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <a className="skip" href="#collection">
        Skip to collection
      </a>
      <Header menu={() => open('menu')} />
      <main>
        <Hero open={open} blocked={!!layer} loading={loading} />
        <Gallery open={open} />
      </main>
      <AnimatePresence onExitComplete={afterExit}>
        {layer && <Overlay path={path} close={close} jump={jump} open={open} />}
      </AnimatePresence>
    </MotionConfig>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
