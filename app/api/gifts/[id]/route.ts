import { NextRequest, NextResponse } from 'next/server'
import { kvGet, kvIncr, kvSet } from '@/lib/kv'
import { Gift } from '@/lib/types'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const gift = await kvGet<Gift>(`gift:${id}`)
  if (!gift) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Expiration feature commented out
  // if (gift.expiresAt && new Date(gift.expiresAt).getTime() < Date.now()) {
  //   return NextResponse.json({ error: 'Expired' }, { status: 410 })
  // }

  return NextResponse.json(gift)
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const action = (await req.json())?.action as 'thank' | 'open'
  const key = `gift:${id}`
  const gift = await kvGet<Gift>(key)
  if (!gift) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (action === 'thank') {
    const newThanks = await kvIncr(`gift:${id}:thanks`)
    gift.thanks = newThanks
    await kvSet(key, gift)
    return NextResponse.json({ ok: true, thanks: newThanks })
  }

  if (action === 'open') {
    gift.opened = true
    // Set openedAt timestamp for bomb type expiration
    if (gift.expirationType === '1m' && !gift.openedAt) {
      gift.openedAt = new Date().toISOString()
    }
    await kvSet(key, gift)
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}

