import { animate, useInView } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { PROGRAMMES } from '../data'
import { Reveal, SectionHeading } from './ui'

function Counter({ to, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration: 1.6, ease: 'easeOut', onUpdate: (x) => setV(Math.round(x)) })
    return () => c.stop()
  }, [inView, to])
  return (
    <span ref={ref}>
      {v}
      {suffix}
    </span>
  )
}

const STATS = [
  { value: 6, label: 'Max members per union' },
  { value: PROGRAMMES.length, label: 'Eligible programmes' },
  { value: 1, label: 'Student per programme, per union' },
  { value: 3, label: 'Event tiers: College, State, National' },
]

const BEFORE = [
  'Teams form only inside one class or programme',
  'Hard to find a designer, a coder and a domain expert together',
  'Wins and certificates stay scattered and unverified',
  'Meetups are planned in noisy chat threads',
]
const AFTER = [
  'Unions mix up to six different programmes by design',
  'Discover students by interests and connect with a request',
  'Results are backed by proof and verified by faculty',
  'Unions decide meetups and plans with simple polls',
]

export default function About() {
  return (
    <section id="about" className="relative px-5 py-24">
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading title="Great ideas happen between disciplines">
          Most student teams are built from one classroom. UNITE helps you meet people from other programmes and build
          teams that bring different skills to the table.
        </SectionHeading>

        {/* The rules in numbers, as one ruled row rather than four boxes */}
        <dl className="grid grid-cols-2 gap-y-6 border-y border-line py-6 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="px-2 text-center">
              <dd className="font-display text-4xl font-bold tabular-nums">
                <Counter to={s.value} />
              </dd>
              <dt className="mt-1 text-sm text-muted">{s.label}</dt>
            </div>
          ))}
        </dl>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          <Reveal>
            <div className="glass h-full rounded-3xl p-8">
              <h3 className="mb-5 font-display text-xl font-semibold text-muted">Without UNITE</h3>
              <ul className="space-y-4">
                {BEFORE.map((t) => (
                  <li key={t} className="flex gap-3 text-muted">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-rose-500/15 text-rose-400">
                      <X size={14} />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="glass h-full rounded-3xl p-8">
              <h3 className="mb-5 font-display text-xl font-semibold">With UNITE</h3>
              <ul className="space-y-4">
                {AFTER.map((t) => (
                  <li key={t} className="flex gap-3">
                    <span className="bg-gradient-brand mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-white">
                      <Check size={14} />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
