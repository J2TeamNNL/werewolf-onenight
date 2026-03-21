import { ref, computed } from 'vue'
import type { Language } from '../i18n'

const STORAGE_KEY = 'werewolf-onenight-voice'
const VOICE_NAME_KEY = 'werewolf-onenight-voice-name'

// Module-level state — shared across all component instances
const voiceEnabled = ref(true)
const selectedVoiceName = ref('')

if (typeof window !== 'undefined') {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'false') voiceEnabled.value = false
  const savedName = localStorage.getItem(VOICE_NAME_KEY)
  if (savedName) selectedVoiceName.value = savedName
}

function getVoicesForLang(lang: Language): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !window.speechSynthesis) return []
  const code = lang === 'vi' ? 'vi' : 'en'
  return window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith(code))
}

function pickDefaultVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null
  // Prefer online/cloud voices (tend to sound more natural)
  const online = voices.find((v) => !v.localService)
  return online ?? voices[0] ?? null
}

export function useSpeech() {
  function speak(text: string, lang: Language) {
    if (!voiceEnabled.value) return
    if (typeof window === 'undefined' || !window.speechSynthesis) return
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang === 'vi' ? 'vi-VN' : 'en-US'
    utterance.rate = 0.85
    utterance.pitch = 1.0

    const voices = getVoicesForLang(lang)
    const saved = voices.find((v) => v.name === selectedVoiceName.value)
    const voice = saved ?? pickDefaultVoice(voices)
    if (voice) {
      utterance.voice = voice
      selectedVoiceName.value = voice.name
    }

    window.speechSynthesis.speak(utterance)
  }

  function stopSpeech() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
  }

  function toggleVoice() {
    voiceEnabled.value = !voiceEnabled.value
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, String(voiceEnabled.value))
    }
    if (!voiceEnabled.value) stopSpeech()
  }

  function cycleVoice(lang: Language) {
    const voices = getVoicesForLang(lang)
    if (voices.length < 2) return
    const idx = voices.findIndex((v) => v.name === selectedVoiceName.value)
    const next = voices[(idx + 1) % voices.length]
    if (!next) return
    selectedVoiceName.value = next.name
    if (typeof window !== 'undefined') {
      localStorage.setItem(VOICE_NAME_KEY, next.name)
    }
  }

  const voiceLabel = computed(() => {
    if (!selectedVoiceName.value) return '?'
    // Show first 10 chars to keep the button small
    return selectedVoiceName.value.replace(/^(Google|Microsoft|Apple)\s*/i, '').slice(0, 10)
  })

  return {
    voiceEnabled: computed(() => voiceEnabled.value),
    voiceLabel,
    speak,
    stopSpeech,
    toggleVoice,
    cycleVoice,
  }
}
