export type GiftContentType = 'image' | 'text' | 'audio' | 'hangman' | 'wordle' | 'crossword' | 'riddle'
export type ExpirationType = 'permanent' | '24h' | '1m'

export interface Gift {
  id: string
  content: string
  contentType: GiftContentType
  text?: string // Optional text message to display alongside image
  audioContent?: string // Optional audio content (when image is primary)
  imageContent?: string // Optional image content (when puzzle or other content is primary)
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
  wordleWord?: string // 5-letter word for wordle puzzle
  wordleHint?: string // Optional hint for wordle puzzle
  crosswordData?: {
    words: Array<{ word: string; clue: string; row: number; col: number; direction: 'across' | 'down' }>
    grid: string[][] // 2D grid representation
  }
  riddleQuestion?: string // Question/riddle text
  riddleAnswer?: string // Correct answer
  riddleMaxGuesses?: number // Maximum number of guesses allowed
  passcode?: string // 4-digit PIN to lock the gift
}

export interface CreateGiftRequest {
  content: string
  contentType: GiftContentType
  text?: string // Optional text message
  audioContent?: string // Optional audio content (when image is primary)
  imageContent?: string // Optional image content (when puzzle or other content is primary)
  wrapperColor: string
  ribbonColor: string
  link?: string // Optional link to embed
  expirationType?: ExpirationType
  hangmanWord?: string // Word/phrase for hangman puzzle
  wordleWord?: string // 5-letter word for wordle puzzle
  wordleHint?: string // Optional hint for wordle puzzle
  crosswordData?: {
    words: Array<{ word: string; clue: string; row: number; col: number; direction: 'across' | 'down' }>
    grid: string[][] // 2D grid representation
  }
  riddleQuestion?: string // Question/riddle text
  riddleAnswer?: string // Correct answer
  riddleMaxGuesses?: number // Maximum number of guesses allowed
  passcode?: string // 4-digit PIN to lock the gift
}

