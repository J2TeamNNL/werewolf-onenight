import { Role } from './types'

export type Language = 'vi' | 'en'

export interface RoleTranslation {
  name: string
  description: string
  narration: string
}

export interface Translations {
  home: {
    title: string
    titleAccent: string
    subtitle: string
    narratorMode: string
    narratorModeBadge: string
    narratorModeDesc: string
    singleMode: string
    singleModeDesc: string
    backHome: string
  }
  setup: {
    title: string
    exit: string
    playersSection: string
    add: string
    playerPrefix: string
    playerCountSection: string
    playerCountLabel: string
    rolesSection: string
    startBtn: string
    totalHint: (need: number, have: number) => string
    placeholder: (i: number) => string
  }
  reveal: {
    progress: string
    passTo: string
    tapReveal: string
    youAre: string
    confirmed: string
    teams: Record<'WEREWOLF' | 'VILLAGER' | 'TANNER', string>
  }
  night: {
    intro: string
    introSub: string
    startBtn: string
    step: (i: number, total: number) => string
    werewolfTeam: string
    loneWolf: string
    minionWolves: string
    noWolves: string
    masonOthers: string
    loneMason: string
    seerFirst: string
    seerSecond: string
    troubleFirst: string
    troubleSecond: string
    robberTarget: string
    drunkTarget: string
    centerCard: (i: number) => string
    swapSuccess: string
    actionResult: (name: string) => string
    insomniacRole: string
    insomniacCheck: string
    nextBtn: string
    endNightBtn: string
  }
  day: {
    title: string
    sub: string
    addTime: string
    voteBtn: string
  }
  voting: {
    title: string
    sub: string
    resultBtn: string
    exitBtn: string
  }
  result: {
    badge: string
    title: string
    initiallyLabel: (name: string) => string
    teams: Record<'WEREWOLF' | 'VILLAGER' | 'TANNER', string>
    centerSection: string
    playAgain: string
    backHome: string
  }
  roles: Record<Role, RoleTranslation>
}

export const translations: Record<Language, Translations> = {
  vi: {
    home: {
      title: 'Ma Sói',
      titleAccent: 'Một Đêm',
      subtitle: 'Trò chơi suy luận kịch tính — chỉ 1 đêm duy nhất',
      narratorMode: 'Quản Trò',
      narratorModeBadge: '(Dùng bài thật)',
      narratorModeDesc: 'Đọc lời thoại điều phối ban đêm. Cần có bộ bài Ma Sói thật.',
      singleMode: 'Chơi Chung 1 Điện Thoại',
      singleModeDesc:
        'Không cần bài thật. Truyền tay điện thoại để xem vai và thực hiện chức năng.',
      backHome: 'Về trang chủ',
    },
    setup: {
      title: 'Thiết Lập Ván Chơi',
      exit: 'Thoát',
      playersSection: 'Người chơi',
      add: 'Thêm',
      playerPrefix: 'Người chơi',
      playerCountSection: 'Số người chơi',
      playerCountLabel: 'Số lượng người chơi',
      rolesSection: 'Vai trò',
      startBtn: 'BẮT ĐẦU CHƠI',
      totalHint: (need, have) => `Cần đúng ${need} lá bài (${have} đã chọn)`,
      placeholder: (i) => `Người chơi ${i + 1}`,
    },
    reveal: {
      progress: 'Xem bài',
      passTo: 'Đưa điện thoại cho:',
      tapReveal: 'Chạm để xem vai',
      youAre: 'Bạn là',
      confirmed: 'Đã hiểu — đưa điện thoại lại',
      teams: {
        WEREWOLF: '🐺 Phe Sói',
        VILLAGER: '👥 Phe Dân',
        TANNER: '💀 Độc lập',
      },
    },
    night: {
      intro: 'Màn Đêm Buông Xuống',
      introSub: 'Tất cả người chơi vui lòng nhắm mắt lại.',
      startBtn: 'Bắt đầu gọi tên',
      step: (i, total) => `Bước ${i}/${total}`,
      werewolfTeam: 'Đồng loại của bạn:',
      loneWolf: 'Bạn là Sói đơn độc. Bạn có thể xem 1 lá bài ở giữa bàn.',
      minionWolves: 'Những con Sói là:',
      noWolves: 'Không có Ma Sói nào!',
      masonOthers: 'Thợ Xây khác:',
      loneMason: 'Bạn là Thợ Xây duy nhất.',
      seerFirst: 'Chọn 1 người hoặc 2 lá giữa bàn (tuỳ chọn):',
      seerSecond: 'Chọn lá thứ 2:',
      troubleFirst: 'Chọn 2 người để tráo bài (tuỳ chọn):',
      troubleSecond: 'Chọn người thứ 2:',
      robberTarget: 'Chọn 1 người để tráo bài (tuỳ chọn):',
      drunkTarget: 'Chọn 1 lá giữa bàn để tráo (bắt buộc):',
      centerCard: (i) => `Lá ${i + 1}`,
      swapSuccess: 'Đã tráo bài thành công!',
      actionResult: (name) => `Kết quả: ${name}`,
      insomniacRole: 'Vai trò hiện tại của bạn:',
      insomniacCheck: 'Xem vai trò của mình',
      nextBtn: 'Bước tiếp theo',
      endNightBtn: 'Kết thúc Đêm',
    },
    day: {
      title: 'Trời Sáng!',
      sub: 'Tất cả mọi người mở mắt.\nHãy thảo luận để tìm ra Ma Sói!',
      addTime: '+1 phút',
      voteBtn: 'Tiến Hành Bỏ Phiếu',
    },
    voting: {
      title: 'Thời Khắc Phán Xét!',
      sub: 'Đếm 1, 2, 3 và cùng lúc chỉ tay vào người bạn muốn treo cổ.',
      resultBtn: 'XEM KẾT QUẢ',
      exitBtn: 'KẾT THÚC VÁN',
    },
    result: {
      badge: 'Kết quả chung cuộc',
      title: 'Lật Bài!',
      initiallyLabel: (name) => `(Ban đầu: ${name})`,
      teams: {
        WEREWOLF: 'Phe Sói',
        VILLAGER: 'Phe Dân',
        TANNER: 'Độc lập',
      },
      centerSection: '3 lá giữa bàn',
      playAgain: 'Chơi ván mới',
      backHome: 'Về trang chủ',
    },
    roles: {
      [Role.WEREWOLF]: {
        name: 'Ma Sói',
        description: 'Thức dậy để nhận diện những con Sói khác.',
        narration: 'Ma Sói, hãy thức dậy và nhận diện đồng loại của mình.',
      },
      [Role.MINION]: {
        name: 'Kẻ Phản Bội',
        description: 'Thức dậy để xem ai là Ma Sói (Sói không biết bạn).',
        narration: 'Kẻ Phản Bội, hãy thức dậy để xem ai là Ma Sói.',
      },
      [Role.MASON]: {
        name: 'Thợ Xây',
        description: 'Thức dậy để nhận diện người Thợ Xây còn lại.',
        narration: 'Thợ Xây, hãy thức dậy và nhận diện người Thợ Xây còn lại.',
      },
      [Role.SEER]: {
        name: 'Tiên Tri',
        description: 'Được xem 1 lá bài của người khác hoặc 2 lá bài ở giữa bàn.',
        narration:
          'Tiên Tri, hãy thức dậy. Bạn có thể xem 1 lá bài của người khác hoặc 2 lá bài ở giữa bàn.',
      },
      [Role.ROBBER]: {
        name: 'Đạo Tặc',
        description: 'Tráo bài của mình với một người khác, sau đó xem lá bài mới.',
        narration:
          'Đạo Tặc, hãy thức dậy. Bạn có thể tráo bài của mình với một người khác, sau đó xem lá bài mới của bạn.',
      },
      [Role.TROUBLEMAKER]: {
        name: 'Kẻ Phá Rối',
        description: 'Tráo đổi bài của 2 người chơi khác nhau mà không được xem.',
        narration:
          'Kẻ Phá Rối, hãy thức dậy. Bạn có thể tráo đổi bài của 2 người chơi khác nhau mà không được xem.',
      },
      [Role.DRUNK]: {
        name: 'Kẻ Say Rượu',
        description: 'Bắt buộc tráo bài của mình với 1 lá ở giữa bàn mà không được xem.',
        narration:
          'Kẻ Say Rượu, hãy thức dậy. Bắt buộc tráo bài của mình với 1 lá ở giữa bàn mà không được xem.',
      },
      [Role.INSOMNIAC]: {
        name: 'Kẻ Mất Ngủ',
        description: 'Thức dậy cuối cùng để kiểm tra lại xem lá bài của mình có bị tráo không.',
        narration: 'Kẻ Mất Ngủ, hãy thức dậy và kiểm tra lại xem lá bài của mình có bị tráo không.',
      },
      [Role.VILLAGER]: {
        name: 'Dân Làng',
        description: 'Ngủ ngon suốt đêm và không có chức năng gì.',
        narration: '',
      },
      [Role.HUNTER]: {
        name: 'Thợ Săn',
        description: 'Nếu bị dân làng treo cổ, người bạn chọn sẽ phải chết theo.',
        narration: '',
      },
      [Role.TANNER]: {
        name: 'Kẻ Chán Đời',
        description: 'Chỉ giành chiến thắng nếu bị dân làng bỏ phiếu treo cổ.',
        narration: '',
      },
    },
  },
  en: {
    home: {
      title: 'Werewolf',
      titleAccent: 'One Night',
      subtitle: 'A dramatic deduction game — just 1 night',
      narratorMode: 'Host Mode',
      narratorModeBadge: '(Real cards required)',
      narratorModeDesc: 'Narrates the night phase. Requires a real One Night Werewolf card set.',
      singleMode: 'Single Device',
      singleModeDesc: 'No cards needed. Pass the phone to reveal roles and perform actions.',
      backHome: 'Back to home',
    },
    setup: {
      title: 'Game Setup',
      exit: 'Exit',
      playersSection: 'Players',
      add: 'Add',
      playerPrefix: 'Player',
      playerCountSection: 'Player Count',
      playerCountLabel: 'Number of players',
      rolesSection: 'Roles',
      startBtn: 'START GAME',
      totalHint: (need, have) => `Need exactly ${need} cards (${have} selected)`,
      placeholder: (i) => `Player ${i + 1}`,
    },
    reveal: {
      progress: 'Card Reveal',
      passTo: 'Pass phone to:',
      tapReveal: 'Tap to reveal role',
      youAre: 'You are',
      confirmed: 'Got it — pass the phone back',
      teams: {
        WEREWOLF: '🐺 Werewolf',
        VILLAGER: '👥 Villager',
        TANNER: '💀 Independent',
      },
    },
    night: {
      intro: 'Night Falls',
      introSub: 'Everyone please close your eyes.',
      startBtn: 'Begin calling roles',
      step: (i, total) => `Step ${i}/${total}`,
      werewolfTeam: 'Your werewolf partners:',
      loneWolf: 'You are the lone wolf. You may look at 1 center card.',
      minionWolves: 'The werewolves are:',
      noWolves: 'No werewolves in this game!',
      masonOthers: 'Other masons:',
      loneMason: 'You are the only mason.',
      seerFirst: 'Choose 1 player or 2 center cards (optional):',
      seerSecond: 'Choose the 2nd card:',
      troubleFirst: 'Choose 2 players to swap cards (optional):',
      troubleSecond: 'Choose the 2nd player:',
      robberTarget: 'Choose 1 player to swap with (optional):',
      drunkTarget: 'Choose 1 center card to swap (required):',
      centerCard: (i) => `Card ${i + 1}`,
      swapSuccess: 'Cards swapped successfully!',
      actionResult: (name) => `Result: ${name}`,
      insomniacRole: 'Your current role:',
      insomniacCheck: 'Check my role',
      nextBtn: 'Next step',
      endNightBtn: 'End Night',
    },
    day: {
      title: 'Dawn!',
      sub: 'Everyone open your eyes.\nDiscuss and find the werewolf!',
      addTime: '+1 min',
      voteBtn: 'Proceed to Vote',
    },
    voting: {
      title: 'Judgment Time!',
      sub: 'Count 1, 2, 3 and simultaneously point at the player you want to eliminate.',
      resultBtn: 'SEE RESULTS',
      exitBtn: 'END GAME',
    },
    result: {
      badge: 'Final Results',
      title: 'Cards Revealed!',
      initiallyLabel: (name) => `(Initially: ${name})`,
      teams: {
        WEREWOLF: 'Werewolf',
        VILLAGER: 'Villager',
        TANNER: 'Independent',
      },
      centerSection: '3 center cards',
      playAgain: 'New game',
      backHome: 'Back to home',
    },
    roles: {
      [Role.WEREWOLF]: {
        name: 'Werewolf',
        description: 'Wake up and recognize your fellow werewolves.',
        narration: 'Werewolves, wake up and recognize each other.',
      },
      [Role.MINION]: {
        name: 'Minion',
        description: "Wake up to see who the Werewolves are (they don't know you).",
        narration: 'Minion, wake up and see who the Werewolves are.',
      },
      [Role.MASON]: {
        name: 'Mason',
        description: 'Wake up and recognize the other Mason.',
        narration: 'Masons, wake up and recognize each other.',
      },
      [Role.SEER]: {
        name: 'Seer',
        description: "Look at 1 other player's card, or 2 center cards.",
        narration: "Seer, wake up. You may look at one player's card or two of the center cards.",
      },
      [Role.ROBBER]: {
        name: 'Robber',
        description: 'Swap your card with another player, then look at your new card.',
        narration:
          'Robber, wake up. You may swap your card with another player and view your new card.',
      },
      [Role.TROUBLEMAKER]: {
        name: 'Troublemaker',
        description: "Swap two other players' cards without looking at them.",
        narration:
          "Troublemaker, wake up. You may swap two other players' cards without looking at them.",
      },
      [Role.DRUNK]: {
        name: 'Drunk',
        description: 'You must swap your card with a center card without looking.',
        narration:
          'Drunk, wake up. You must swap your card with a center card without looking at it.',
      },
      [Role.INSOMNIAC]: {
        name: 'Insomniac',
        description: 'Wake up last to check if your card was swapped during the night.',
        narration: 'Insomniac, wake up and check if your card was swapped during the night.',
      },
      [Role.VILLAGER]: {
        name: 'Villager',
        description: 'Sleep through the night with no special ability.',
        narration: '',
      },
      [Role.HUNTER]: {
        name: 'Hunter',
        description: 'If eliminated, the player you point at is also eliminated.',
        narration: '',
      },
      [Role.TANNER]: {
        name: 'Tanner',
        description: 'You win only if you are voted out by the villagers.',
        narration: '',
      },
    },
  },
}
