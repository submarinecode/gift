import { NextRequest, NextResponse } from 'next/server'
import { kvSet, kvGet, StorageError } from '@/lib/kv'
import { CreateGiftRequest, ExpirationType, Gift, GiftContentType } from '@/lib/types'
import { isAudioDataUrl, isHexColor, isImageDataUrl, MAX_STORED_CHARS, normalizeUrl } from '@/lib/utils'

export const dynamic = 'force-dynamic'

const CONTENT_TYPES: GiftContentType[] = ['image', 'text', 'audio', 'hangman', 'wordle', 'crossword', 'riddle']
const EXPIRATIONS: ExpirationType[] = ['permanent', '24h', '1m']

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

export async function POST(req: NextRequest) {
  try {
    let body: CreateGiftRequest
    try {
      body = (await req.json()) as CreateGiftRequest
    } catch {
      return fail('Invalid JSON payload')
    }

    if (!body || typeof body !== 'object') return fail('Request body is required')
    if (typeof body.content !== 'string' || body.content.length === 0) {
      return fail('Content is required and must be a string')
    }
    if (body.content.length > MAX_STORED_CHARS) {
      return fail('That gift is too large. Try a smaller image or a shorter recording.')
    }
    if (!CONTENT_TYPES.includes(body.contentType)) {
      return fail('Content type is not supported')
    }

    if (body.contentType === 'text' && body.content.trim() === '') return fail('Text content cannot be empty')
    if (body.contentType === 'text' && body.content.length > 20_000) return fail('Message is too long')
    if (body.contentType === 'image' && !isImageDataUrl(body.content)) {
      return fail('Image must be a PNG, JPEG, GIF, or WebP')
    }
    if (body.contentType === 'audio' && !isAudioDataUrl(body.content)) {
      return fail('Audio must be a recorded or uploaded audio file')
    }
    if (body.contentType === 'hangman' && !body.hangmanWord?.trim()) {
      return fail('Hangman word or phrase is required')
    }
    if (body.contentType === 'wordle' && !/^[a-zA-Z]{5}$/.test(body.wordleWord?.trim() || '')) {
      return fail('Wordle word must be exactly 5 letters')
    }
    if (body.contentType === 'crossword' && (!body.crosswordData?.words || body.crosswordData.words.length === 0)) {
      return fail('Crossword data with at least one word is required')
    }
    if (body.contentType === 'riddle' && (!body.riddleQuestion?.trim() || !body.riddleAnswer?.trim())) {
      return fail('Riddle question and answer are required')
    }

    if (body.wrapperColor && !isHexColor(body.wrapperColor)) return fail('Wrapping color must be a hex color')
    if (body.ribbonColor && !isHexColor(body.ribbonColor)) return fail('Ribbon color must be a hex color')

    let link: string | undefined
    if (body.link?.trim()) {
      const normalized = normalizeUrl(body.link)
      if (!normalized) return fail('Please enter a valid public website URL')
      link = normalized
    }

    if (body.text && body.text.length > 20_000) return fail('Message is too long')
    if (body.imageContent && !isImageDataUrl(body.imageContent)) return fail('Image must be a PNG, JPEG, GIF, or WebP')
    if (body.audioContent && !isAudioDataUrl(body.audioContent)) return fail('Audio must be a recorded or uploaded audio file')

    const expirationType = body.expirationType && EXPIRATIONS.includes(body.expirationType) ? body.expirationType : 'permanent'
    const passcode = typeof body.passcode === 'string' && /^\d{4}$/.test(body.passcode) ? body.passcode : undefined
    const riddleMaxGuesses =
      typeof body.riddleMaxGuesses === 'number' && body.riddleMaxGuesses >= 1 && body.riddleMaxGuesses <= 10
        ? Math.floor(body.riddleMaxGuesses)
        : undefined

    const id = crypto.randomUUID()
    const now = new Date()
    const expiresAt = expirationType === '24h' ? new Date(now.getTime() + 24 * 60 * 60 * 1000) : null

    const gift: Gift = {
      id,
      content: body.contentType === 'text' ? body.content.trim() : body.content,
      contentType: body.contentType,
      text: body.text?.trim() || undefined,
      audioContent: body.audioContent,
      imageContent: body.imageContent,
      wrapperColor: body.wrapperColor || '#CC5500',
      ribbonColor: body.ribbonColor || '#FFD700',
      link,
      createdAt: now.toISOString(),
      expiresAt: expiresAt ? expiresAt.toISOString() : null,
      expirationType,
      openedAt: null,
      opened: false,
      thanks: 0,
      hangmanWord: body.hangmanWord?.trim() || undefined,
      wordleWord: body.wordleWord?.trim().toUpperCase() || undefined,
      wordleHint: body.wordleHint?.trim() || undefined,
      crosswordData: body.crosswordData,
      riddleQuestion: body.riddleQuestion?.trim() || undefined,
      riddleAnswer: body.riddleAnswer?.trim() || undefined,
      riddleMaxGuesses,
      passcode,
    }

    const ttl = expiresAt ? Math.floor((expiresAt.getTime() - now.getTime()) / 1000) : undefined
    await kvSet(`gift:${id}`, gift, ttl)

    const storedGift = await kvGet<Gift>(`gift:${id}`)
    if (!storedGift) {
      await kvSet(`gift:${id}`, gift, ttl)
      const retried = await kvGet<Gift>(`gift:${id}`)
      if (!retried) return fail('Failed to store gift', 500)
    }

    const origin = req.nextUrl.origin || 'http://localhost:3000'
    return NextResponse.json({ id, url: `${origin}/gift/${id}` })
  } catch (error) {
    console.error('Error creating gift:', error)
    if (error instanceof StorageError) {
      return fail('Gift storage is unavailable right now. Please try again later.', 503)
    }
    return fail('Failed to create gift', 500)
  }
}
