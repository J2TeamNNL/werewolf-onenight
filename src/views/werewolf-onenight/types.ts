export enum Role {
  WEREWOLF = 'WEREWOLF',
  SEER = 'SEER',
  ROBBER = 'ROBBER',
  TROUBLEMAKER = 'TROUBLEMAKER',
  VILLAGER = 'VILLAGER',
  INSOMNIAC = 'INSOMNIAC',
  MASON = 'MASON',
  TANNER = 'TANNER',
  DRUNK = 'DRUNK',
  HUNTER = 'HUNTER',
  MINION = 'MINION',
}

export type Team = 'VILLAGER' | 'WEREWOLF' | 'TANNER'

export interface RoleDetail {
  name: string
  description: string
  order: number
  team: Team
  icon: string
}

export interface Player {
  id: string
  name: string
  initialRole: Role
  currentRole: Role
}

export const ROLE_DETAILS: Record<Role, RoleDetail> = {
  [Role.WEREWOLF]: {
    name: 'Ma Sói',
    description: 'Thức dậy để nhận diện những con Sói khác.',
    order: 1,
    team: 'WEREWOLF',
    icon: 'lucide:moon',
  },
  [Role.MINION]: {
    name: 'Kẻ Phản Bội',
    description: 'Thức dậy để xem ai là Ma Sói (Sói không biết bạn).',
    order: 2,
    team: 'WEREWOLF',
    icon: 'lucide:user-x',
  },
  [Role.MASON]: {
    name: 'Thợ Xây',
    description: 'Thức dậy để nhận diện người Thợ Xây còn lại.',
    order: 3,
    team: 'VILLAGER',
    icon: 'lucide:hammer',
  },
  [Role.SEER]: {
    name: 'Tiên Tri',
    description: 'Được xem 1 lá bài của người khác hoặc 2 lá bài ở giữa bàn.',
    order: 4,
    team: 'VILLAGER',
    icon: 'lucide:eye',
  },
  [Role.ROBBER]: {
    name: 'Đạo Tặc',
    description: 'Tráo bài của mình với một người khác, sau đó xem lá bài mới.',
    order: 5,
    team: 'VILLAGER',
    icon: 'lucide:shuffle',
  },
  [Role.TROUBLEMAKER]: {
    name: 'Kẻ Phá Rối',
    description: 'Tráo đổi bài của 2 người chơi khác nhau mà không được xem.',
    order: 6,
    team: 'VILLAGER',
    icon: 'lucide:zap',
  },
  [Role.DRUNK]: {
    name: 'Kẻ Say Rượu',
    description: 'Bắt buộc tráo bài của mình với 1 lá ở giữa bàn mà không được xem.',
    order: 7,
    team: 'VILLAGER',
    icon: 'lucide:wine',
  },
  [Role.INSOMNIAC]: {
    name: 'Kẻ Mất Ngủ',
    description: 'Thức dậy cuối cùng để kiểm tra lại xem lá bài của mình có bị tráo không.',
    order: 8,
    team: 'VILLAGER',
    icon: 'lucide:coffee',
  },
  [Role.VILLAGER]: {
    name: 'Dân Làng',
    description: 'Ngủ ngon suốt đêm và không có chức năng gì.',
    order: 99,
    team: 'VILLAGER',
    icon: 'lucide:user',
  },
  [Role.HUNTER]: {
    name: 'Thợ Săn',
    description: 'Nếu bị dân làng treo cổ, người bạn chọn sẽ phải chết theo.',
    order: 99,
    team: 'VILLAGER',
    icon: 'lucide:crosshair',
  },
  [Role.TANNER]: {
    name: 'Kẻ Chán Đời',
    description: 'Chỉ giành chiến thắng nếu bị dân làng bỏ phiếu treo cổ.',
    order: 99,
    team: 'TANNER',
    icon: 'lucide:frown',
  },
}

export const NIGHT_ORDER: Role[] = [
  Role.WEREWOLF,
  Role.MINION,
  Role.MASON,
  Role.SEER,
  Role.ROBBER,
  Role.TROUBLEMAKER,
  Role.DRUNK,
  Role.INSOMNIAC,
]

export const RECOMMENDED_ROLES: Record<number, Role[]> = {
  3: [Role.WEREWOLF, Role.WEREWOLF, Role.SEER, Role.ROBBER, Role.TROUBLEMAKER, Role.TANNER],
  4: [
    Role.WEREWOLF,
    Role.WEREWOLF,
    Role.SEER,
    Role.ROBBER,
    Role.TROUBLEMAKER,
    Role.TANNER,
    Role.VILLAGER,
  ],
  5: [
    Role.WEREWOLF,
    Role.WEREWOLF,
    Role.SEER,
    Role.ROBBER,
    Role.TROUBLEMAKER,
    Role.TANNER,
    Role.VILLAGER,
    Role.DRUNK,
  ],
  6: [
    Role.WEREWOLF,
    Role.WEREWOLF,
    Role.SEER,
    Role.ROBBER,
    Role.TROUBLEMAKER,
    Role.TANNER,
    Role.VILLAGER,
    Role.DRUNK,
    Role.INSOMNIAC,
  ],
  7: [
    Role.WEREWOLF,
    Role.WEREWOLF,
    Role.SEER,
    Role.ROBBER,
    Role.TROUBLEMAKER,
    Role.TANNER,
    Role.VILLAGER,
    Role.DRUNK,
    Role.INSOMNIAC,
    Role.HUNTER,
  ],
  8: [
    Role.WEREWOLF,
    Role.WEREWOLF,
    Role.SEER,
    Role.ROBBER,
    Role.TROUBLEMAKER,
    Role.TANNER,
    Role.VILLAGER,
    Role.VILLAGER,
    Role.DRUNK,
    Role.INSOMNIAC,
    Role.HUNTER,
  ],
  9: [
    Role.WEREWOLF,
    Role.WEREWOLF,
    Role.SEER,
    Role.ROBBER,
    Role.TROUBLEMAKER,
    Role.TANNER,
    Role.VILLAGER,
    Role.VILLAGER,
    Role.DRUNK,
    Role.INSOMNIAC,
    Role.HUNTER,
    Role.MINION,
  ],
  10: [
    Role.WEREWOLF,
    Role.WEREWOLF,
    Role.SEER,
    Role.ROBBER,
    Role.TROUBLEMAKER,
    Role.TANNER,
    Role.VILLAGER,
    Role.DRUNK,
    Role.INSOMNIAC,
    Role.HUNTER,
    Role.MINION,
    Role.MASON,
    Role.MASON,
  ],
}

export function getRoleNarration(role: Role): string {
  switch (role) {
    case Role.WEREWOLF:
      return 'Ma Sói, hãy thức dậy và nhận diện đồng loại của mình.'
    case Role.MINION:
      return 'Kẻ Phản Bội, hãy thức dậy để xem ai là Ma Sói.'
    case Role.MASON:
      return 'Thợ Xây, hãy thức dậy và nhận diện người Thợ Xây còn lại.'
    case Role.SEER:
      return 'Tiên Tri, hãy thức dậy. Bạn có thể xem 1 lá bài của người khác hoặc 2 lá bài ở giữa bàn.'
    case Role.ROBBER:
      return 'Đạo Tặc, hãy thức dậy. Bạn có thể tráo bài của mình với một người khác, sau đó xem lá bài mới của bạn.'
    case Role.TROUBLEMAKER:
      return 'Kẻ Phá Rối, hãy thức dậy. Bạn có thể tráo đổi bài của 2 người chơi khác nhau mà không được xem.'
    case Role.DRUNK:
      return 'Kẻ Say Rượu, hãy thức dậy. Bắt buộc tráo bài của mình với 1 lá ở giữa bàn mà không được xem.'
    case Role.INSOMNIAC:
      return 'Kẻ Mất Ngủ, hãy thức dậy và kiểm tra lại xem lá bài của mình có bị tráo không.'
    default:
      return ''
  }
}
