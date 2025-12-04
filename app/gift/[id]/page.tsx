import { Gift } from '@/lib/types'
import { kvGet } from '@/lib/kv'
import GiftDisplayClient from '@/components/GiftDisplayClient'
import Logo from '@/components/Logo'
import type { Metadata } from 'next'

async function getGift(id: string): Promise<Gift | null> {
  return await kvGet<Gift>(`gift:${id}`)
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const gift = await getGift(id)

  if (!gift) {
    return {
      title: 'Gift not found - gift',
    }
  }

  const description = gift.contentType === 'text' 
    ? (gift.text || gift.content).slice(0, 200)
    : gift.text || 'A special gift for you'

  const imageUrl = gift.contentType === 'image' ? gift.content : '/icon.svg'

  return {
    title: 'You received a gift! - gift',
    description,
    openGraph: {
      title: 'You received a gift!',
      description,
      type: 'website',
      images: [
        {
          url: imageUrl,
          width: gift.contentType === 'image' ? 1200 : 100,
          height: gift.contentType === 'image' ? 630 : 100,
          alt: 'Gift',
        },
      ],
    },
    twitter: {
      card: gift.contentType === 'image' ? 'summary_large_image' : 'summary',
      title: 'You received a gift!',
      description,
      images: [imageUrl],
    },
  }
}

export default async function GiftPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const gift = await getGift(id)

  if (!gift) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4 sm:p-6 relative">
        <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
          <Logo />
        </div>
        <div className="glass rounded-2xl p-4 sm:p-6 text-neutral-800 text-center">Gift not found.</div>
      </div>
    )
  }

  // Check 24h expiration
  if (gift.expiresAt && new Date(gift.expiresAt).getTime() < Date.now()) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 relative">
        <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
          <Logo />
        </div>
        <div className="glass rounded-2xl p-6 text-neutral-800 text-center">This gift has expired.</div>
      </div>
    )
  }

  return <GiftDisplayClient gift={gift} />
}

