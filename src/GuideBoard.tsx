import { useEffect, useMemo, useState } from 'react'
import type { Locale } from './i18n'
import { guides } from './tips'
import './board.css'

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

export function GuideBoard({ locale, active }: { locale: Locale; active: boolean }) {
  const [topic, setTopic] = useState(0)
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
  const count = reduced ? letters.length : cursor.locale === locale ? cursor.count : 1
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

  function turn(step: number) {
    const total = guide.lines.length
    setTopic((current) => (current + step + total) % total)
    setCursor({ locale, count: 1 })
  }

  useEffect(() => {
    if (!active || hidden || reduced) return
    const id = window.setTimeout(
      () => {
        if (done) turn(1)
        else setCursor({ locale, count: count + 1 })
      },
      done ? 5000 : locale === 'en' ? 33 : 78,
    )
    return () => clearTimeout(id)
  }, [active, locale, count, topic, hidden, reduced, done])

  return (
    <section className="board">
      <button className="previous" aria-label={guide.previous} onClick={() => turn(-1)} />
      <div className="line" role="group" aria-label={text}>
        <span className="copy" aria-hidden="true">
          {guide.lines.map((line) => (
            <span key={line} className="sizer">
              {line}
            </span>
          ))}
          <span>
            <span className={active && !done ? 'writing' : undefined}>
              {active ? letters.slice(0, count).join('') : null}
            </span>
            <span className="remainder">{letters.slice(count).join('')}</span>
          </span>
        </span>
      </div>
      <button className="next" aria-label={guide.next} onClick={() => turn(1)} />
    </section>
  )
}
