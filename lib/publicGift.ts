import { Gift } from '@/lib/types'

export type ClientGift = Omit<Gift, 'passcode'> & { locked: boolean }

export function toClientGift(gift: Gift): ClientGift {
  const rest = { ...gift }
  delete rest.passcode
  return { ...rest, locked: Boolean(gift.passcode) }
}
