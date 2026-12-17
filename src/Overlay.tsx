import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowUpRight, Maximize, Minimize, X } from 'lucide-react'
import { art, exhibitions, num, order, sections, works } from './data'
import { ease, LinkButton, Pager } from './ui'
import type { Navigate } from './Gallery'

function Menu({ jump }: { jump: (target: string) => void }) {
  const [preview, hover] = useState(0)
  return (
    <div className="menu-page">
      <nav aria-label="All sections">
        {sections.map((s, i) => (
          <motion.a
            key={s}
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 + i * 0.045, ease }}
            onMouseEnter={() => hover(i)}
            onFocus={() => hover(i)}
            href={'#' + s.toLowerCase()}
            onClick={(e) => {
              e.preventDefault()
              jump(s.toLowerCase())
            }}
          >
            <small className="label">{num(i)}</small>
            <span className="display">{s}</span>
            <ArrowUpRight />
          </motion.a>
        ))}
      </nav>
      <div className="menu-preview">
        <AnimatePresence>
          <motion.img
            key={preview}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease }}
            src={art(['umbra', 'bloom', 'ito', 'tide', 'fold'][preview])}
            alt=""
          />
        </AnimatePresence>
      </div>
    </div>
  )
}

function Exhibition({ index, open }: Navigate & { index: number }) {
  const show = exhibitions[index]
  return (
    <div className="show-page">
      <div className="show-text">
        <span className="kicker">{show.artist}</span>
        <h2>
          {show.title[0]} <em>{show.title[1]}</em>
        </h2>
        <span className="label">{show.dates}</span>
        <p>{show.text}</p>
        <LinkButton action={() => open('work/' + works[index].id)}>Explore works</LinkButton>
      </div>
      <div className="show-pair">
        {works
          .filter((w) => w.show === index)
          .map((w) => (
            <button key={w.id} onClick={() => open('work/' + w.id)}>
              <div className="overflow-hidden">
                <img src={art(w.id)} alt={w.alt} />
              </div>
              <span>
                {w.title}, {w.year} <ArrowUpRight size={18} />
              </span>
            </button>
          ))}
      </div>
    </div>
  )
}

function Detail({
  index,
  open,
  zoom,
  toggle,
  subset,
}: Navigate & { index: number; zoom: boolean; toggle: () => void; subset: number[] }) {
  const work = works[index],
    s = exhibitions[work.show]
  const pos = subset.indexOf(index)
  const change = (step: number) =>
    open('work/' + works[subset[(pos + step + subset.length) % subset.length]].id, true)
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.altKey || e.ctrlKey) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') change(e.key === 'ArrowLeft' ? -1 : 1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <div className={'detail-page' + (zoom ? ' expanded' : '')}>
      <button
        className={'art-stage ' + (index < 3 ? 'landscape' : 'vertical')}
        onClick={toggle}
        aria-label={zoom ? 'Exit expanded view' : 'Expand artwork'}
      >
        <motion.img
          key={work.id}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease }}
          src={art(work.id)}
          alt={work.alt}
        />
        <span>{zoom ? <Minimize /> : <Maximize />}</span>
      </button>
      <div className="detail-text">
        {!zoom && (
          <div aria-live="polite">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease }}
            >
              <span className="kicker">{s.artist}</span>
              <h2>{work.title}</h2>
              <span className="label">
                {work.medium} &nbsp; / &nbsp; {work.year}
              </span>
              <p>{work.text}</p>
              {subset.length > 2 && (
                <LinkButton action={() => open('exhibition/' + s.slug)}>
                  View {s.title.join(' ')}
                </LinkButton>
              )}
            </motion.div>
          </div>
        )}
        <Pager index={pos} total={subset.length} change={change} label="artwork" />
      </div>
    </div>
  )
}

function Essay() {
  return (
    <article className="article">
      <span className="kicker">Curator’s journal</span>
      <h2>
        How long is <em>a second look?</em>
      </h2>
      <span className="label">Mara Ellis &nbsp; / &nbsp; 12 September 2026</span>
      <img src={art('umbra')} alt={works[0].alt} />
      <p>
        The first thing I saw in Ren Ito’s <em>Umbra</em> was red. The second was the little black coat.
        It took me a week to notice that the person wearing it stands far enough back from the edge to
        take one more step.
      </p>
      <p>
        I know this because I kept a list. While we were hanging the exhibition, I opened the same image
        each morning and wrote down the first thing I hadn’t seen the day before. On Thursday it was a
        seam of snow. On Friday, that small allowance of ground.
      </p>
      <p>
        We tend to describe the time we spend with a picture in minutes. I’m beginning to think the more
        interesting measure might be the days between visits. Something happens to a picture while we’re
        away from it.
      </p>
      <figure>
        <img src={art('pine')} alt={works[3].alt} />
        <figcaption>
          Ren Ito, <em>Still Point</em>, 2026
        </figcaption>
      </figure>
      <p>
        In my memory, the red sun in the second photograph grew until it occupied nearly as much sky as
        the first. When I opened the file again I laughed. There it was, small enough to cover with my
        thumb.
      </p>
      <p>
        It’s a pleasure peculiar to a gallery that lives on a screen. You can close it on Monday, let it
        wander around in your head, then come back on Friday and find out what you’ve moved.
      </p>
    </article>
  )
}

export function layerFor(hash: string) {
  const [type, id] = hash.split('/')
  if (type === 'menu' || hash === 'essay/second-look') return type
  if (type === 'work' && works.some((w) => w.id === id)) return type
  if (type === 'exhibition' && exhibitions.some((s) => s.slug === id)) return type
  return ''
}

export function Overlay({
  path,
  open,
  close,
  jump,
}: Navigate & { path: string; close: (all: boolean) => void; jump: (id: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [zoom, setZoom] = useState(false)
  const type = layerFor(path),
    id = path.split('/')[1]
  const inShow = history.state?.fromShow
  const work = works.findIndex((w) => w.id === id)
  const items =
    typeof inShow === 'number' ? works.flatMap((w, i) => (w.show === inShow ? [i] : [])) : order
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = old
    }
  }, [])
  useLayoutEffect(() => {
    setZoom(false)
    ref.current!.scrollTop = 0
    ref.current!.querySelector<HTMLButtonElement>('.close')?.focus({ preventScroll: true })
  }, [type])
  return (
    <motion.dialog
      ref={ref}
      aria-label={type === 'work' ? 'Artwork details' : type}
      onCancel={(e) => {
        e.preventDefault()
        zoom ? setZoom(false) : close(false)
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.32, ease }}
    >
      <div className="layer-top">
        {history.state?.depth > 1 ? (
          <button onClick={() => close(false)}>
            <ArrowLeft size={18} />
            Back
          </button>
        ) : (
          <span className="label">
            Nocturne &nbsp; / &nbsp; {type === 'work' ? 'Artwork' : type === 'essay' ? 'Journal' : type}
          </span>
        )}
        <button className="close" aria-label="Close" onClick={() => close(true)}>
          Close <X size={22} />
        </button>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={type}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.32, ease }}
        >
          {type === 'menu' ? (
            <Menu jump={jump} />
          ) : type === 'essay' ? (
            <Essay />
          ) : type === 'exhibition' ? (
            <Exhibition index={exhibitions.findIndex((s) => s.slug === id)} open={open} />
          ) : (
            <Detail index={work} open={open} zoom={zoom} toggle={() => setZoom(!zoom)} subset={items} />
          )}
        </motion.div>
      </AnimatePresence>
    </motion.dialog>
  )
}
