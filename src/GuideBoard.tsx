import { useEffect, useMemo, useState } from 'react'
import type { Locale } from './i18n'
import { guides } from './tips'
import './board.css'

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

export function GuideBoard({ locale, active }: { locale: Locale; active: boolean }) {
  const [topic, setTopic] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hidden, setHidden] = useState(document.hidden)
  const [reduced, setReduced] = useState(reducedMotion.matches)
  const [cursor, setCursor] = useState({ locale, count: 1 })
  const guide = guides[locale]
  const text = guide.lines[topic]!
  const letters = useMemo(() => {
    if (!Intl.Segmenter) return Array.from(text)
    const segments = new Intl.Segmenter(locale).segment(text)
    return Array.from(segments, (item) => item.segment)
  }, [locale, text])
  const count =
    reduced || (paused && cursor.locale !== locale)
      ? letters.length
      : cursor.locale === locale
        ? cursor.count
        : 1
  const done = count >= letters.length

  useEffect(() => {
    const visibility = () => setHidden(document.hidden)
    const motion = () => setReduced(reducedMotion.matches)
    document.addEventListener('visibilitychange', visibility)
    reducedMotion.addEventListener('change', motion)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      reducedMotion.removeEventListener('change', motion)
    }
  }, [])

  function next() {
    setTopic((topic + 1) % guide.lines.length)
    setCursor({ locale, count: paused ? Infinity : 1 })
  }

  useEffect(() => {
    if (!active || paused || hidden || reduced) return
    const id = window.setTimeout(
      () => {
        if (done) next()
        else setCursor({ locale, count: count + 1 })
      },
      done ? 5000 : locale === 'en' ? 33 : 78,
    )
    return () => clearTimeout(id)
  }, [active, locale, count, topic, paused, hidden, reduced])

  return (
    <section className="board">
      <button
        className="line"
        aria-label={text + ' ' + (done ? guide.next : guide.complete)}
        onClick={() => (done ? next() : setCursor({ locale, count: letters.length }))}
      >
        <span className="copy" aria-hidden="true">
          {guide.lines.map((line) => (
            <span key={line} className="sizer">
              {line}
            </span>
          ))}
          <span>
            <span className={!active || done || paused ? undefined : 'writing'}>
              {active ? letters.slice(0, count).join('') : null}
            </span>
            <span className="remainder">{letters.slice(count).join('')}</span>
          </span>
        </span>
        <span className="advance" aria-hidden="true" />
      </button>
      {!reduced && (
        <button
          className="pause"
          aria-label={paused ? guide.resume : guide.pause}
          onClick={() => setPaused(!paused)}
        >
          <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M4 2L18 10L4 18Z' : 'M4 3h4v14H4z M12 3h4v14h-4z'} />
          </svg>
        </button>
      )}
    </section>
  )
}
