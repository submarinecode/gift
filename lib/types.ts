export type GiftContentType = 'image' | 'text'

export interface Gift {
  id: string
  content: string
  contentType: GiftContentType
  text?: string // Optional text message to display alongside image
  wrapperColor: string
  ribbonColor: string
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
  expiresInDays?: 0 | 1
}

