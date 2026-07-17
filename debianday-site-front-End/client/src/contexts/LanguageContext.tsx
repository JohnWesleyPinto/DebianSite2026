import React, { createContext, useContext, useEffect, useState } from 'react'
import { pt } from '../locales/pt'
import { en } from '../locales/en'

type Language = 'pt-BR' | 'en-US'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

const dictionaries = {
  'pt-BR': pt,
  'en-US': en,
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = localStorage.getItem('lang')
    if (stored === 'pt-BR' || stored === 'en-US') {
      return stored
    }
    // Fallback to browser lang or pt-BR
    const browserLang = navigator.language
    return browserLang.startsWith('en') ? 'en-US' : 'pt-BR'
  })

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem('lang', lang)
  }

  const t = (key: string): string => {
    const keys = key.split('.')
    let val: any = dictionaries[language]
    for (const k of keys) {
      if (val && typeof val === 'object' && k in val) {
        val = val[k]
      } else {
        // Fallback to pt-BR if translation is missing in the current language
        let fallbackVal: any = dictionaries['pt-BR']
        for (const fk of keys) {
          if (fallbackVal && typeof fallbackVal === 'object' && fk in fallbackVal) {
            fallbackVal = fallbackVal[fk]
          } else {
            fallbackVal = key
            break
          }
        }
        return typeof fallbackVal === 'string' ? fallbackVal : key
      }
    }
    return typeof val === 'string' ? val : key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
