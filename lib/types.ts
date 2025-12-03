export type GiftContentType = 'image' | 'text' | 'audio' | 'hangman'
export type ExpirationType = 'permanent' | '24h' | '1m'

export interface Gift {
  id: string
  content: string
  contentType: GiftContentType
  text?: string // Optional text message to display alongside image
  wrapperColor: string
  ribbonColor: string
  link?: string // Optional link to embed
  expiresAt: string | null
  expirationType: ExpirationType
  openedAt: string | null // Track when gift was opened (for bomb type)
  createdAt: string
  opened: boolean
  thanks?: number
  hangmanWord?: string // Word/phrase for hangman puzzle
}

export interface CreateGiftRequest {
  content: string
  contentType: GiftContentType
  text?: string // Optional text message
  wrapperColor: string
  ribbonColor: string
  link?: string // Optional link to embed
  expirationType?: ExpirationType
  hangmanWord?: string // Word/phrase for hangman puzzle
}

