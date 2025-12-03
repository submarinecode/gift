"use client"

import { useState } from 'react'
import Link from 'next/link'
import UnwrapAnimation from './UnwrapAnimation'
import LinkEmbed from './LinkEmbed'
import { Gift } from '@/lib/types'

interface GiftDisplayClientProps {
  gift: Gift
}

export default function GiftDisplayClient({ gift }: GiftDisplayClientProps) {
  const [opened, setOpened] = useState(false)

  const handleOpenGift = async () => {
    if (opened) return
    try {
      await fetch(`/api/gifts/${gift.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'open' }),
      })
    } catch {}
    setOpened(true)
  }


  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6">
      <UnwrapAnimation
        wrapperColor={gift.wrapperColor}
        ribbonColor={gift.ribbonColor}
        onComplete={handleOpenGift}
        content={
          <div className="space-y-4 sm:space-y-6 text-center px-2 sm:px-0">
            {gift.contentType === 'image' && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={gift.content} alt="Gift" className="max-h-[50vh] sm:max-h-[60vh] w-auto mx-auto rounded-xl shadow-lg" />
            )}
            {gift.contentType === 'audio' && (
              <div className="flex flex-col items-center gap-3">
                <audio src={gift.content} controls className="w-full max-w-md" />
                {gift.text && (
                  <p className="text-base sm:text-lg md:text-xl leading-7 sm:leading-8 whitespace-pre-wrap text-neutral-800 px-2 sm:px-0">
                    {gift.text}
                  </p>
                )}
              </div>
            )}
            {(gift.text || gift.contentType === 'text') && gift.contentType !== 'audio' && (
              <p className="text-base sm:text-lg md:text-xl leading-7 sm:leading-8 whitespace-pre-wrap text-neutral-800 px-2 sm:px-0">
                {gift.text || gift.content}
              </p>
            )}
            {gift.link && (
              <div className="mt-4 sm:mt-6">
                <LinkEmbed url={gift.link} />
              </div>
            )}
            <div className="flex justify-center gap-3 mt-6 sm:mt-8">
              <Link
                href="/create"
                className="rounded-full px-6 sm:px-8 py-3 sm:py-4 font-bold text-base sm:text-lg bg-white text-neutral-800 hover:opacity-90 transition-all shadow-aero hover:scale-105 active:scale-95 touch-manipulation"
              >
                Send a gift back
              </Link>
            </div>
          </div>
        }
      />
    </div>
  )
}

