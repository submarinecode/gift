import { NextRequest, NextResponse } from 'next/server'
import { kvGet, kvIncr, kvSet, StorageError } from '@/lib/kv'
import { toClientGift } from '@/lib/publicGift'
import { Gift } from '@/lib/types'

export const dynamic = 'force-dynamic'

function storageResponse(error: unknown) {
  if (error instanceof StorageError) {
    return NextResponse.json({ error: 'Gift storage is unavailable right now.' }, { status: 503 })
  }
  console.error('Gift route failed:', error)
  return NextResponse.json({ error: 'Failed to load gift' }, { status: 500 })
}

function validId(id: string) {
  return /^[a-zA-Z0-9-]{1,80}$/.test(id)
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    if (!validId(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const gift = await kvGet<Gift>(`gift:${id}`)
    if (!gift) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    if (gift.expiresAt && new Date(gift.expiresAt).getTime() < Date.now()) {
      return NextResponse.json({ error: 'Expired' }, { status: 410 })
    }
    return NextResponse.json(toClientGift(gift))
  } catch (error) {
    return storageResponse(error)
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    if (!validId(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    let body: { action?: string; passcode?: string }
    try {
      body = await req.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
    }

    const key = `gift:${id}`
    const gift = await kvGet<Gift>(key)
    if (!gift) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    if (body.action === 'unlock') {
      if (!gift.passcode) return NextResponse.json({ ok: true })
      const attempt = typeof body.passcode === 'string' ? body.passcode : ''
      if (!/^\d{4}$/.test(attempt) || !safeEqual(attempt, gift.passcode)) {
        return NextResponse.json({ ok: false, error: 'Incorrect passcode' }, { status: 401 })
      }
      return NextResponse.json({ ok: true })
    }

    if (body.action === 'thank') {
      const newThanks = await kvIncr(`gift:${id}:thanks`)
      gift.thanks = newThanks
      await kvSet(key, gift)
      return NextResponse.json({ ok: true, thanks: newThanks })
    }

    if (body.action === 'open') {
      gift.opened = true
      if (gift.expirationType === '1m' && !gift.openedAt) {
        gift.openedAt = new Date().toISOString()
      }
      await kvSet(key, gift)
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    return storageResponse(error)
  }
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let mismatch = 0
  for (let i = 0; i < a.length; i += 1) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return mismatch === 0
}
