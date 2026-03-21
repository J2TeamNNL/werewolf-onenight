# Ma Sói Một Đêm / One Night Werewolf

**VI:** Trò chơi suy luận dựa trên *One Night Ultimate Werewolf* — chỉ 1 đêm, không cần quản trò, chỉ cần 1 điện thoại.

**EN:** A web adaptation of *One Night Ultimate Werewolf* — one night only, no moderator needed, just 1 phone.

---

## Luồng game / Game Flow

```
HOME → SETUP → REVEAL* → NIGHT → DAY → VOTING → RESULT
```

*REVEAL chỉ có ở chế độ 1 điện thoại / *REVEAL only in Single Device mode*

| Phase | VI | EN |
|-------|----|----|
| HOME | Chọn chế độ chơi | Choose game mode |
| SETUP | Thêm người chơi, chọn vai | Add players, pick roles |
| REVEAL | Truyền tay xem bài bí mật | Pass phone to view secret role |
| NIGHT | Gọi từng vai theo thứ tự | Call each role in order |
| DAY | Đếm giờ thảo luận | Discussion timer |
| VOTING | Bỏ phiếu đồng thời | Simultaneous vote |
| RESULT | Lật bài toàn bộ | Full card reveal |

---

## Các vai trò / Roles

| VI | EN | Phe / Team | Hành động đêm / Night action |
|----|----|-----------|-------------------------------|
| Ma Sói | Werewolf | Sói / Werewolf | Nhận diện đồng loại / Recognize teammates |
| Kẻ Phản Bội | Minion | Sói / Werewolf | Xem ai là Sói / See who the wolves are |
| Thợ Xây | Mason | Dân / Villager | Nhận diện nhau / Recognize each other |
| Tiên Tri | Seer | Dân / Villager | Xem 1 bài người / 2 bài giữa / Look at 1 player or 2 center cards |
| Đạo Tặc | Robber | Dân / Villager | Tráo + xem bài mới / Swap & view new card |
| Kẻ Phá Rối | Troublemaker | Dân / Villager | Tráo bài 2 người khác / Swap 2 others' cards |
| Kẻ Say Rượu | Drunk | Dân / Villager | Bắt buộc tráo với bài giữa / Must swap with center |
| Kẻ Mất Ngủ | Insomniac | Dân / Villager | Kiểm tra bài cuối đêm / Check card at end of night |
| Dân Làng | Villager | Dân / Villager | Không hành động / No action |
| Thợ Săn | Hunter | Dân / Villager | Kéo người theo khi bị treo / Eliminate 1 on death |
| Kẻ Chán Đời | Tanner | Độc lập / Independent | Thắng nếu bị treo cổ / Wins if eliminated |

---

## Chế độ chơi / Game Modes

**Quản Trò AI / AI Narrator** — Dùng bài thật. AI đọc lời thoại ban đêm, người chơi tự thực hiện hành động trên bài vật lý. / Use real cards. AI narrates the night; players act on physical cards.

**Chơi Chung 1 Điện Thoại / Single Device** — Không cần bài. App gán vai bí mật, người chơi truyền tay điện thoại để xem và thực hiện hành động. / No cards needed. App assigns roles; players pass the phone to reveal and act.

---

## Dev notes

- **Author:** Hang Va Long
- **Stack:** Vue 3, TypeScript, Tailwind CSS v4, `@vueuse/core`, `@iconify/vue`
- **i18n:** per-page composable pattern (`composables/useLanguage.ts`), persisted to `localStorage` with key `werewolf-onenight-lang`
- **No database**, no external API calls
- All game state is ephemeral (in-memory, resets on page reload)
