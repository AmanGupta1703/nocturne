import { useRef, useState, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { num } from './data'

export const ease = [0.22, 0.76, 0.23, 1] as const
export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -4%' }}
      transition={{ duration: 0.85, ease, delay }}
    >
      {children}
    </motion.div>
  )
}

export function Magnetic({
  children,
  label,
  onClick,
  className = '',
}: {
  children: ReactNode
  label: string
  onClick: () => void
  className?: string
}) {
  const x = useMotionValue(0),
    y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 200, damping: 18 }),
    sy = useSpring(y, { stiffness: 200, damping: 18 })
  const reduce = useReducedMotion()
  return (
    <motion.button
      className={className}
      aria-label={label}
      onClick={onClick}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * 0.22)
        y.set((e.clientY - r.top - r.height / 2) * 0.22)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
      style={{ x: sx, y: sy }}
    >
      {children}
    </motion.button>
  )
}
export function Pager({
  index,
  total,
  change,
  label,
}: {
  index: number
  total: number
  change: (d: number) => void
  label: string
}) {
  return (
    <div className="pager flex items-center">
      <Magnetic label={'Previous ' + label} onClick={() => change(-1)} className="round">
        <ArrowLeft />
      </Magnetic>
      <Magnetic label={'Next ' + label} onClick={() => change(1)} className="round">
        <ArrowRight />
      </Magnetic>
      <div className="counter flex items-center tabular-nums" aria-hidden>
        {num(index)}
        <span className="track">
          <i style={{ width: 100 / total + '%', left: (index / total) * 100 + '%' }} />
        </span>
        <span className="opacity-65">{num(total - 1)}</span>
      </div>
    </div>
  )
}
export function LinkButton({ children, action }: { children: ReactNode; action: () => void }) {
  return (
    <button className="line-button" onClick={action}>
      {children}
      <ArrowUpRight size={20} />
    </button>
  )
}
export function Logo() {
  return (
    <a href="#exhibitions" className="logo flex items-center" aria-label="Nocturne home">
      <svg viewBox="0 0 42 42" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
        {Array.from({ length: 7 }, (_, i) => (
          <ellipse key={i} cx={21} cy={21} rx={19 - i * 2.4} ry={19} transform="rotate(35 21 21)" />
        ))}
      </svg>
      NOCTURNE
    </a>
  )
}

// Quiet, slowly beating chords. Nothing is initialized until the visitor opts in.
export function Sound() {
  const audio = useRef<{ ctx: AudioContext; master: GainNode } | null>(null)
  const [on, set] = useState(false)
  function toggle() {
    if (!audio.current) {
      const ctx = new AudioContext(),
        master = ctx.createGain()
      master.gain.value = 0
      master.connect(ctx.destination)
      ;[110, 110.18, 164.81, 220.1, 277.18, 329.63].forEach((hz, i) => {
        const wave = ctx.createOscillator(),
          level = ctx.createGain(),
          pulse = ctx.createOscillator(),
          depth = ctx.createGain()
        wave.frequency.value = hz
        level.gain.value = 0.08 / (1 + i * 0.6)
        depth.gain.value = level.gain.value * 0.92
        pulse.frequency.value = 0.045 + i * 0.012
        pulse.connect(depth).connect(level.gain)
        wave.connect(level).connect(master)
        pulse.start()
        wave.start()
      })
      audio.current = { ctx, master }
    }
    const { master, ctx } = audio.current
    void ctx.resume()
    master.gain.setTargetAtTime(on ? 0 : 0.58, ctx.currentTime, on ? 0.12 : 0.45)
    set(!on)
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Sound on' : 'Sound off'}
      className="sound flex items-center gap-2.5"
    >
      <span className="wave flex items-center" aria-hidden>
        {[4, 10, 16, 7, 13, 6, 3].map((h, i) => (
          <i key={i} style={{ height: h, animationDelay: -i * 0.23 + 's' }} />
        ))}
      </span>
      <span>Sound {on ? 'on' : 'off'}</span>
    </button>
  )
}
