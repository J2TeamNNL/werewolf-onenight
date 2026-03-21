# Task: Ma Sói Một Đêm Sub-app

## Planning
- [x] Nghiên cứu source project `werewolf-onenight`
- [x] Nghiên cứu design system và mẫu tham khảo  
- [x] Kiểm tra không trùng app (khác `werewolf-host`)
- [x] Viết implementation plan
- [x] Tạo project AI rules (`.ai/rules.md`)

## Implementation
- [x] Tạo `types.ts` — Role, ROLE_DETAILS, NIGHT_ORDER, Player
- [x] Tạo `meta.ts` — PageMeta
- [x] Tạo `index.vue` — full game UI (7 phases)

## Dual Language (VI/EN)
- [x] Tạo `i18n.ts` — full translations cho tất cả 7 phases + 11 roles (name, description, narration)
- [x] Tạo `composables/useLanguage.ts` — language composable, localStorage persistence
- [x] Cập nhật `index.vue` — wire i18n, replace all VI strings với `t.*`, thêm VI/EN toggle button
- [x] Xoá `.ai/README.md` (superseded bởi README.md mới)
- [x] Tạo `README.md` — bilingual game README (VI + EN)

## Verification
- [x] `pnpm exec vue-tsc --build` — exit 0, no type errors
- [x] `pnpm lint:ci` — 0 warnings, 0 errors
