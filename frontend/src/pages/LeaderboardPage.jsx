import { BadgeCheck, Trophy, User, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../api'
import { Empty, ProgrammeChip, Skeleton, SlotDots } from '../components/app/kit'
import { useAuth, useToast } from '../context'
import { HOST_CATEGORIES, POSITIONS } from '../data'
import { formatPoints } from '../lib/format'
import { btn } from '../lib/styles'

const KINDS = [
  ['union', 'Unions', Users],
  ['solo', 'Solo', User],
]

export default function LeaderboardPage() {
  const toast = useToast()
  const { user } = useAuth()
  // ?type=solo shows students ranked by their own verified points
  const [params, setParams] = useSearchParams()
  const solo = params.get('type') === 'solo'
  const [unionRows, setUnionRows] = useState(null)
  const [soloRows, setSoloRows] = useState(null)
  const [myUnions, setMyUnions] = useState(new Set())

  useEffect(() => {
    api('/leaderboard')
      .then((d) => setUnionRows(d.leaderboard))
      .catch((e) => toast(e.message, 'error'))
    api('/solo-leaderboard')
      .then((d) => setSoloRows(d.leaderboard))
      .catch((e) => toast(e.message, 'error'))
    api('/groups/mine')
      .then((d) => setMyUnions(new Set(d.groups.map((g) => g.id))))
      .catch(() => {})
  }, [toast])

  const rows = solo ? soloRows : unionRows
  const mine = solo ? new Set([user.id]) : myUnions
  const linkTo = (r) => (solo ? `/students/${r.id}` : `/groups/${r.id}`)

  const ranked = (rows || []).filter((r) => Number(r.points) > 0)
  const unranked = (rows || []).filter((r) => Number(r.points) === 0)

  return (
    <div className="space-y-8">
      <section>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Leaderboard</h1>
        <p className="mt-1 max-w-xl text-muted">
          {solo
            ? 'Students ranked by verified solo points.'
            : 'Unions ranked by points verified by faculty.'}
        </p>
        <div role="tablist" aria-label="Leaderboard" className="glass mt-5 inline-flex rounded-full p-1">
          {KINDS.map(([key, label, Icon]) => (
            <button
              key={key}
              role="tab"
              aria-selected={(key === 'solo') === solo}
              onClick={() => setParams(key === 'solo' ? { type: 'solo' } : {}, { replace: true })}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${(key === 'solo') === solo ? 'bg-gradient-brand text-white' : 'text-muted hover:text-ink'}`}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>
      </section>

      {!rows ? (
        <Skeleton className="h-72" />
      ) : ranked.length === 0 ? (
        <Empty
          icon={Trophy}
          title="No verified points yet"
          action={
            user.role === 'student' && (
              <Link to={solo ? '/claims?type=solo' : '/claims'} className={btn.primary}>
                {solo ? 'Submit a solo result' : 'Submit a result'}
              </Link>
            )
          }
        >
          {solo ? 'Once faculty approve a student’s first solo result, they appear here.' : 'Once faculty approve a union’s first result, it appears here.'}
        </Empty>
      ) : (
        <section aria-labelledby="rank-h">
          <h2 id="rank-h" className="sr-only">
            Rankings
          </h2>
          {/* One plain list: rank, name, points. The top three are marked by a bolder red rank, nothing more. */}
          <ol className="glass divide-y divide-line overflow-hidden rounded-2xl">
            {ranked.map((g) => {
              const isMine = mine.has(g.id)
              return (
                <li key={g.id}>
                  <Link
                    to={linkTo(g)}
                    className={`flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--bg-2)] sm:gap-5 sm:px-6 ${isMine ? 'bg-violet-500/[0.06]' : ''}`}
                  >
                    <span
                      className={`w-8 shrink-0 text-center font-display tabular-nums ${g.rank <= 3 ? 'text-2xl font-bold text-violet-500' : 'text-lg font-semibold text-muted'}`}
                    >
                      {g.rank}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">
                        {g.name}
                        {isMine && <span className="ml-2 text-xs font-semibold text-violet-500">{solo ? 'You' : 'Your union'}</span>}
                      </p>
                      <div className="mt-0.5 flex min-w-0 items-center gap-3 text-xs text-muted">
                        {solo ? (
                          g.programmeId && <ProgrammeChip id={g.programmeId} level={g.programmeLevel} name={g.programmeName} />
                        ) : (
                          <span className="flex items-center gap-1.5">
                            <SlotDots count={g.memberCount} size={7} /> {g.memberCount}/6
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <BadgeCheck size={13} /> {g.wins} verified
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 text-right">
                      <span className="font-display text-xl font-bold tabular-nums">{formatPoints(g.points)}</span>
                      <span className="ml-1 text-xs text-muted">pts</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ol>
          {unranked.length > 0 && (
            <p className="mt-4 flex items-center gap-2 text-sm text-muted">
              <Users size={15} /> {unranked.length} more {solo ? 'student' : 'union'}
              {unranked.length > 1 ? 's' : ''} without verified points yet.
            </p>
          )}
        </section>
      )}

      <section className="glass rounded-3xl p-6">
        <h2 className="font-display text-lg font-semibold">How points work</h2>
        <p className="mt-1 text-sm text-muted">
          Base points by result, multiplied by who hosted the event. When unions enter an event together, every union in the team receives the full points. Solo
          results use the same table.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[28rem] text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th className="py-2 font-medium">Result</th>
                {HOST_CATEGORIES.map((c) => (
                  <th key={c.key} className="py-2 text-right font-medium">
                    {c.label} ×{c.multiplier.toFixed(1)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {POSITIONS.map((p) => (
                <tr key={p.key} className="border-t border-line">
                  <td className="py-1.5">{p.label}</td>
                  {HOST_CATEGORIES.map((c) => (
                    <td key={c.key} className="py-1.5 text-right tabular-nums">
                      {formatPoints(p.base * c.multiplier)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
