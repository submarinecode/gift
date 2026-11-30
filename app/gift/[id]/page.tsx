import { Gift } from '@/lib/types'
import { kvGet, StorageError } from '@/lib/kv'
import { toClientGift } from '@/lib/publicGift'
import GiftDisplayClient from '@/components/GiftDisplayClient'
import Logo from '@/components/Logo'
import Link from 'next/link'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

async function loadGift(id: string): Promise<{ gift: Gift | null; unavailable: boolean }> {
  try {
    return { gift: await kvGet<Gift>(`gift:${id}`), unavailable: false }
  } catch (error) {
    if (error instanceof StorageError) return { gift: null, unavailable: true }
    throw error
  }
}

function StatusCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
        <Logo />
      </div>
      <div className="glass rounded-3xl p-6 sm:p-8 text-center max-w-md w-full">
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 mb-3">{title}</h1>
        <p className="text-neutral-700 mb-6">{body}</p>
        <Link
          href="/"
          className="inline-flex rounded-full px-6 py-3 font-bold bg-[var(--present-orange)] text-white hover:opacity-90"
        >
          Back home
        </Link>
      </div>
    </div>
  )
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const { gift, unavailable } = await loadGift(id)

  if (unavailable) {
    return { title: 'Gifts unavailable - gift' }
  }

  if (!gift) {
    return { title: 'Gift not found - gift' }
  }

  return {
    title: 'You received a gift! - gift',
    description: 'Someone has sent you a gift',
    openGraph: {
      title: 'You received a gift!',
      description: 'Someone has sent you a gift',
      type: 'website',
      images: [{ url: '/image.png', width: 1200, height: 631, alt: 'gift' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'You received a gift!',
      description: 'Someone has sent you a gift',
      images: ['/image.png'],
    },
  }
}

export default async function GiftPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[a-zA-Z0-9-]{1,80}$/.test(id)) {
    return <StatusCard title="Gift not found" body="This link doesn't match a gift." />
  }

  const { gift, unavailable } = await loadGift(id)

  if (unavailable) {
    return (
      <StatusCard
        title="Can't open gifts right now"
        body="Storage is temporarily unavailable. Nothing was deleted — please try this link again in a little while."
      />
    )
  }

  if (!gift) {
    return <StatusCard title="Gift not found" body="This gift doesn't exist, or it has already expired." />
  }

  if (gift.expiresAt && new Date(gift.expiresAt).getTime() < Date.now()) {
    return <StatusCard title="This gift has expired" body="The link is no longer available." />
  }

  return <GiftDisplayClient gift={toClientGift(gift)} />
}
