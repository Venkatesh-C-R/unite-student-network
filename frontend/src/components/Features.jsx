import { BadgeCheck, Search, ShieldCheck, Trophy, UserRound, Users, Vote } from 'lucide-react'
import { Reveal, SectionHeading } from './ui'

const FEATURES = [
  { icon: Users, title: 'Interdisciplinary unions', body: 'Create or join a union of up to six — one student from each programme. Every join is checked on the server, so the rules can’t be broken.' },
  { icon: UserRound, title: 'Simple profiles', body: 'Just About, Interests and Links — add GitHub, LinkedIn, LeetCode or any URL you like.' },
  { icon: Search, title: 'Discover & connect', body: 'Search students by programme and interests, then send a friend request. Friends can be from any programme.' },
  { icon: Vote, title: 'Union polls', body: 'Decide meetups, roles and plans together. One vote per member, per poll.' },
  { icon: Trophy, title: 'Union leaderboard', body: 'Points scale with where the event was hosted: College, State or National.' },
  { icon: BadgeCheck, title: 'Verified achievements', body: 'Submit your result with a certificate or proof. Faculty approve or reject — only verified wins count.' },
  { icon: ShieldCheck, title: 'Campus-only & safe', body: 'Sign up with your PSG email. Report or block anyone, any time.' },
]

export default function Features() {
  return (
    <section id="features" className="relative px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading title="What you can do">No feeds, no noise. Just the tools to find the right people and get credit for your work.</SectionHeading>
        {/* A plain list under a rule, not a grid of identical cards */}
        <ul className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => {
            const Icon = f.icon
            return (
              <Reveal key={f.title} delay={(i % 3) * 0.05}>
                <li className="border-t border-line pt-5">
                  <h3 className="flex items-center gap-2.5 font-display text-lg font-semibold">
                    <Icon size={20} className="shrink-0 text-violet-500" aria-hidden="true" />
                    {f.title}
                  </h3>
                  <p className="mt-2 text-muted">{f.body}</p>
                </li>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
