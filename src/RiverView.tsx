import { useCallback, useEffect, useRef, useState } from 'react'
import type { Locale } from './i18n'
import { gameEmblem as emblem } from '@myaiworld/assets/branding'

const loading = {
  'zh-Hans': ['正在加载世界…', '正在准备场景…', '跳过动画'],
  'zh-Hant': ['正在載入世界…', '正在準備場景…', '略過動畫'],
  en: ['Loading the world…', 'Preparing the scene…', 'Skip intro'],
  ja: ['世界を読み込み中…', 'シーンを準備中…', 'スキップ'],
  ko: ['세계 불러오는 중…', '장면 준비 중…', '건너뛰기'],
} as const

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
  stage,
}: {
  stage: 'waiting' | 'entering' | 'visible'
  locale: Locale
  reveal: (immediate?: boolean) => void
}) {
  const [enabled, setEnabled] = useState(false)
  const [preparing, setPreparing] = useState(false)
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
  const skip = useCallback(() => {
    if (played.current) return
    played.current = true
    player.current?.skipIntro()
    reveal(true)
  }, [reveal])
  useEffect(() => {
    if (stage !== 'waiting') return
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !(event.target instanceof HTMLSelectElement)) skip()
    }
    const timer = window.setTimeout(skip, 3000)
    window.addEventListener('keydown', escape)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', escape)
    }
  }, [stage, skip])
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
    let frame = 0
    const fail = () => {
      if (active) {
        setEnabled(false)
        reveal(true)
      }
    }
    element.addEventListener('webglcontextlost', fail)
    async function load() {
      const { start } = await import('./river')
      if (!active) return
      setPreparing(true)
      // Allow one paint before building geometry on the main thread.
      await new Promise<void>((resolve) => {
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => resolve())
        })
      })
      if (!active) return
      player.current = start(
        element!,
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
    }
    load().catch(fail)
    return () => {
      active = false
      cancelAnimationFrame(frame)
      element.removeEventListener('webglcontextlost', fail)
      player.current?.dispose()
      player.current = null
      setPreparing(false)
      setReady(false)
      setPaused(false)
    }
  }, [enabled, reveal])
  const [label, pause, resume] = labels[locale]
  const [downloading, building, skipLabel] = loading[locale]
  return (
    <>
      {stage !== 'visible' && (
        <div className="launch" data-stage={stage}>
          <div className="crest">
            <img src={emblem} width="88" height="88" alt="" />
          </div>
          {stage === 'waiting' && (
            <>
              <span role="status">{preparing ? building : downloading}</span>
              <button onClick={skip}>{skipLabel}</button>
            </>
          )}
        </div>
      )}
      {enabled && <canvas ref={canvas} className="river" aria-hidden="true" />}
      {enabled && <canvas ref={overlay} className="effects" aria-hidden="true" />}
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
  )
}
