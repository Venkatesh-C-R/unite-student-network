import { useState } from 'react'

// Shows user-written text with every http(s) link made clickable. React escapes the text, so a
// caption can never inject HTML; only plain http and https addresses become links.
const URL_RE = /(https?:\/\/[^\s<>"]+)/gi
const TRAILING = /[.,;:!?'")\]]+$/ // punctuation right after a link belongs to the sentence

export function LinkedText({ text }) {
  return text.split(URL_RE).map((part, i) => {
    if (i % 2 === 0) return part
    const end = part.match(TRAILING)?.[0] ?? ''
    const url = end ? part.slice(0, -end.length) : part
    return (
      <span key={i}>
        <a href={url} target="_blank" rel="noopener noreferrer nofollow ugc" className="font-semibold break-all text-violet-500 hover:underline">
          {url}
        </a>
        {end}
      </span>
    )
  })
}

// A caption that folds after about five lines, with "Show more" / "Show less"
export function Caption({ text, limit = 320 }) {
  const [open, setOpen] = useState(false)
  // Never cut a link in half: if the fold falls inside one, fold after it instead
  let cut = limit
  for (const m of text.matchAll(URL_RE)) if (m.index < cut && m.index + m[0].length > cut) cut = m.index + m[0].length
  const long = text.length > cut
  const shown = long && !open ? `${text.slice(0, cut).trimEnd()} …` : text
  return (
    <div className="text-sm break-words whitespace-pre-line">
      <LinkedText text={shown} />
      {long && (
        <button type="button" onClick={() => setOpen((o) => !o)} className="ml-1 font-semibold text-muted hover:underline">
          {open ? 'Show less' : 'Show more'}
        </button>
      )}
    </div>
  )
}
