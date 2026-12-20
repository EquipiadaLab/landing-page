import { useTranslation } from 'react-i18next'
import { currentLanguage, languages, setLanguage, type Language } from './index'
import './language-switch.css'

const labels: Record<Language, { code: string; fullKey: 'language.ptName' | 'language.enName'; switchKey: 'language.switchToPt' | 'language.switchToEn' }> = {
  pt: { code: 'PT', fullKey: 'language.ptName', switchKey: 'language.switchToPt' },
  en: { code: 'EN', fullKey: 'language.enName', switchKey: 'language.switchToEn' },
}

export default function LanguageSwitch({ className = '' }: { className?: string }) {
  const { t, i18n } = useTranslation()
  const active = currentLanguage()

  return (
    <div className={'lang-switch ' + className} role="group" aria-label={t('language.label')} data-lang={i18n.resolvedLanguage ?? active}>
      {languages.map(lang => {
        const selected = active === lang
        const { code, fullKey, switchKey } = labels[lang]
        return (
          <button
            key={lang}
            type="button"
            lang={lang === 'pt' ? 'pt-BR' : 'en'}
            aria-pressed={selected}
            aria-label={t(switchKey)}
            title={t(fullKey)}
            onClick={() => { if (!selected) void setLanguage(lang) }}
          >
            {code}
          </button>
        )
      })}
    </div>
  )
}
