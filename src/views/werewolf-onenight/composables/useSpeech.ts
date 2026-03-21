import { ref, computed } from 'vue'

const STORAGE_KEY = 'werewolf-onenight-voice'

// Module-level mute state — shared across all component instances
const voiceEnabled = ref(true)
if (typeof window !== 'undefined') {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'false') voiceEnabled.value = false
}

export function useSpeech() {
  function speak(text: string, lang: 'vi' | 'en') {
    if (!voiceEnabled.value) return
    if (typeof window === 'undefined' || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang === 'vi' ? 'vi-VN' : 'en-US'
    utterance.rate = 0.88
    utterance.pitch = 0.9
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

  return {
    voiceEnabled: computed(() => voiceEnabled.value),
    speak,
    stopSpeech,
    toggleVoice,
  }
}
