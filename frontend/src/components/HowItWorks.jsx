import { STEPS } from '../data'
import { Reveal, SectionHeading } from './ui'

export default function HowItWorks() {
  return (
    <section id="how" className="relative px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading title="How it works" />
        <ol className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 0.05}>
              <li className="flex gap-4">
                <span className="font-display text-4xl leading-none font-bold text-violet-500 tabular-nums">{i + 1}</span>
                <div>
                  <h3 className="font-display text-lg font-semibold">{s.title}</h3>
                  <p className="mt-1 text-muted">{s.body}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
