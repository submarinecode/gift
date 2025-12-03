export type GiftContentType = 'image' | 'text' | 'audio'

export interface Gift {
  id: string
  content: string
  contentType: GiftContentType
  text?: string // Optional text message to display alongside image
  wrapperColor: string
  ribbonColor: string
  link?: string // Optional link to embed
  expiresAt: string | null
  createdAt: string
  opened: boolean
  thanks?: number
}

export interface CreateGiftRequest {
  content: string
  contentType: GiftContentType
  text?: string // Optional text message
  wrapperColor: string
  ribbonColor: string
  link?: string // Optional link to embed
  expiresInDays?: 0 | 1
}

