# Ma Sói Một Đêm — Implementation Plan

**Ngày**: 2026-03-21  
**Author**: Hang Va Long

## Tổng quan

Clone trò chơi **One Night Ultimate Werewolf** từ repo `werewolf-onenight` vào vibe.j2team.org.

**Khác biệt với `werewolf-host`** (đã có): `werewolf-host` là Ma Sói truyền thống nhiều đêm; `werewolf-onenight` là phiên bản Một Đêm — 1 đêm duy nhất, tráo bài, không vòng loại.

## Files sẽ tạo

### `src/views/werewolf-onenight/types.ts` [NEW]
- `Role` enum (11 vai)
- `ROLE_DETAILS` record — tên, mô tả, team
- `NIGHT_ORDER` — thứ tự gọi đêm
- `Player` interface
- **Bỏ**: `generateNarration` (cần Google API key)

### `src/views/werewolf-onenight/meta.ts` [NEW]
- `name`: `'Ma Sói Một Đêm'`
- `description`: mô tả game
- `author`: `'Hang Va Long'`
- `category`: `'game'`

### `src/views/werewolf-onenight/index.vue` [NEW]
Full game UI với 7 phase:

| Phase | Mô tả |
|-------|-------|
| HOME | Chọn chế độ chơi |
| SETUP | Thêm người chơi + chọn vai |
| REVEAL | Truyền tay xem vai (mode 1 điện thoại) |
| NIGHT | Gọi từng vai, interactive actions |
| DAY | Timer thảo luận |
| VOTING | Đếm ngược |
| RESULT | Hiện tất cả vai |

## Thay đổi so với bản gốc

| Gốc | Thay thế |
|-----|----------|
| `@motionone/vue` | CSS transitions + `animate-fade-up` |
| `lucide-vue-next` | `@iconify/vue` (lucide icons) |
| `canvas-confetti` | Bỏ |
| `@google/genai` TTS | Bỏ |
| slate-900 colors | Design system tokens |
| `any[]` types | Typed `Player[]` |
| Không có back link | `RouterLink to="/"` |
| Manual intervals | VueUse `useIntervalFn` |

## Verification Plan

```bash
pnpm build        # Type-check + build
pnpm lint:ci      # Lint CI mode
```

Mở `/werewolf-onenight` trên browser, kiểm tra:
1. HOME screen hiển thị với 2 chế độ chơi
2. SETUP cho phép thêm/xóa người chơi + chọn vai
3. Game flow hoạt động end-to-end
4. Responsive trên mobile
5. RouterLink về trang chủ hoạt động
