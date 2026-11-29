import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect } from 'react'
import { programmeColor, shortProgramme } from '../../lib/programme'
import { btn } from '../../lib/styles'

// Deep tones from the poster palette; white initials stay readable (contrast above 4.5:1) on every one
const AVATAR_COLORS = ['#9c1e1e', '#1f6f6b', '#8a5a12', '#2f3c7e', '#556b2f', '#6d2e46', '#a63d1c', '#3f5566', '#7a4e2d', '#4a6e8c']

// The same name always gets the same colour, so people are easy to tell apart in a list
function avatarColor(name = '') {
  let h = 0
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)) >>> 0
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}

export function Avatar({ name, size = 40, color }) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full font-display font-bold text-white"
      style={{ width: size, height: size, fontSize: size * 0.36, background: color || avatarColor(name) }}
      aria-hidden="true"
    >
      {initials}
    </span>
  )
}

export function ProgrammeChip({ id, level, name, className = '' }) {
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 truncate rounded-full border border-line px-2.5 py-0.5 text-xs font-medium ${className}`}
      title={`${level} · ${name}`}
    >
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: programmeColor(id) }} />
      <span className="truncate">{shortProgramme(level, name)}</span>
    </span>
  )
}

// Six slots: filled ones show who holds them, empty ones show room left
export function SlotDots({ count, max = 6, size = 10 }) {
  return (
    <span className="inline-flex gap-1" aria-label={`${count} of ${max} members`}>
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          className={`rounded-full ${i < count ? 'bg-gradient-brand' : 'border border-line'}`}
          style={{ width: size, height: size }}
        />
      ))}
    </span>
  )
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-2xl bg-violet-500/10 ${className}`} />
}

export function Empty({ icon: Icon, title, children, action }) {
  return (
    <div className="glass flex flex-col items-center rounded-3xl px-6 py-12 text-center">
      {Icon && (
        <span className="bg-gradient-brand mb-4 grid h-14 w-14 place-items-center rounded-2xl text-white">
          <Icon size={24} />
        </span>
      )}
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      {children && <p className="mt-1 max-w-sm text-sm text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Dialog({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // grid-cols-[minmax(0,1fr)]: long unbreakable content (an event name) cannot widen the dialog past a phone screen
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[85] grid grid-cols-[minmax(0,1fr)] place-items-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="relative my-8 w-full max-w-md min-w-0 rounded-3xl bg-surface-strong p-5 shadow-2xl sm:p-7"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 className="font-display text-xl font-bold">{title}</h2>
              <button onClick={onClose} className={btn.icon} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
