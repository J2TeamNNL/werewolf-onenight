/**
 * Flow tests for Ma Sói Một Đêm — two game modes
 *
 * NARRATOR_ONLY: HOME → SETUP (player-count stepper) → NIGHT → DAY → VOTING → RESULT
 * SINGLE_DEVICE: HOME → SETUP (player-name list) → REVEAL → NIGHT → DAY → VOTING → RESULT
 *
 * Default 3-player setup activates 4 night roles in order:
 * WEREWOLF → SEER → ROBBER → TROUBLEMAKER (all optional actions — no interaction required)
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import WerewolfOnenight from '../index.vue'

// ─── Stubs ────────────────────────────────────────────────────────────────────

vi.mock('@iconify/vue', () => ({
  Icon: { template: '<span />' },
}))

// Prevent timers from auto-advancing night steps
vi.mock('@vueuse/core', () => ({
  useIntervalFn: vi.fn(() => ({
    pause: vi.fn(),
    resume: vi.fn(),
    isActive: false,
  })),
}))

// Mock composables that use module-level localStorage access at import time
vi.mock('../composables/useLanguage', async () => {
  const { ref, computed } = await import('vue')
  const { translations } = await import('../i18n')
  return {
    useLanguage: () => {
      const language = ref<'vi' | 'en'>('vi')
      return {
        language,
        t: computed(() => translations[language.value]),
        toggleLanguage: vi.fn(),
      }
    },
  }
})

vi.mock('../composables/useAudio', () => ({
  useAudio: () => ({
    sfxEnabled: { value: true },
    playNightFalls: vi.fn(),
    playRoleChime: vi.fn(),
    playDawn: vi.fn(),
    playVoting: vi.fn(),
    toggleSfx: vi.fn(),
  }),
}))

vi.mock('../composables/useSpeech', () => ({
  useSpeech: () => ({
    voiceEnabled: { value: true },
    speak: vi.fn(),
    stopSpeech: vi.fn(),
    toggleVoice: vi.fn(),
  }),
}))

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function mountGame() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/werewolf-onenight', component: WerewolfOnenight }],
  })
  router.push('/werewolf-onenight')
  await router.isReady()
  return mount(WerewolfOnenight, {
    global: {
      plugins: [router],
      stubs: {
        RouterLink: { template: '<a><slot /></a>' },
      },
    },
  })
}

type Wrapper = ReturnType<typeof mountGame>

/** Find the first button whose visible text contains `text`. */
function findBtn(wrapper: Wrapper, text: string) {
  return wrapper.findAll('button').find((b) => b.text().includes(text))
}

beforeEach(() => {
  vi.clearAllMocks()
})

/**
 * Click through the night phase with the default 3-player role set.
 * Active night roles: WEREWOLF → SEER → ROBBER → TROUBLEMAKER (4 roles)
 * Sequence: begin → next × 3 → end night
 */
async function completeNightPhase(wrapper: Wrapper) {
  await findBtn(wrapper, 'Bắt đầu gọi tên')!.trigger('click') // intro → role 0
  for (let i = 0; i < 3; i++) {
    await findBtn(wrapper, 'Bước tiếp theo')!.trigger('click') // roles 1 → 2 → 3
  }
  await findBtn(wrapper, 'Kết thúc Đêm')!.trigger('click') // role 3 (last) → DAY
}

// ─── NARRATOR_ONLY ────────────────────────────────────────────────────────────

describe('NARRATOR_ONLY mode', () => {
  it('SETUP shows player-count stepper, not player-name list', async () => {
    const w = await mountGame()

    await findBtn(w, 'Quản Trò')!.trigger('click')

    expect(w.html()).toContain('Thiết Lập Ván Chơi') // setup title
    expect(w.html()).toContain('Số lượng người chơi') // narrator-only count label
    expect(findBtn(w, 'Thêm')).toBeUndefined() // add-player button hidden
  })

  it('startGame skips REVEAL and enters NIGHT directly', async () => {
    const w = await mountGame()

    await findBtn(w, 'Quản Trò')!.trigger('click')
    await findBtn(w, 'BẮT ĐẦU CHƠI')!.trigger('click')

    expect(w.html()).toContain('Màn Đêm Buông Xuống') // night intro
    expect(w.html()).not.toContain('Xem bài') // reveal progress absent
  })

  it('full flow: HOME → SETUP → NIGHT → DAY → VOTING → HOME (no result screen)', async () => {
    const w = await mountGame()

    await findBtn(w, 'Quản Trò')!.trigger('click')
    await findBtn(w, 'BẮT ĐẦU CHƠI')!.trigger('click')

    await completeNightPhase(w)
    expect(w.html()).toContain('Trời Sáng!')

    await findBtn(w, 'Tiến Hành Bỏ Phiếu')!.trigger('click')
    expect(w.html()).toContain('Thời Khắc Phán Xét!')

    // NARRATOR_ONLY skips result — returns to HOME
    await findBtn(w, 'KẾT THÚC VÁN')!.trigger('click')
    expect(w.html()).toContain('Ma Sói') // back on HOME
    expect(w.html()).not.toContain('Lật Bài!')
  })
})

// ─── SINGLE_DEVICE ────────────────────────────────────────────────────────────

describe('SINGLE_DEVICE mode', () => {
  it('SETUP shows player-name list with Add button, not narrator stepper', async () => {
    const w = await mountGame()

    await findBtn(w, 'Chơi Chung 1 Điện Thoại')!.trigger('click')

    expect(w.html()).toContain('Thiết Lập Ván Chơi') // setup title
    expect(findBtn(w, 'Thêm')).toBeTruthy() // add-player button visible
    expect(w.html()).not.toContain('Số lượng người chơi') // narrator stepper hidden
  })

  it('startGame enters REVEAL phase, not NIGHT', async () => {
    const w = await mountGame()

    await findBtn(w, 'Chơi Chung 1 Điện Thoại')!.trigger('click')
    await findBtn(w, 'BẮT ĐẦU CHƠI')!.trigger('click')

    expect(w.html()).toContain('Xem bài') // reveal progress
    expect(w.html()).not.toContain('Màn Đêm Buông Xuống') // night intro absent
  })

  it('REVEAL passes phone through all 3 players then enters NIGHT', async () => {
    const w = await mountGame()

    await findBtn(w, 'Chơi Chung 1 Điện Thoại')!.trigger('click')
    await findBtn(w, 'BẮT ĐẦU CHƠI')!.trigger('click')

    // Reveal card for each of the 3 players
    for (let i = 0; i < 3; i++) {
      await findBtn(w, 'Chạm để xem vai')!.trigger('click') // flip card
      await findBtn(w, 'Đã hiểu')!.trigger('click') // confirm & pass phone
    }

    expect(w.html()).toContain('Màn Đêm Buông Xuống') // night intro
  })

  it('full flow: HOME → SETUP → REVEAL → NIGHT → DAY → VOTING → RESULT', async () => {
    const w = await mountGame()

    await findBtn(w, 'Chơi Chung 1 Điện Thoại')!.trigger('click')
    await findBtn(w, 'BẮT ĐẦU CHƠI')!.trigger('click')

    for (let i = 0; i < 3; i++) {
      await findBtn(w, 'Chạm để xem vai')!.trigger('click')
      await findBtn(w, 'Đã hiểu')!.trigger('click')
    }

    await completeNightPhase(w)
    expect(w.html()).toContain('Trời Sáng!')

    await findBtn(w, 'Tiến Hành Bỏ Phiếu')!.trigger('click')
    expect(w.html()).toContain('Thời Khắc Phán Xét!')

    await findBtn(w, 'XEM KẾT QUẢ')!.trigger('click')
    expect(w.html()).toContain('Lật Bài!')
    expect(w.html()).toContain('Người chơi 1') // player cards visible in result
  })
})
