import { useState } from 'react'
import { ArrowUp, ArrowUpRight, LayoutGrid, Rows3 } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { art, exhibitions, num, order, works } from './data'
import { ease, LinkButton, Logo, Pager, Reveal } from './ui'

export type Navigate = { open: (path: string, replace?: boolean) => void }

function Collection({ open }: Navigate) {
  const reduced = useReducedMotion()
  const [list, setList] = useState(false)
  return (
    <section className="section" id="collection">
      <Reveal className="collection-heading flex items-end justify-between">
        <div>
          <span className="kicker">The collection</span>
          <h2>
            Selected <em>works</em>
            <sup>06</sup>
          </h2>
        </div>
        <div className="view-switch flex">
          <button aria-label="Gallery view" aria-pressed={!list} onClick={() => setList(false)}>
            <LayoutGrid />
          </button>
          <button aria-label="List view" aria-pressed={list} onClick={() => setList(true)}>
            <Rows3 />
          </button>
        </div>
      </Reveal>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={String(list)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className={list ? 'art-list' : 'art-grid'}
        >
          {order.map((n, k) => {
            const w = works[n]
            return (
              <Reveal key={n} className={'piece piece-' + w.id}>
                <button onClick={() => open('work/' + w.id)}>
                  {list && <span className="label">{num(k)}</span>}
                  <span className="piece-image">
                    <motion.img
                      src={art(w.id)}
                      loading="lazy"
                      alt={w.alt}
                      initial={list || reduced ? false : { clipPath: 'inset(0 0 22% 0)' }}
                      whileInView={{ clipPath: 'inset(0 0 0% 0)' }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.2, ease }}
                    />
                    {!list && (
                      <span className="view-badge">
                        <ArrowUpRight size={32} />
                      </span>
                    )}
                  </span>
                  <span className="piece-info">
                    <span className="display">{w.title}</span>
                    <span>{exhibitions[w.show].artist}</span>
                    <span>{w.year}</span>
                  </span>
                  {list && <ArrowUpRight />}
                </button>
              </Reveal>
            )
          })}
        </motion.div>
      </AnimatePresence>
    </section>
  )
}

function Artists({ open }: Navigate) {
  const [index, select] = useState(0)
  const artist = exhibitions[index]
  return (
    <section className="section artists" id="artists" aria-label="Artists">
      <Reveal className="artist-layout">
        <div className="portrait">
          <AnimatePresence>
            <motion.img
              key={index}
              initial={{ opacity: 0, scale: 1.07 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease }}
              src={art(artist.portrait)}
              alt={artist.artist}
              loading="lazy"
            />
          </AnimatePresence>
        </div>
        <div className="artist-bio">
          <span className="kicker">Artist spotlight</span>
          <div aria-live="polite">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease }}
            >
              <h2>
                {artist.artist.split(' ')[0]} <em>{artist.artist.split(' ')[1]}</em>
              </h2>
              <div className="label">
                {artist.city} &nbsp; / &nbsp; {artist.practice}
              </div>
              <p>{artist.bio}</p>
              <LinkButton action={() => open('exhibition/' + artist.slug)}>View exhibition</LinkButton>
            </motion.div>
          </div>
          <Pager
            index={index}
            total={exhibitions.length}
            label="artist"
            change={(d) => select((index + d + 3) % 3)}
          />
        </div>
      </Reveal>
    </section>
  )
}

function Timeline({ open }: Navigate) {
  return (
    <section className="section timeline" id="timeline">
      <Reveal>
        <span className="kicker">Exhibition timeline</span>
        <h2>
          The <em>programme</em>
        </h2>
      </Reveal>
      {exhibitions.map((s, i) => (
        <Reveal key={s.slug}>
          <button className="timeline-row" onClick={() => open('exhibition/' + s.slug)}>
            <span>{s.dates}</span>
            <span className="display">{s.title.join(' ')}</span>
            <span>{s.artist}</span>
            <img src={art(works[i].id)} alt="" loading="lazy" />
            <ArrowUpRight size={28} />
          </button>
        </Reveal>
      ))}
    </section>
  )
}

export function Gallery({ open }: Navigate) {
  return (
    <>
      <Collection open={open} />
      <Artists open={open} />
      <Timeline open={open} />
      <section id="journal" className="journal">
        <Reveal>
          <span className="kicker">Curator’s journal</span>
          <h2>
            How long is
            <br /> <em>a second look?</em>
          </h2>
          <p>On the time we give to a still image, by Mara Ellis.</p>
          <LinkButton action={() => open('essay/second-look')}>Read essay</LinkButton>
        </Reveal>
      </section>
      <footer>
        <Logo />
        <span>© 2026 Nocturne Digital Gallery</span>
        <a href="#exhibitions">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
    </>
  )
}
