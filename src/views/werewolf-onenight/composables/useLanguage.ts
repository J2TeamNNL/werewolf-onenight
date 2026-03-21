import { ref, computed } from 'vue'
import { translations, type Language } from '../i18n'

const STORAGE_KEY = 'werewolf-onenight-lang'

const currentLanguage = ref<Language>('vi')

if (typeof window !== 'undefined') {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'vi' || saved === 'en') {
    currentLanguage.value = saved
  }
}

export function useLanguage() {
  const t = computed(() => translations[currentLanguage.value])

  function toggleLanguage() {
    currentLanguage.value = currentLanguage.value === 'vi' ? 'en' : 'vi'
    localStorage.setItem(STORAGE_KEY, currentLanguage.value)
  }

  return {
    language: computed(() => currentLanguage.value),
    t,
    toggleLanguage,
  }
}
