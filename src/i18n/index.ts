import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import ar from '@/i18n/locales/ar.json'
import en from '@/i18n/locales/en.json'
import hi from '@/i18n/locales/hi.json'

const savedLang = localStorage.getItem('lang')

i18n.use(initReactI18next).init({
    resources: {
        en: { translation: en },
        hi: { translation: hi },
        ar: { translation: ar },
    },
    lng: savedLang ?? 'en',
    fallbackLng: 'en',
    interpolation: {
        escapeValue: false,
    },
})

export default i18n
