import { ref, computed } from 'vue'

const STORAGE_KEY = 'werewolf-onenight-sfx'

let audioCtx: AudioContext | null = null

function getCtx(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext()
  return audioCtx
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', vol = 0.15) {
  const ctx = getCtx()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, ctx.currentTime)
  gain.gain.setValueAtTime(vol, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + duration)
}

// Module-level mute state — shared across all component instances
const sfxEnabled = ref(true)
if (typeof window !== 'undefined') {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'false') sfxEnabled.value = false
}

export function useAudio() {
  function playNightFalls() {
    if (!sfxEnabled.value) return
    playTone(90, 1.8, 'sine', 0.3)
    setTimeout(() => playTone(60, 2.0, 'sine', 0.2), 300)
    setTimeout(() => playTone(120, 1.2, 'sine', 0.1), 600)
  }

  function playRoleChime() {
    if (!sfxEnabled.value) return
    playTone(880, 0.6, 'sine', 0.2)
    setTimeout(() => playTone(1108, 0.5, 'sine', 0.12), 80)
    setTimeout(() => playTone(1318, 0.7, 'sine', 0.08), 160)
  }

  function playDawn() {
    if (!sfxEnabled.value) return
    playTone(330, 0.5, 'sine', 0.18)
    setTimeout(() => playTone(440, 0.5, 'sine', 0.18), 280)
    setTimeout(() => playTone(660, 0.8, 'sine', 0.15), 560)
  }

  function playVoting() {
    if (!sfxEnabled.value) return
    playTone(220, 0.15, 'sawtooth', 0.25)
    setTimeout(() => playTone(180, 0.25, 'sawtooth', 0.15), 120)
  }

  function toggleSfx() {
    sfxEnabled.value = !sfxEnabled.value
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, String(sfxEnabled.value))
    }
  }

  return {
    sfxEnabled: computed(() => sfxEnabled.value),
    playNightFalls,
    playRoleChime,
    playDawn,
    playVoting,
    toggleSfx,
  }
}
