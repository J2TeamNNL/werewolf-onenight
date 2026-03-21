# AI Agent Rules — vibe.j2team.org

## Lưu trữ tài liệu

Trước khi bắt đầu bất kỳ tác vụ nào, AI agent **PHẢI** lưu các file sau vào thư mục `.ai/`:

```
.ai/
  implementation_plan.md    # Kế hoạch triển khai chi tiết
  task.md                   # Checklist công việc ([ ] / [/] / [x])
  changelog.md              # Lịch sử thay đổi theo ngày
```

- **`implementation_plan.md`**: Mô tả cụ thể từng file sẽ thay đổi, lý do thay đổi, và kế hoạch kiểm thử
- **`task.md`**: Checklist dạng markdown, cập nhật liên tục trong suốt quá trình làm việc
- **`changelog.md`**: Ghi lại tất cả thay đổi theo format Conventional Commits, ví dụ:
  ```
  ## 2026-03-21
  - feat(werewolf-onenight): thêm sub-app Ma Sói Một Đêm
  - fix(werewolf-onenight): sửa logic tráo bài Đạo Tặc
  ```

## Quy trình làm việc

1. **Đọc AGENTS.md** trước khi làm bất cứ điều gì
2. **Lưu plan vào `.ai/`** — implementation_plan.md + task.md + changelog.md
3. **Kiểm tra không trùng** sub-app (`src/views/`) và PRs mở
4. **Code** theo design system (`docs/DESIGN_SYSTEM.md`)
5. **Verify**: chạy `pnpm build` + `pnpm lint:ci` trước khi báo cáo xong

## Quy tắc cốt lõi (tóm tắt từ AGENTS.md)

- Dùng VueUse composables thay vì viết tay (useIntervalFn, useEventListener, useLocalStorage...)
- Dùng `@iconify/vue` cho tất cả icons, ưu tiên `lucide:*`
- Không dùng `any`/`unknown`, tuân thủ TypeScript strict
- Không thêm dependency mới trừ khi được approve
- Mỗi sub-page phải có `RouterLink to="/"` về trang chủ
- Không inline multiple statements trong `@click` (Oxfmt strip semicolons)
- Cleanup tất cả side effects trong `onUnmounted` (hoặc dùng VueUse auto-cleanup)
- Đặt assets lớn (> 50 kB) vào `public/<app-name>/`, không import vào JS bundle
