import { NextRequest, NextResponse } from 'next/server'
import { kvSet, kvGet } from '@/lib/kv'
import { CreateGiftRequest, Gift } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    let body: CreateGiftRequest
    try {
      body = (await req.json()) as CreateGiftRequest
    } catch (error) {
      console.error('JSON parse error:', error)
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
    }

    // Validate required fields
    if (!body) {
      return NextResponse.json({ error: 'Request body is required' }, { status: 400 })
    }

    if (!body.content || typeof body.content !== 'string') {
      return NextResponse.json({ error: 'Content is required and must be a string' }, { status: 400 })
    }

    // For text content, ensure it's not just whitespace
    if (body.contentType === 'text' && body.content.trim() === '') {
      return NextResponse.json({ error: 'Text content cannot be empty' }, { status: 400 })
    }

    // For image content, ensure it's not empty
    if (body.contentType === 'image' && body.content.length === 0) {
      return NextResponse.json({ error: 'Image content cannot be empty' }, { status: 400 })
    }

    if (!body.contentType || !['image', 'text', 'audio', 'hangman', 'wordle', 'crossword', 'riddle'].includes(body.contentType)) {
      return NextResponse.json({ error: 'ContentType must be one of: "image", "text", "audio", "hangman", "wordle", "crossword", "riddle"' }, { status: 400 })
    }
    
    // For hangman content, ensure hangmanWord is provided
    if (body.contentType === 'hangman' && (!body.hangmanWord || body.hangmanWord.trim() === '')) {
      return NextResponse.json({ error: 'Hangman word/phrase is required for hangman content type' }, { status: 400 })
    }

    // For wordle content, ensure wordleWord is provided
    if (body.contentType === 'wordle' && (!body.wordleWord || body.wordleWord.trim().length !== 5)) {
      return NextResponse.json({ error: 'Wordle word must be exactly 5 letters' }, { status: 400 })
    }

    // For crossword content, ensure crosswordData is provided
    if (body.contentType === 'crossword' && (!body.crosswordData || !body.crosswordData.words || body.crosswordData.words.length === 0)) {
      return NextResponse.json({ error: 'Crossword data with at least one word is required' }, { status: 400 })
    }

    // For riddle content, ensure question and answer are provided
    if (body.contentType === 'riddle' && (!body.riddleQuestion || !body.riddleAnswer)) {
      return NextResponse.json({ error: 'Riddle question and answer are required' }, { status: 400 })
    }

    // For audio content, ensure it's not empty
    if (body.contentType === 'audio' && body.content.length === 0) {
      return NextResponse.json({ error: 'Audio content cannot be empty' }, { status: 400 })
    }

    const id = crypto.randomUUID()
    const now = new Date()
    const expirationType = body.expirationType || 'permanent'
    
    // Calculate expiresAt based on expirationType
    let expiresAt: Date | null = null
    if (expirationType === '24h') {
      expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    }
    // For '1m' (bomb), expiresAt is null - expiration happens after opening

    const gift: Gift = {
      id,
      content: body.content,
      contentType: body.contentType,
      text: body.text,
      audioContent: body.audioContent,
      imageContent: body.imageContent,
      wrapperColor: body.wrapperColor || '#DC143C',
      ribbonColor: body.ribbonColor || '#FFD700',
      link: body.link,
      createdAt: now.toISOString(),
      expiresAt: expiresAt ? expiresAt.toISOString() : null,
      expirationType,
      openedAt: null,
      opened: false,
      thanks: 0,
      hangmanWord: body.hangmanWord,
      wordleWord: body.wordleWord,
      wordleHint: body.wordleHint,
      crosswordData: body.crosswordData,
      riddleQuestion: body.riddleQuestion,
      riddleAnswer: body.riddleAnswer,
      riddleMaxGuesses: body.riddleMaxGuesses,
      passcode: body.passcode,
    }

    // Set TTL for 24h expiration (KV will auto-delete after TTL)
    const ttl = expiresAt ? Math.floor((expiresAt.getTime() - now.getTime()) / 1000) : undefined
    
    // Store the gift
    await kvSet(`gift:${id}`, gift, ttl)

    // Verify the gift was stored (helps catch race conditions, especially on first request)
    let storedGift = await kvGet<Gift>(`gift:${id}`)
    if (!storedGift) {
      // Retry once if storage failed
      await kvSet(`gift:${id}`, gift, ttl)
      // Small delay to ensure KV has processed
      await new Promise(resolve => setTimeout(resolve, 100))
      storedGift = await kvGet<Gift>(`gift:${id}`)
      if (!storedGift) {
        console.error('Failed to store gift after retry:', id)
        return NextResponse.json({ error: 'Failed to store gift' }, { status: 500 })
      }
    }

    // Get the origin for the URL
    const origin = req.headers.get('origin') || req.nextUrl.origin || 'http://localhost:3000'
    const url = `${origin}/gift/${id}`
    
    return NextResponse.json({ id, url })
  } catch (error) {
    console.error('Error creating gift:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ error: `Failed to create gift: ${errorMessage}` }, { status: 500 })
  }
}

