<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import { useIntervalFn } from '@vueuse/core'
import { Role, type Player, ROLE_DETAILS, NIGHT_ORDER, RECOMMENDED_ROLES } from './types'
import { useLanguage } from './composables/useLanguage'
import { useAudio } from './composables/useAudio'
import { useSpeech } from './composables/useSpeech'
import { translations } from './i18n'

// ─── i18n ─────────────────────────────────────────────────────────────────────

const { language, t, toggleLanguage } = useLanguage()

// ─── Audio ────────────────────────────────────────────────────────────────────

const { sfxEnabled, playNightFalls, playRoleChime, playDawn, playVoting, toggleSfx } = useAudio()
const { voiceEnabled, voiceLabel, speak, stopSpeech, toggleVoice, cycleVoice } = useSpeech()

// ─── Router ───────────────────────────────────────────────────────────────────

const router = useRouter()
const route = useRoute()

// ─── Types ────────────────────────────────────────────────────────────────────

type Phase = 'HOME' | 'SETUP' | 'REVEAL' | 'NIGHT' | 'DAY' | 'VOTING' | 'RESULT'
type GameMode = 'NARRATOR_ONLY' | 'SINGLE_DEVICE'

type NightActionTarget =
  | { type: 'PLAYER'; index: number; role: Role }
  | { type: 'CENTER'; index: number; role: Role }
  | number[]
  | null

// ─── State ────────────────────────────────────────────────────────────────────

const phase = ref<Phase>('HOME')
const mode = ref<GameMode>('SINGLE_DEVICE')
const players = ref<Player[]>([])
const centerCards = ref<Role[]>([])
const activeRoleIndex = ref(-1)
const timer = ref(300)
const selectedRoles = ref<Role[]>([
  Role.WEREWOLF,
  Role.WEREWOLF,
  Role.SEER,
  Role.ROBBER,
  Role.TROUBLEMAKER,
  Role.TANNER,
])
const playerNames = ref<string[]>([1, 2, 3].map((i) => `${t.value.setup.playerPrefix} ${i}`))
const narratorPlayerCount = ref(3)
const revealIndex = ref(0)
const isRevealed = ref(false)
const nightActionTarget = ref<NightActionTarget>(null)
const nightActionCompleted = ref(false)
const nightActionTimer = ref(0)
const errorMessage = ref('')

// ─── Auto-adjust roles ────────────────────────────────────────────────────────

function autoAdjustRoles() {
  const count =
    mode.value === 'SINGLE_DEVICE' ? playerNames.value.length : narratorPlayerCount.value
  const preset = RECOMMENDED_ROLES[count]
  if (preset) {
    selectedRoles.value = [...preset]
  }
}

// ─── Player management ────────────────────────────────────────────────────────

function addPlayer() {
  if (playerNames.value.length < 10) {
    playerNames.value.push(`${t.value.setup.playerPrefix} ${playerNames.value.length + 1}`)
    autoAdjustRoles()
  }
}

function removePlayer(index: number) {
  if (playerNames.value.length > 3) {
    playerNames.value.splice(index, 1)
    autoAdjustRoles()
  }
}

function updateNarratorCount(delta: number) {
  const next = narratorPlayerCount.value + delta
  if (next >= 3 && next <= 10) {
    narratorPlayerCount.value = next
    autoAdjustRoles()
  }
}

// ─── Role toggling ────────────────────────────────────────────────────────────

function toggleRole(role: Role) {
  const currentCount = selectedRoles.value.filter((r) => r === role).length
  selectedRoles.value = selectedRoles.value.filter((r) => r !== role)

  let nextCount = 0
  if (role === Role.MASON) {
    nextCount = currentCount === 0 ? 2 : 0
  } else if (role === Role.WEREWOLF) {
    nextCount = (currentCount + 1) % 3
  } else if (role === Role.VILLAGER) {
    nextCount = (currentCount + 1) % 4
  } else {
    nextCount = currentCount === 0 ? 1 : 0
  }

  for (let i = 0; i < nextCount; i++) {
    selectedRoles.value.push(role)
  }
}

// ─── Computed ────────────────────────────────────────────────────────────────

const totalNeeded = computed(() =>
  mode.value === 'SINGLE_DEVICE' ? playerNames.value.length + 3 : narratorPlayerCount.value + 3,
)

const isSetupValid = computed(() => selectedRoles.value.length === totalNeeded.value)

const currentNightRoles = computed(() => NIGHT_ORDER.filter((r) => selectedRoles.value.includes(r)))

const currentNightRole = computed<Role | null>(() => {
  if (activeRoleIndex.value === -1) return null
  return currentNightRoles.value[activeRoleIndex.value] ?? null
})

const isLastNightRole = computed(() => activeRoleIndex.value === currentNightRoles.value.length - 1)

const formattedTime = computed(() => {
  const m = Math.floor(timer.value / 60)
  const s = timer.value % 60
  return `${m}:${s.toString().padStart(2, '0')}`
})

// ─── Timer ────────────────────────────────────────────────────────────────────

const { pause: pauseTimer, resume: resumeTimer } = useIntervalFn(
  () => {
    if (timer.value > 0) timer.value--
  },
  1000,
  { immediate: false },
)

const {
  pause: pauseNightTimer,
  resume: resumeNightTimer,
  isActive: isNightTimerActive,
} = useIntervalFn(
  () => {
    if (nightActionTimer.value > 0) {
      nightActionTimer.value--
    } else {
      pauseNightTimer()
      nextNightStep()
    }
  },
  1000,
  { immediate: false },
)

watch(phase, (newPhase, oldPhase) => {
  if (newPhase === 'DAY') {
    resumeTimer()
    playDawn()
  } else {
    pauseTimer()
  }
  if (newPhase === 'NIGHT') {
    playNightFalls()
  } else if (newPhase === 'VOTING') {
    playVoting()
  }
  if (oldPhase === 'NIGHT' && newPhase !== 'NIGHT') {
    stopSpeech()
  }
  router.replace({ query: { s: newPhase.toLowerCase() } })
})

// On direct URL load mid-game: can't restore state, reset to HOME
onMounted(() => {
  const urlPhase = route.query.s as string | undefined
  const midGame = ['setup', 'reveal', 'night', 'day', 'voting', 'result']
  if (urlPhase && midGame.includes(urlPhase)) {
    phase.value = 'HOME'
  }
})

// Update default player names when language changes (preserves custom names)
watch(language, (newLang) => {
  const prefix = translations[newLang].setup.playerPrefix
  playerNames.value = playerNames.value.map((name, i) => {
    const viDefault = `${translations.vi.setup.playerPrefix} ${i + 1}`
    const enDefault = `${translations.en.setup.playerPrefix} ${i + 1}`
    if (name === viDefault || name === enDefault) {
      return `${prefix} ${i + 1}`
    }
    return name
  })
})

// ─── Game start ───────────────────────────────────────────────────────────────

function startGame() {
  if (mode.value === 'SINGLE_DEVICE') {
    if (playerNames.value.length < 3) return

    const totalCount = playerNames.value.length + 3
    let roles = [...selectedRoles.value]
    while (roles.length < totalCount) roles.push(Role.VILLAGER)
    roles = roles.slice(0, totalCount)

    const shuffled = [...roles].sort(() => Math.random() - 0.5)
    players.value = playerNames.value.map((name, i) => ({
      id: Math.random().toString(36).slice(2, 11),
      name,
      initialRole: shuffled[i] as Role,
      currentRole: shuffled[i] as Role,
    }))
    centerCards.value = shuffled.slice(playerNames.value.length) as Role[]
  } else {
    players.value = []
    centerCards.value = []
  }

  activeRoleIndex.value = -1
  revealIndex.value = 0
  isRevealed.value = false
  phase.value = mode.value === 'SINGLE_DEVICE' ? 'REVEAL' : 'NIGHT'
}

// ─── Reveal phase ────────────────────────────────────────────────────────────

function nextReveal() {
  if (revealIndex.value + 1 < players.value.length) {
    revealIndex.value++
    isRevealed.value = false
  } else {
    phase.value = 'NIGHT'
  }
}

// ─── Night phase ─────────────────────────────────────────────────────────────

function startNightActionTimer() {
  nightActionTimer.value = 15
  pauseNightTimer()
  resumeNightTimer()
}

function nextNightStep() {
  if (phase.value !== 'NIGHT') return

  pauseNightTimer()

  const nextIndex = activeRoleIndex.value + 1

  if (nextIndex >= currentNightRoles.value.length) {
    phase.value = 'DAY'
    timer.value = players.value.length > 0 ? players.value.length * 60 : 5 * 60
    return
  }

  activeRoleIndex.value = nextIndex
  nightActionCompleted.value = false
  nightActionTarget.value = null
  isRevealed.value = true
  errorMessage.value = ''

  const role = currentNightRoles.value[nextIndex]
  if (role) {
    playRoleChime()
    speak(t.value.roles[role].narration, language.value)
  }

  startNightActionTimer()
}

function performNightAction(type: 'PLAYER' | 'CENTER', index: number) {
  if (nightActionCompleted.value) return
  const role = currentNightRole.value
  if (!role) return

  if (role === Role.SEER) {
    if (type === 'PLAYER') {
      const target = players.value[index]
      if (!target || target.initialRole === Role.SEER) return
      nightActionTarget.value = { type: 'PLAYER', index, role: target.currentRole }
      nightActionCompleted.value = true
    } else {
      const current = nightActionTarget.value
      if (!current) {
        nightActionTarget.value = [index]
      } else if (Array.isArray(current) && current.length === 1) {
        if (current[0] === index) return
        current.push(index)
        nightActionCompleted.value = true
      }
    }
  } else if (role === Role.ROBBER) {
    if (type === 'PLAYER') {
      const target = players.value[index]
      if (!target || target.initialRole === Role.ROBBER) return
      const robber = players.value.find((p) => p.initialRole === Role.ROBBER)
      if (robber) {
        const temp = robber.currentRole
        robber.currentRole = target.currentRole
        target.currentRole = temp
        nightActionTarget.value = { type: 'PLAYER', index, role: robber.currentRole }
        nightActionCompleted.value = true
      }
    }
  } else if (role === Role.TROUBLEMAKER) {
    if (type === 'PLAYER') {
      const target = players.value[index]
      if (!target || target.initialRole === Role.TROUBLEMAKER) return
      const current = nightActionTarget.value
      if (!current) {
        nightActionTarget.value = [index]
      } else if (Array.isArray(current) && current.length === 1) {
        if (current[0] === index) return
        const idx1 = current[0]!
        const p1 = players.value[idx1]
        const p2 = players.value[index]
        if (p1 && p2) {
          const temp = p1.currentRole
          p1.currentRole = p2.currentRole
          p2.currentRole = temp
          current.push(index)
          nightActionCompleted.value = true
        }
      }
    }
  } else if (role === Role.DRUNK) {
    if (type === 'CENTER') {
      const drunk = players.value.find((p) => p.initialRole === Role.DRUNK)
      if (drunk) {
        const center = centerCards.value[index]
        if (center !== undefined) {
          const temp = drunk.currentRole
          drunk.currentRole = center
          centerCards.value[index] = temp
          nightActionTarget.value = { type: 'CENTER', index, role: center }
          nightActionCompleted.value = true
        }
      }
    }
  } else if (role === Role.INSOMNIAC) {
    const insomniac = players.value.find((p) => p.initialRole === Role.INSOMNIAC)
    if (insomniac) {
      nightActionTarget.value = { type: 'PLAYER', index: -1, role: insomniac.currentRole }
      nightActionCompleted.value = true
    }
  }
}

// ─── Night helpers ───────────────────────────────────────────────────────────

function isPlayerTargeted(index: number): boolean {
  const target = nightActionTarget.value
  if (!target) return false
  if (Array.isArray(target)) return target.includes(index)
  return target.type === 'PLAYER' && target.index === index
}

function isCenterTargeted(index: number): boolean {
  const target = nightActionTarget.value
  if (!target || Array.isArray(target)) return false
  return target.type === 'CENTER' && target.index === index
}

function getActionResult(): string | null {
  const target = nightActionTarget.value
  if (!target || !nightActionCompleted.value) return null
  if (Array.isArray(target)) return t.value.night.swapSuccess
  return t.value.night.actionResult(t.value.roles[target.role].name)
}

// ─── Navigation helpers ───────────────────────────────────────────────────────

function goHome() {
  pauseTimer()
  pauseNightTimer()
  phase.value = 'HOME'
}

function goSetup() {
  phase.value = 'SETUP'
}

function selectNarratorMode() {
  mode.value = 'NARRATOR_ONLY'
  goSetup()
}

function selectSingleDeviceMode() {
  mode.value = 'SINGLE_DEVICE'
  goSetup()
}

function handleVotingResult() {
  if (mode.value === 'NARRATOR_ONLY') {
    goHome()
  } else {
    phase.value = 'RESULT'
  }
}
</script>

<template>
  <div class="min-h-screen bg-bg-deep text-text-primary font-body">
    <!-- ═══════════════════ AUDIO CONTROLS (global overlay) ════════════ -->
    <div class="fixed top-4 left-4 z-10 flex items-center gap-1.5">
      <button
        class="flex size-8 items-center justify-center border transition"
        :class="
          sfxEnabled
            ? 'border-border-default bg-bg-surface text-text-secondary hover:border-accent-sky hover:text-accent-sky'
            : 'border-border-default bg-bg-surface text-text-dim opacity-50'
        "
        :title="sfxEnabled ? 'Mute SFX' : 'Unmute SFX'"
        @click="toggleSfx"
      >
        <Icon :icon="sfxEnabled ? 'lucide:volume-2' : 'lucide:volume-x'" class="size-3.5" />
      </button>
      <button
        class="flex size-8 items-center justify-center border transition"
        :class="
          voiceEnabled
            ? 'border-border-default bg-bg-surface text-text-secondary hover:border-accent-sky hover:text-accent-sky'
            : 'border-border-default bg-bg-surface text-text-dim opacity-50'
        "
        :title="voiceEnabled ? 'Mute voice' : 'Unmute voice'"
        @click="toggleVoice"
      >
        <Icon :icon="voiceEnabled ? 'lucide:mic' : 'lucide:mic-off'" class="size-3.5" />
      </button>
      <button
        v-if="voiceEnabled"
        class="flex h-8 items-center gap-1 border border-border-default bg-bg-surface px-2 text-text-dim transition hover:border-accent-sky hover:text-accent-sky"
        :title="`Voice: ${voiceLabel} — click to change`"
        @click="cycleVoice(language)"
      >
        <Icon icon="lucide:refresh-cw" class="size-3 shrink-0" />
        <span class="font-display text-[10px] max-w-[60px] truncate">{{ voiceLabel }}</span>
      </button>
    </div>

    <!-- ═══════════════════════════ HOME ═══════════════════════════════ -->
    <div
      v-if="phase === 'HOME'"
      class="flex min-h-screen flex-col items-center justify-center px-6 py-12 animate-fade-up"
    >
      <!-- Language toggle -->
      <button
        class="fixed top-4 right-4 z-10 flex items-center border border-border-default bg-bg-surface font-display text-xs overflow-hidden transition"
        @click="toggleLanguage"
      >
        <span
          class="px-2.5 py-1.5 transition"
          :class="
            language === 'vi'
              ? 'bg-accent-coral text-bg-deep'
              : 'text-text-dim hover:text-text-secondary'
          "
          >VI</span
        >
        <span
          class="px-2.5 py-1.5 transition"
          :class="
            language === 'en'
              ? 'bg-accent-coral text-bg-deep'
              : 'text-text-dim hover:text-text-secondary'
          "
          >EN</span
        >
      </button>

      <div class="w-full max-w-md">
        <!-- Header -->
        <div class="mb-10 text-center">
          <div
            class="mb-4 inline-flex items-center gap-2 border border-accent-coral/30 bg-accent-coral/10 px-3 py-1 text-xs text-accent-coral font-display tracking-widest"
          >
            <Icon icon="lucide:moon" class="size-3" />
            ONE NIGHT
          </div>
          <h1 class="font-display text-5xl font-bold text-text-primary leading-tight">
            {{ t.home.title }}<br />
            <span class="text-accent-coral">{{ t.home.titleAccent }}</span>
          </h1>
          <p class="mt-3 text-text-secondary text-sm">
            {{ t.home.subtitle }}
          </p>
        </div>

        <!-- Mode buttons -->
        <div class="space-y-3">
          <button
            class="group w-full border border-border-default bg-bg-surface p-5 text-left transition hover:border-accent-amber hover:bg-bg-elevated"
            @click="selectNarratorMode"
          >
            <div class="flex items-start gap-4">
              <div
                class="mt-0.5 flex size-10 shrink-0 items-center justify-center border border-border-default bg-bg-elevated group-hover:border-accent-amber"
              >
                <Icon icon="lucide:volume-2" class="size-5 text-accent-amber" />
              </div>
              <div>
                <div class="font-display font-semibold text-text-primary">
                  {{ t.home.narratorMode }}
                  <span class="text-accent-amber text-xs">{{ t.home.narratorModeBadge }}</span>
                </div>
                <p class="mt-1 text-xs text-text-secondary">
                  {{ t.home.narratorModeDesc }}
                </p>
              </div>
            </div>
          </button>

          <button
            class="group w-full border border-border-default bg-bg-surface p-5 text-left transition hover:border-accent-sky hover:bg-bg-elevated"
            @click="selectSingleDeviceMode"
          >
            <div class="flex items-start gap-4">
              <div
                class="mt-0.5 flex size-10 shrink-0 items-center justify-center border border-border-default bg-bg-elevated group-hover:border-accent-sky"
              >
                <Icon icon="lucide:smartphone" class="size-5 text-accent-sky" />
              </div>
              <div>
                <div class="font-display font-semibold text-text-primary">
                  {{ t.home.singleMode }}
                </div>
                <p class="mt-1 text-xs text-text-secondary">
                  {{ t.home.singleModeDesc }}
                </p>
              </div>
            </div>
          </button>
        </div>

        <!-- Back to homepage -->
        <div class="mt-8 text-center">
          <RouterLink
            to="/"
            class="inline-flex items-center gap-2 text-sm text-text-dim transition hover:text-accent-coral"
          >
            <Icon icon="lucide:arrow-left" class="size-3.5" />
            {{ t.home.backHome }}
          </RouterLink>
        </div>
      </div>
    </div>

    <!-- ═══════════════════════════ SETUP ══════════════════════════════ -->
    <div v-else-if="phase === 'SETUP'" class="mx-auto max-w-lg px-4 pb-32 py-8">
      <!-- Header -->
      <div class="mb-8 flex items-center justify-between">
        <button
          class="flex items-center gap-1.5 border border-border-default bg-bg-surface px-3 py-1.5 text-sm text-text-secondary transition hover:border-accent-coral hover:text-accent-coral"
          @click="goHome"
        >
          <Icon icon="lucide:x" class="size-3.5" />
          {{ t.setup.exit }}
        </button>
        <h2 class="font-display text-lg font-bold">{{ t.setup.title }}</h2>
        <div class="w-20" />
      </div>

      <!-- Player list (single device) -->
      <section v-if="mode === 'SINGLE_DEVICE'" class="mb-8">
        <div class="mb-3 flex items-center justify-between">
          <p class="font-display text-xs tracking-widest text-text-dim uppercase">
            <span class="text-accent-coral">//</span>
            {{ t.setup.playersSection }}
            <span class="ml-1 text-accent-amber">({{ playerNames.length }})</span>
          </p>
          <button
            class="flex items-center gap-1 border border-border-default bg-bg-surface px-3 py-1 text-xs text-text-secondary transition hover:border-accent-coral hover:text-accent-coral"
            :disabled="playerNames.length >= 10"
            @click="addPlayer"
          >
            <Icon icon="lucide:plus" class="size-3.5" />
            {{ t.setup.add }}
          </button>
        </div>
        <div class="space-y-2">
          <div
            v-for="(name, i) in playerNames"
            :key="i"
            class="flex items-center gap-2 border border-border-default bg-bg-surface px-3 py-2"
          >
            <span class="font-display text-xs text-text-dim w-5 text-center">{{ i + 1 }}</span>
            <input
              v-model="playerNames[i]"
              class="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-dim outline-none focus:ring-0 border-none"
              :placeholder="t.setup.placeholder(i)"
            />
            <button
              v-if="playerNames.length > 3"
              class="text-text-dim transition hover:text-accent-coral"
              @click="removePlayer(i)"
            >
              <Icon icon="lucide:x" class="size-3.5" />
            </button>
          </div>
        </div>
      </section>

      <!-- Player count (narrator only) -->
      <section v-if="mode === 'NARRATOR_ONLY'" class="mb-8">
        <p class="mb-3 font-display text-xs tracking-widest text-text-dim uppercase">
          <span class="text-accent-coral">//</span> {{ t.setup.playerCountSection }}
        </p>
        <div
          class="flex items-center justify-between border border-border-default bg-bg-surface px-4 py-3"
        >
          <span class="text-sm text-text-secondary">{{ t.setup.playerCountLabel }}</span>
          <div class="flex items-center gap-4">
            <button
              class="flex size-7 items-center justify-center border border-border-default text-text-dim transition hover:border-accent-coral hover:text-accent-coral disabled:opacity-30"
              :disabled="narratorPlayerCount <= 3"
              @click="updateNarratorCount(-1)"
            >
              <Icon icon="lucide:minus" class="size-3.5" />
            </button>
            <span class="font-display text-xl font-bold text-text-primary w-6 text-center">
              {{ narratorPlayerCount }}
            </span>
            <button
              class="flex size-7 items-center justify-center border border-border-default text-text-dim transition hover:border-accent-coral hover:text-accent-coral disabled:opacity-30"
              :disabled="narratorPlayerCount >= 10"
              @click="updateNarratorCount(1)"
            >
              <Icon icon="lucide:plus" class="size-3.5" />
            </button>
          </div>
        </div>
      </section>

      <!-- Role selection -->
      <section class="mb-8">
        <p class="mb-3 font-display text-xs tracking-widest text-text-dim uppercase">
          <span class="text-accent-amber">//</span>
          {{ t.setup.rolesSection }}
          <span
            class="ml-1 font-bold"
            :class="isSetupValid ? 'text-accent-sky' : 'text-accent-coral'"
          >
            {{ selectedRoles.length }}/{{ totalNeeded }}
          </span>
        </p>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="(detail, role) in ROLE_DETAILS"
            :key="role"
            class="relative p-3 text-left border transition"
            :class="
              selectedRoles.includes(role as Role)
                ? 'border-accent-amber bg-accent-amber/10 text-text-primary'
                : 'border-border-default bg-bg-surface text-text-dim opacity-60 hover:opacity-80 hover:border-border-default'
            "
            @click="toggleRole(role as Role)"
          >
            <div class="flex items-center gap-2 mb-0.5">
              <Icon :icon="detail.icon" class="size-3.5 shrink-0" />
              <span class="font-display text-xs font-semibold">{{
                t.roles[role as Role].name
              }}</span>
            </div>
            <p class="text-[10px] text-text-dim leading-tight line-clamp-2">
              {{ t.roles[role as Role].description }}
            </p>
            <span
              v-if="selectedRoles.filter((r) => r === role).length > 0"
              class="absolute top-1.5 right-1.5 bg-accent-amber text-bg-deep font-display text-[10px] font-bold px-1 leading-tight"
            >
              ×{{ selectedRoles.filter((r) => r === role).length }}
            </span>
          </button>
        </div>
      </section>

      <!-- Start button (fixed bottom) -->
      <div
        class="fixed bottom-0 left-0 right-0 p-6"
        style="background: linear-gradient(to top, #0f1923 70%, transparent)"
      >
        <button
          class="w-full border py-4 font-display text-lg font-bold tracking-wide transition"
          :class="
            isSetupValid
              ? 'border-accent-coral bg-accent-coral/10 text-accent-coral hover:bg-accent-coral/20 cursor-pointer'
              : 'border-border-default text-text-dim cursor-not-allowed'
          "
          :disabled="!isSetupValid"
          @click="startGame"
        >
          {{ t.setup.startBtn }}
        </button>
        <p v-if="!isSetupValid" class="mt-2 text-center text-xs text-text-dim">
          {{ t.setup.totalHint(totalNeeded, selectedRoles.length) }}
        </p>
      </div>
    </div>

    <!-- ═══════════════════════════ REVEAL ═════════════════════════════ -->
    <div
      v-else-if="phase === 'REVEAL'"
      class="flex min-h-screen flex-col items-center justify-center px-6 animate-fade-up"
    >
      <div class="w-full max-w-sm">
        <!-- Progress -->
        <p class="mb-6 text-center font-display text-xs tracking-widest text-text-dim uppercase">
          {{ t.reveal.progress }} —
          <span class="text-accent-amber">{{ revealIndex + 1 }}/{{ players.length }}</span>
        </p>

        <!-- Card not revealed -->
        <div v-if="!isRevealed" class="border border-border-default bg-bg-surface p-8 text-center">
          <p class="mb-2 text-sm text-text-secondary">{{ t.reveal.passTo }}</p>
          <p class="mb-8 font-display text-2xl font-bold text-accent-amber">
            {{ players[revealIndex]?.name }}
          </p>
          <button
            class="w-full border border-accent-coral bg-accent-coral/10 py-3 font-display font-semibold text-accent-coral transition hover:bg-accent-coral/20"
            @click="isRevealed = true"
          >
            <Icon icon="lucide:eye" class="mr-2 inline size-4" />
            {{ t.reveal.tapReveal }}
          </button>
        </div>

        <!-- Card revealed -->
        <div v-else class="border border-accent-amber bg-bg-surface p-8 text-center">
          <div class="mb-2 text-text-dim text-xs font-display tracking-widest uppercase">
            {{ t.reveal.youAre }}
          </div>
          <div class="mb-1">
            <Icon
              :icon="ROLE_DETAILS[players[revealIndex]?.currentRole ?? Role.VILLAGER].icon"
              class="size-12 mx-auto"
              :class="
                ROLE_DETAILS[players[revealIndex]?.currentRole ?? Role.VILLAGER].team === 'WEREWOLF'
                  ? 'text-accent-coral'
                  : 'text-accent-amber'
              "
            />
          </div>
          <div class="font-display text-3xl font-bold text-text-primary mb-2">
            {{ t.roles[players[revealIndex]?.currentRole ?? Role.VILLAGER].name }}
          </div>
          <div
            class="mb-1 font-display text-xs font-semibold"
            :class="
              ROLE_DETAILS[players[revealIndex]?.currentRole ?? Role.VILLAGER].team === 'WEREWOLF'
                ? 'text-accent-coral'
                : ROLE_DETAILS[players[revealIndex]?.currentRole ?? Role.VILLAGER].team === 'TANNER'
                  ? 'text-accent-amber'
                  : 'text-accent-sky'
            "
          >
            {{
              ROLE_DETAILS[players[revealIndex]?.currentRole ?? Role.VILLAGER].team === 'WEREWOLF'
                ? t.reveal.teams.WEREWOLF
                : ROLE_DETAILS[players[revealIndex]?.currentRole ?? Role.VILLAGER].team === 'TANNER'
                  ? t.reveal.teams.TANNER
                  : t.reveal.teams.VILLAGER
            }}
          </div>
          <p class="mb-8 text-sm text-text-secondary">
            {{ t.roles[players[revealIndex]?.currentRole ?? Role.VILLAGER].description }}
          </p>
          <button
            class="w-full border border-accent-sky bg-accent-sky/10 py-3 font-display font-semibold text-accent-sky transition hover:bg-accent-sky/20"
            @click="nextReveal"
          >
            <Icon icon="lucide:check" class="mr-2 inline size-4" />
            {{ t.reveal.confirmed }}
          </button>
        </div>
      </div>
    </div>

    <!-- ═══════════════════════════ NIGHT ══════════════════════════════ -->
    <div
      v-else-if="phase === 'NIGHT'"
      class="flex min-h-screen flex-col items-center justify-center px-6 py-8"
      style="background: radial-gradient(ellipse at top, #0d1b2a 0%, #0f1923 100%)"
    >
      <div class="w-full max-w-md">
        <!-- Night intro state -->
        <div v-if="!currentNightRole" class="text-center animate-fade-up">
          <div
            class="mb-6 mx-auto size-20 flex items-center justify-center border border-accent-sky/30 bg-accent-sky/10"
          >
            <Icon icon="lucide:moon" class="size-10 text-accent-sky" />
          </div>
          <h2 class="font-display text-3xl font-bold mb-3">{{ t.night.intro }}</h2>
          <p class="text-text-secondary mb-10">{{ t.night.introSub }}</p>
          <button
            class="border border-text-primary bg-text-primary text-bg-deep px-8 py-4 font-display font-bold text-lg transition hover:opacity-90"
            @click="nextNightStep"
          >
            {{ t.night.startBtn }}
          </button>
        </div>

        <!-- Active night role -->
        <div v-else class="animate-fade-up">
          <!-- Error -->
          <div
            v-if="errorMessage"
            class="mb-4 border border-accent-coral/30 bg-accent-coral/10 px-4 py-3 text-sm text-accent-coral"
          >
            {{ errorMessage }}
          </div>

          <!-- Role header -->
          <div class="mb-6 text-center">
            <p class="mb-2 font-display text-xs tracking-widest text-text-dim uppercase">
              {{ t.night.step(activeRoleIndex + 1, currentNightRoles.length) }}
            </p>
            <div class="flex justify-center gap-1 mb-4">
              <div
                v-for="(_, i) in currentNightRoles"
                :key="i"
                class="h-1 w-6 transition-all"
                :class="
                  i < activeRoleIndex
                    ? 'bg-accent-coral/60'
                    : i === activeRoleIndex
                      ? 'bg-accent-amber'
                      : 'bg-border-default'
                "
              />
            </div>
            <h2 class="font-display text-2xl font-bold text-accent-amber mb-2">
              {{ t.roles[currentNightRole].name }}
            </h2>
            <p class="text-text-secondary text-sm italic">
              "{{ t.roles[currentNightRole].narration }}"
            </p>
          </div>

          <!-- Single device interactions -->
          <div v-if="mode === 'SINGLE_DEVICE'" class="mb-6 space-y-4">
            <!-- WEREWOLF: show teammates -->
            <div
              v-if="currentNightRole === Role.WEREWOLF"
              class="border border-accent-coral/30 bg-bg-surface p-4"
            >
              <p class="mb-3 text-sm text-text-secondary">{{ t.night.werewolfTeam }}</p>
              <div class="flex flex-wrap gap-2">
                <div
                  v-for="p in players.filter((p) => p.initialRole === Role.WEREWOLF)"
                  :key="p.id"
                  class="border border-accent-coral bg-accent-coral/10 px-3 py-1 font-display text-sm text-accent-coral"
                >
                  {{ p.name }}
                </div>
              </div>
              <p
                v-if="players.filter((p) => p.initialRole === Role.WEREWOLF).length === 1"
                class="mt-3 text-xs text-text-dim"
              >
                {{ t.night.loneWolf }}
              </p>
            </div>

            <!-- MINION: show wolves -->
            <div
              v-if="currentNightRole === Role.MINION"
              class="border border-accent-coral/30 bg-bg-surface p-4"
            >
              <p class="mb-3 text-sm text-text-secondary">{{ t.night.minionWolves }}</p>
              <div class="flex flex-wrap gap-2">
                <div
                  v-for="p in players.filter((p) => p.initialRole === Role.WEREWOLF)"
                  :key="p.id"
                  class="border border-accent-coral bg-accent-coral/10 px-3 py-1 font-display text-sm text-accent-coral"
                >
                  {{ p.name }}
                </div>
                <div
                  v-if="players.filter((p) => p.initialRole === Role.WEREWOLF).length === 0"
                  class="text-sm text-text-dim"
                >
                  {{ t.night.noWolves }}
                </div>
              </div>
            </div>

            <!-- MASON: show other masons -->
            <div
              v-if="currentNightRole === Role.MASON"
              class="border border-accent-sky/30 bg-bg-surface p-4"
            >
              <p class="mb-3 text-sm text-text-secondary">{{ t.night.masonOthers }}</p>
              <div class="flex flex-wrap gap-2">
                <div
                  v-for="p in players.filter((p) => p.initialRole === Role.MASON)"
                  :key="p.id"
                  class="border border-accent-sky bg-accent-sky/10 px-3 py-1 font-display text-sm text-accent-sky"
                >
                  {{ p.name }}
                </div>
                <div
                  v-if="players.filter((p) => p.initialRole === Role.MASON).length <= 1"
                  class="text-sm text-text-dim"
                >
                  {{ t.night.loneMason }}
                </div>
              </div>
            </div>

            <!-- SEER / ROBBER / TROUBLEMAKER / DRUNK: interactive selection -->
            <div
              v-if="
                [Role.SEER, Role.ROBBER, Role.TROUBLEMAKER, Role.DRUNK].includes(currentNightRole)
              "
              class="space-y-3"
            >
              <p class="text-sm text-text-secondary">
                <template v-if="currentNightRole === Role.SEER">
                  {{
                    Array.isArray(nightActionTarget) && nightActionTarget.length === 1
                      ? t.night.seerSecond
                      : t.night.seerFirst
                  }}
                </template>
                <template v-else-if="currentNightRole === Role.TROUBLEMAKER">
                  {{
                    Array.isArray(nightActionTarget) && nightActionTarget.length === 1
                      ? t.night.troubleSecond
                      : t.night.troubleFirst
                  }}
                </template>
                <template v-else-if="currentNightRole === Role.ROBBER">
                  {{ t.night.robberTarget }}
                </template>
                <template v-else>{{ t.night.drunkTarget }}</template>
              </p>

              <!-- Player buttons (not for DRUNK) -->
              <div v-if="currentNightRole !== Role.DRUNK" class="grid grid-cols-2 gap-2">
                <button
                  v-for="(p, i) in players"
                  :key="p.id"
                  class="border py-3 font-display text-sm transition"
                  :class="[
                    isPlayerTargeted(i)
                      ? 'border-accent-amber bg-accent-amber/20 text-accent-amber'
                      : 'border-border-default bg-bg-elevated text-text-secondary hover:border-accent-amber/50',
                    p.initialRole === currentNightRole ? 'opacity-40 cursor-not-allowed' : '',
                  ]"
                  :disabled="p.initialRole === currentNightRole"
                  @click="performNightAction('PLAYER', i)"
                >
                  {{ p.name }}
                </button>
              </div>

              <!-- Center card buttons -->
              <div
                v-if="currentNightRole !== Role.ROBBER && currentNightRole !== Role.TROUBLEMAKER"
                class="grid grid-cols-3 gap-2"
              >
                <button
                  v-for="(_, i) in centerCards"
                  :key="i"
                  class="border py-3 font-display text-sm transition"
                  :class="
                    isCenterTargeted(i)
                      ? 'border-accent-sky bg-accent-sky/20 text-accent-sky'
                      : 'border-border-default bg-bg-elevated text-text-secondary hover:border-accent-sky/50'
                  "
                  @click="performNightAction('CENTER', i)"
                >
                  {{ t.night.centerCard(i) }}
                </button>
              </div>

              <!-- Result -->
              <div
                v-if="nightActionCompleted && getActionResult()"
                class="border border-accent-sky/30 bg-accent-sky/10 px-4 py-3 text-sm text-accent-sky"
              >
                <Icon icon="lucide:check-circle" class="mr-2 inline size-4" />
                {{ getActionResult() }}
              </div>
            </div>

            <!-- INSOMNIAC: show current role -->
            <div
              v-if="currentNightRole === Role.INSOMNIAC"
              class="border border-accent-amber/30 bg-bg-surface p-4 text-center"
            >
              <p class="mb-2 text-sm text-text-secondary">{{ t.night.insomniacRole }}</p>
              <div
                v-if="
                  nightActionCompleted && nightActionTarget && !Array.isArray(nightActionTarget)
                "
                class="font-display text-2xl font-bold text-accent-amber"
              >
                {{ t.roles[nightActionTarget.role].name }}
              </div>
              <button
                v-else
                class="border border-accent-amber bg-accent-amber/10 px-6 py-2 font-display text-sm text-accent-amber transition hover:bg-accent-amber/20"
                @click="performNightAction('PLAYER', 0)"
              >
                {{ t.night.insomniacCheck }}
              </button>
            </div>
          </div>

          <!-- Timer and controls -->
          <div class="text-center space-y-3">
            <div
              v-if="isNightTimerActive"
              class="font-display text-3xl font-bold text-accent-sky tabular-nums"
            >
              {{ nightActionTimer }}s
            </div>
            <button
              class="w-full border border-border-default bg-bg-surface px-6 py-3 font-display text-sm font-semibold text-text-secondary transition hover:border-accent-coral hover:text-accent-coral"
              @click="nextNightStep"
            >
              <Icon icon="lucide:skip-forward" class="mr-2 inline size-4" />
              {{ isLastNightRole ? t.night.endNightBtn : t.night.nextBtn }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══════════════════════════ DAY ════════════════════════════════ -->
    <div
      v-else-if="phase === 'DAY'"
      class="min-h-screen flex flex-col items-center justify-center px-6 py-12"
      style="background: linear-gradient(to bottom, #1a2f1a 0%, #0f1923 100%)"
    >
      <div class="w-full max-w-sm text-center animate-fade-up">
        <div
          class="mb-4 mx-auto size-16 flex items-center justify-center border border-accent-amber/30 bg-accent-amber/10"
        >
          <Icon icon="lucide:sun" class="size-8 text-accent-amber" />
        </div>
        <h2 class="font-display text-3xl font-bold mb-2">{{ t.day.title }}</h2>
        <p class="text-text-secondary mb-8 whitespace-pre-line">
          {{ t.day.sub }}
        </p>

        <!-- Timer card (single device) -->
        <div
          v-if="mode === 'SINGLE_DEVICE'"
          class="border border-border-default bg-bg-surface p-8 mb-6"
        >
          <div class="font-display text-7xl font-bold tabular-nums text-text-primary mb-4">
            {{ formattedTime }}
          </div>
          <button
            class="mb-4 border border-border-default bg-bg-elevated px-6 py-2 text-sm text-text-secondary transition hover:border-accent-amber hover:text-accent-amber"
            @click="timer += 60"
          >
            {{ t.day.addTime }}
          </button>
          <br />
          <button
            class="w-full border border-accent-coral bg-accent-coral/10 py-3 font-display font-semibold text-accent-coral transition hover:bg-accent-coral/20"
            @click="phase = 'VOTING'"
          >
            {{ t.day.voteBtn }}
          </button>
        </div>

        <!-- Narrator mode -->
        <div v-else class="border border-border-default bg-bg-surface p-8 mb-6">
          <button
            class="w-full border border-accent-coral bg-accent-coral/10 py-3 font-display font-semibold text-accent-coral transition hover:bg-accent-coral/20"
            @click="phase = 'VOTING'"
          >
            {{ t.day.voteBtn }}
          </button>
        </div>
      </div>
    </div>

    <!-- ═══════════════════════════ VOTING ═════════════════════════════ -->
    <div
      v-else-if="phase === 'VOTING'"
      class="flex min-h-screen flex-col items-center justify-center px-6 text-center animate-fade-up"
    >
      <div class="w-full max-w-sm">
        <div
          class="mb-6 mx-auto size-16 flex items-center justify-center border border-accent-coral/30 bg-accent-coral/10"
        >
          <Icon icon="lucide:gavel" class="size-8 text-accent-coral" />
        </div>
        <h2 class="font-display text-3xl font-bold mb-2">{{ t.voting.title }}</h2>
        <p class="text-text-secondary mb-10">
          {{ t.voting.sub }}
        </p>
        <button
          class="w-full border border-accent-coral bg-accent-coral/10 py-5 font-display text-xl font-bold text-accent-coral transition hover:bg-accent-coral/20"
          @click="handleVotingResult"
        >
          {{ mode === 'NARRATOR_ONLY' ? t.voting.exitBtn : t.voting.resultBtn }}
        </button>
      </div>
    </div>

    <!-- ═══════════════════════════ RESULT ═════════════════════════════ -->
    <div v-else-if="phase === 'RESULT'" class="mx-auto max-w-md px-4 py-12 animate-fade-up">
      <!-- Header -->
      <div class="mb-8 text-center">
        <div
          class="mb-3 inline-flex items-center gap-2 border border-border-default bg-bg-surface px-3 py-1 font-display text-xs tracking-widest text-text-dim uppercase"
        >
          {{ t.result.badge }}
        </div>
        <h2 class="font-display text-4xl font-bold text-text-primary">{{ t.result.title }}</h2>
      </div>

      <!-- Players -->
      <div class="space-y-2 mb-8">
        <div
          v-for="p in players"
          :key="p.id"
          class="border border-border-default bg-bg-surface px-4 py-3 flex items-center justify-between"
        >
          <div>
            <div class="text-xs text-text-dim font-display uppercase tracking-wide mb-0.5">
              {{ p.name }}
            </div>
            <div class="font-display font-semibold text-text-primary">
              {{ t.roles[p.currentRole].name }}
            </div>
            <div v-if="p.initialRole !== p.currentRole" class="text-[10px] text-accent-sky italic">
              {{ t.result.initiallyLabel(t.roles[p.initialRole].name) }}
            </div>
          </div>
          <div
            class="text-[10px] font-display font-bold px-2 py-1 border"
            :class="
              ROLE_DETAILS[p.currentRole].team === 'WEREWOLF'
                ? 'border-accent-coral bg-accent-coral/10 text-accent-coral'
                : ROLE_DETAILS[p.currentRole].team === 'TANNER'
                  ? 'border-accent-amber bg-accent-amber/10 text-accent-amber'
                  : 'border-accent-sky bg-accent-sky/10 text-accent-sky'
            "
          >
            {{
              ROLE_DETAILS[p.currentRole].team === 'WEREWOLF'
                ? t.result.teams.WEREWOLF
                : ROLE_DETAILS[p.currentRole].team === 'TANNER'
                  ? t.result.teams.TANNER
                  : t.result.teams.VILLAGER
            }}
          </div>
        </div>
      </div>

      <!-- Center cards -->
      <div class="mb-8 border border-border-default bg-bg-surface p-4">
        <p class="mb-3 font-display text-xs tracking-widest text-text-dim uppercase">
          <span class="text-accent-amber">//</span> {{ t.result.centerSection }}
        </p>
        <div class="grid grid-cols-3 gap-2">
          <div
            v-for="(role, i) in centerCards"
            :key="i"
            class="border border-border-default bg-bg-elevated p-3 text-center"
          >
            <Icon :icon="ROLE_DETAILS[role].icon" class="size-4 mx-auto mb-1 text-text-dim" />
            <div class="text-[10px] text-text-dim mb-0.5">#{{ i + 1 }}</div>
            <div class="font-display text-xs font-semibold">{{ t.roles[role].name }}</div>
          </div>
        </div>
      </div>

      <!-- Action buttons -->
      <div class="space-y-2">
        <button
          class="w-full border border-text-primary bg-text-primary text-bg-deep py-4 font-display font-bold transition hover:opacity-90 flex items-center justify-center gap-2"
          @click="goHome"
        >
          <Icon icon="lucide:refresh-cw" class="size-4" />
          {{ t.result.playAgain }}
        </button>
        <RouterLink
          to="/"
          class="w-full border border-border-default bg-bg-surface py-3 font-display text-sm text-text-secondary transition hover:border-accent-coral hover:text-accent-coral flex items-center justify-center gap-2"
        >
          <Icon icon="lucide:home" class="size-4" />
          {{ t.result.backHome }}
        </RouterLink>
      </div>
    </div>
  </div>
</template>
