"use client"
import Link from 'next/link'
import { useState } from 'react'
import GiftBox from '@/components/GiftBox'
import FallingGifts from '@/components/FallingGifts'

export default function HomePage() {
  const [loadingTutorial, setLoadingTutorial] = useState(false)

  const handleHowToGiftClick = async () => {
    setLoadingTutorial(true)
    try {
      const res = await fetch('/api/tutorial-gift')
      const data = await res.json()
      window.location.href = data.url || '/gift/tutorial-gift'
    } catch {
      window.location.href = '/gift/tutorial-gift'
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6 relative">
      <FallingGifts />
      <div className="bg-white/85 shadow-aero border border-white max-w-xl w-full rounded-3xl p-6 sm:p-8 relative z-10 backdrop-blur-xl">
        <div className="flex items-center justify-center gap-4 mb-4">
          <GiftBox wrapperColor="#CC5500" ribbonColor="#FFD700" size={84} decorative />
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[var(--present-orange)]">gift</h1>
        </div>
        <p className="text-neutral-700 text-base sm:text-lg mb-6 sm:mb-8 text-center leading-relaxed">
          Send a digital gift to someone you care about.
        </p>
        <div className="mb-4 sm:mb-6">
          <Link href="/create" className="block w-full text-center rounded-full px-6 py-3 sm:py-4 font-bold text-base sm:text-lg bg-[var(--present-orange)] text-white hover:opacity-90 transition-opacity shadow-aero touch-manipulation">
            Wrap a gift
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6 sm:mb-8">
          <button
            type="button"
            onClick={handleHowToGiftClick}
            disabled={loadingTutorial}
            className="flex-1 rounded-2xl px-4 py-3 font-semibold text-sm sm:text-base text-neutral-900 hover:opacity-90 transition-opacity touch-manipulation min-h-[52px] flex items-center justify-center relative overflow-hidden disabled:opacity-60"
            style={{ background: 'linear-gradient(180deg, #CC5500 0%, #AA4400 100%)' }}
          >
            <span className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-4 sm:w-5" style={{ background: 'repeating-linear-gradient(90deg, #FFD700 0, #FFD700 8px, #FFC800 8px, #FFC800 16px)' }} />
            <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-4 sm:h-5" style={{ background: 'repeating-linear-gradient(90deg, #FFD700 0, #FFD700 8px, #FFC800 8px, #FFC800 16px)' }} />
            <span className="relative z-10 rounded-full bg-white px-3 py-1 text-sm font-bold text-neutral-900 shadow-sm">
              {loadingTutorial ? 'Opening…' : 'How to gift'}
            </span>
          </button>
          <Link
            href="/blog"
            className="flex-1 rounded-full px-4 py-3 font-semibold text-sm sm:text-base bg-neutral-200 text-neutral-900 hover:bg-neutral-300 transition-colors touch-manipulation min-h-[52px] flex items-center justify-center"
          >
            What is gift?
          </Link>
        </div>

        <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-neutral-600">
          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-neutral-900 transition-colors"
          >
            Follow us on X
          </a>
          <Link href="/changelog" className="hover:text-neutral-900 transition-colors">
            Changelog
          </Link>
          <p>Created by ML</p>
        </div>
      </div>
    </div>
  )
}
