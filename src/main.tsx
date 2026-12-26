import { restrictZoom } from './zoom'
import { RiverView } from './RiverView'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { messages, preference, resolveLocale } from './i18n'
import { destination } from './destination'
import githubIcon from './github.svg'
import { gameEmblem as gameIcon, gameWordmark as wordmark, emblem as councilIcon } from '@myaiworld/assets/branding'
import './style.css'
import { GuideBoard } from './GuideBoard'
import { updatePage } from './metadata'
import { About, copy, locales, pagePath } from './About'

const storageKey = 'myaiworld.language'
const portals = [
  { id: 'game', icon: gameIcon, url: import.meta.env.VITE_GAME_URL, port: 5175 },
  { id: 'council', icon: councilIcon, url: import.meta.env.VITE_COUNCIL_URL, port: 5173 },
] as const

function savedChoice() {
  const route = locales.find((id) => id !== 'en' && pagePath(id) === location.pathname)
  if (route) return route
  try {
    return preference(localStorage.getItem(storageKey))
  } catch {
    return 'auto'
  }
}

function browserLanguages() {
  return navigator.languages.length ? navigator.languages : [navigator.language]
}

function Home() {
  const [choice, setChoice] = useState(savedChoice)
  const [languages, setLanguages] = useState(browserLanguages)
  const locale = resolveLocale(choice, languages)
  const t = messages[locale]
  const about = useRef<HTMLDialogElement>(null)
  const [stage, setStage] = useState<'waiting' | 'entering' | 'visible'>('waiting')
  const reveal = useCallback((immediate = false) => {
    setStage((previous) => (immediate ? 'visible' : previous === 'waiting' ? 'entering' : previous))
  }, [])
  useEffect(restrictZoom, [])
  useEffect(() => {
    if (stage !== 'entering') return
    // Keep navigation reachable if browser settings suppress animationend.
    const timeout = window.setTimeout(() => reveal(true), 700)
    return () => clearTimeout(timeout)
  }, [stage, reveal])

  useEffect(() => {
    const refresh = () => setLanguages(browserLanguages())
    window.addEventListener('languagechange', refresh)
    return () => window.removeEventListener('languagechange', refresh)
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = copy[locale].title
    document.querySelector('meta[name="description"]')?.setAttribute('content', copy[locale].description)
  }, [locale, choice])

  function change(value: string) {
    const next = preference(value)
    setChoice(next)
    const path = next === 'auto' ? '/' : pagePath(next)
    history.replaceState(history.state, '', path + location.search + location.hash)
    updatePage(next === 'auto' ? 'en' : next)
    try {
      if (next === 'auto') localStorage.removeItem(storageKey)
      else localStorage.setItem(storageKey, next)
    } catch {
      // The selection still applies to the current page.
    }
  }

  return (
    <>
      <header>
        <button className="brand" aria-label={copy[locale].about} title={copy[locale].about}
          aria-haspopup="dialog" onClick={() => about.current?.showModal()}>
          <img src={gameIcon} alt="" width="76" height="76" />
          <img src={wordmark} alt="My AI World" width="225" height="43" />
        </button>
        <div className="resources">
          <a href="https://github.com/BuildAIWorld" aria-label="GitHub" title="GitHub">
            <img src={githubIcon} alt="" width="20" height="20" />
            <span>GitHub</span>
          </a>
          <a className="docs" href="https://buildaiworld.github.io/docs/" aria-label={t.docs} title={t.docs}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6M8 12h8m-8 4h6" />
            </svg>
            <span>{t.docs}</span>
          </a>
        </div>
        <label className="language">
          <span aria-hidden="true">{t.name}</span>
          <select aria-label={t.language} value={choice} onChange={(e) => change(e.target.value)}>
            <option value="auto">🌐 {t.auto}</option>
            {Object.entries(messages).map(([code, item]) => (
              <option key={code} value={code} lang={code}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </header>
      <RiverView locale={locale} reveal={reveal} stage={stage} />
      <main
        data-stage={stage}
        inert={stage !== 'visible'}
        onAnimationEnd={(e) => {
          if (e.animationName === 'arrive') setStage('visible')
        }}
      >
        <GuideBoard locale={locale} active={stage === 'visible'} />
        <div className="portals">
          {portals.map(({ id, icon, url, port }) => {
            const href = destination(url, location.hostname, port)
            const detail = !href
              ? t.unavailable
              : id === 'game' && import.meta.env.VITE_GAME_PREVIEW === 'true'
                ? t.preview
                : ''
            const label = detail ? t[id] + ' · ' + detail : t[id]
            const content = (
              <>
                <img src={icon} alt="" width="74" height="74" />
                <span className="portal-title">
                  <span className="full-title">{t[id]}</span>
                  <span className="short-title">{t.compact[id]}</span>
                  {detail && <small>{detail}</small>}
                </span>
                {href && (
                  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M5 4l7 8-7 8m8-16 7 8-7 8"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </>
            )
            return href ? (
              <a key={id} className={id} aria-label={label} href={href} referrerPolicy="no-referrer">
                {content}
              </a>
            ) : (
              <div key={id} className={id} role="group" aria-label={label}>
                {content}
              </div>
            )
          })}
        </div>
      </main>
      <dialog ref={about} className="about" aria-labelledby="about-title"
        onKeyDown={(event) => {
          if (event.key === 'Escape') event.stopPropagation()
        }}>
        <button aria-label={copy[locale].close} onClick={() => about.current?.close()}>×</button>
        <About locale={locale} host={location.hostname} game={portals[0].url}
          council={portals[1].url} preview={import.meta.env.VITE_GAME_PREVIEW === 'true'} />
      </dialog>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<Home />)
