import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { en } from './locales/en.ts'
import { pt } from './locales/pt.ts'

export const STORAGE_KEY = 'equipiada-lang'
export const languages = ['pt', 'en'] as const
export type Language = (typeof languages)[number]

export function normalizeLanguage(raw?: string | null): Language | null {
  if (!raw) return null
  const value = raw.trim().toLowerCase()
  if (value === 'en' || value.startsWith('en-') || value.startsWith('en_')) return 'en'
  if (value === 'pt' || value.startsWith('pt-') || value.startsWith('pt_')) return 'pt'
  return null
}

function readStoredLanguage(): Language | null {
  try {
    return normalizeLanguage(globalThis.localStorage?.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

function saveStoredLanguage(lang: Language) {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, lang)
  } catch {
    // Keep working when persistent storage is disabled.
  }
}

export function detectLanguage(options?: {
  search?: string
  stored?: string | null
  navigatorLanguages?: readonly string[]
}): Language {
  const search = options?.search ?? (typeof globalThis.location !== 'undefined' ? globalThis.location.search : '')
  const queryLang = normalizeLanguage(new URLSearchParams(search).get('lang'))
  if (queryLang) return queryLang

  const storedLang = options && 'stored' in options
    ? normalizeLanguage(options.stored)
    : readStoredLanguage()
  if (storedLang) return storedLang

  const preferred = options?.navigatorLanguages
    ?? (typeof globalThis.navigator !== 'undefined'
      ? (globalThis.navigator.languages?.length ? globalThis.navigator.languages : [globalThis.navigator.language])
      : [])
  for (const candidate of preferred) {
    const matched = normalizeLanguage(candidate)
    if (matched) return matched
  }
  return 'pt'
}

export const resources = {
  pt: { translation: pt },
  en: { translation: en },
} as const

export function currentLanguage(): Language {
  return normalizeLanguage(i18n.resolvedLanguage ?? i18n.language) ?? 'pt'
}

export function setLanguage(lang: Language) {
  saveStoredLanguage(lang)
  if (typeof globalThis.location !== 'undefined' && typeof globalThis.history !== 'undefined') {
    const params = new URLSearchParams(globalThis.location.search)
    if (params.has('lang')) {
      params.set('lang', lang)
      const query = params.toString()
      globalThis.history.replaceState(
        globalThis.history.state,
        '',
        globalThis.location.pathname + (query ? '?' + query : '') + globalThis.location.hash,
      )
    }
  }
  return i18n.changeLanguage(lang)
}

export function pageHref(path: string, hash = '') {
  if (typeof globalThis.location !== 'undefined') {
    const params = new URLSearchParams(globalThis.location.search)
    if (params.has('lang')) {
      return `${path}?lang=${currentLanguage()}${hash}`
    }
  }
  return path + hash
}

const initialLanguage = detectLanguage()
if (typeof globalThis.location !== 'undefined' && new URLSearchParams(globalThis.location.search).has('lang')) {
  saveStoredLanguage(initialLanguage)
}

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    lng: initialLanguage,
    fallbackLng: 'pt',
    supportedLngs: [...languages],
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  })
}

export function syncDocumentMeta(page: 'home' | 'timeline') {
  if (typeof document === 'undefined') return () => {}

  const apply = () => {
    const lang = currentLanguage()
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR'
    const description = i18n.t(page === 'home' ? 'meta.homeDescription' : 'meta.timelineDescription')
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (meta) meta.content = description
    if (page === 'home') document.title = i18n.t('meta.homeTitle')
  }

  const syncFromStorage = () => {
    const stored = readStoredLanguage()
    if (stored && stored !== currentLanguage()) {
      void i18n.changeLanguage(stored)
    }
  }

  apply()
  i18n.on('languageChanged', apply)
  window.addEventListener('storage', syncFromStorage)
  window.addEventListener('pageshow', syncFromStorage)
  return () => {
    i18n.off('languageChanged', apply)
    window.removeEventListener('storage', syncFromStorage)
    window.removeEventListener('pageshow', syncFromStorage)
  }
}

export default i18n
