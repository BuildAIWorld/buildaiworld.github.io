import { useEffect, useRef, useState } from 'react'
import type { Locale } from './i18n'

const labels = {
  'zh-Hans': ['场景演示', '暂停演示', '继续演示'],
  'zh-Hant': ['場景演示', '暫停演示', '繼續演示'],
  en: ['World demo', 'Pause demo', 'Resume demo'],
  ja: ['デモ映像', 'デモを一時停止', 'デモを再開'],
  ko: ['시연 장면', '시연 일시 정지', '시연 재생'],
} as const

export function RiverView({
  locale,
  reveal,
}: {
  locale: Locale
  reveal: (immediate?: boolean) => void
}) {
  const [enabled, setEnabled] = useState(false)
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const overlay = useRef<HTMLCanvasElement>(null)
  const language = useRef(locale)
  const played = useRef(false)
  const player = useRef<ReturnType<typeof import('./river').start> | null>(null)
  useEffect(() => {
    language.current = locale
    player.current?.refresh()
  }, [locale])
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      if (motion.matches) reveal(true)
      setEnabled(!motion.matches)
    }
    motion.addEventListener('change', update)
    update()
    return () => motion.removeEventListener('change', update)
  }, [reveal])
  useEffect(() => {
    const element = canvas.current
    if (!enabled || !element) return
    let active = true
    const fail = () => {
      if (active) {
        setEnabled(false)
        reveal(true)
      }
    }
    element.addEventListener('webglcontextlost', fail)
    import('./river')
      .then(({ start }) => {
        if (active)
          player.current = start(
            element,
            () => {
              if (!active) return
              played.current = true
              setReady(true)
              reveal()
            },
            fail,
            !played.current,
            overlay.current!,
            () => language.current,
          )
      })
      .catch(fail)
    return () => {
      active = false
      element.removeEventListener('webglcontextlost', fail)
      player.current?.dispose()
      player.current = null
      setReady(false)
      setPaused(false)
    }
  }, [enabled, reveal])
  const [label, pause, resume] = labels[locale]
  return enabled ? (
    <>
      <canvas ref={canvas} className="river" aria-hidden="true" />
      <canvas ref={overlay} className="effects" aria-hidden="true" />
      {ready && (
        <button
          className="demo"
          aria-label={paused ? resume : pause}
          onClick={() => {
            player.current?.pause(!paused)
            setPaused(!paused)
          }}
        >
          <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span> {label}
        </button>
      )}
    </>
  ) : null
}
