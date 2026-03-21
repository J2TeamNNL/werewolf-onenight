# Changelog

## 2026-03-21 (i18n)

- feat(werewolf-onenight): thêm dual language VI/EN support
- feat(werewolf-onenight): tạo i18n.ts — full translations 7 phases + 11 roles
- feat(werewolf-onenight): tạo composables/useLanguage.ts — localStorage persistence
- feat(werewolf-onenight): cập nhật index.vue — VI/EN toggle, wire t.* throughout
- docs(werewolf-onenight): tạo README.md bilingual, xoá .ai/README.md
- chore: thêm CLAUDE.md vào .gitignore
- ✅ vue-tsc --build: exit 0
- ✅ oxlint + eslint: 0 warnings, 0 errors

## 2026-03-21

- feat(werewolf-onenight): thêm sub-app Ma Sói Một Đêm (One Night Ultimate Werewolf)
- feat(werewolf-onenight): tạo types.ts (Role enum, ROLE_DETAILS, NIGHT_ORDER, Player)
- feat(werewolf-onenight): tạo meta.ts (PageMeta, category: game)
- feat(werewolf-onenight): tạo index.vue — 7 phase game UI
- fix(werewolf-onenight): sửa TS2538 (idx1 undefined) và TS2367 (CENTER type không có trong union)
- chore(.ai): tạo thư mục .ai và rules.md cho project
- ✅ vue-tsc --build: exit 0 (no errors)
- ✅ pnpm lint:ci: 0 warnings, 0 errors
