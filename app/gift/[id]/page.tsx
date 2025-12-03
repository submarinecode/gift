import { Gift } from '@/lib/types'
import { kvGet } from '@/lib/kv'
import GiftDisplayClient from '@/components/GiftDisplayClient'

export default async function GiftPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const gift = await kvGet<Gift>(`gift:${id}`)

  if (!gift) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4 sm:p-6">
        <div className="glass rounded-2xl p-4 sm:p-6 text-neutral-800 text-center">Gift not found.</div>
      </div>
    )
  }

  // Expiration feature commented out
  // if (gift.expiresAt && new Date(gift.expiresAt).getTime() < Date.now()) {
  //   return (
  //     <div className="flex min-h-screen items-center justify-center p-6">
  //       <div className="glass rounded-2xl p-6 text-neutral-800 text-center">This gift has expired.</div>
  //     </div>
  //   )
  // }

  return <GiftDisplayClient gift={gift} />
}

