"use client"
import Link from 'next/link'
import { useRef } from 'react'
import GiftBox from '@/components/GiftBox'
import FallingGifts from '@/components/FallingGifts'

export default function HomePage() {
  const boxRef = useRef<HTMLDivElement>(null)
  
  const handleHowToGiftClick = async (e: React.MouseEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/tutorial-gift')
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        window.location.href = '/gift/tutorial-gift'
      }
    } catch (error) {
      // Fallback to direct link
      window.location.href = '/gift/tutorial-gift'
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6 relative">
      <FallingGifts boxRef={boxRef} />
      <div ref={boxRef} className="bg-white/10 shadow-aero border border-white/15 max-w-xl w-full rounded-3xl p-6 sm:p-8 relative z-10 backdrop-blur-xl">
        <div className="flex items-center justify-center gap-4 mb-4">
          <GiftBox wrapperColor="#CC5500" ribbonColor="#FFD700" size={100} />
          <h1 className="text-4xl sm:text-5xl font-bold text-[var(--present-orange)]">gift</h1>
        </div>
        <p className="text-neutral-700 text-base sm:text-lg mb-6 sm:mb-8 text-center">
          send a digital gift to someone you care about.
        </p>
        <div className="mb-6 sm:mb-8">
          <Link href="/create" className="block w-full text-center rounded-full px-10 sm:px-12 py-3 sm:py-4 font-bold text-base sm:text-lg bg-[var(--present-orange)] text-white hover:opacity-90 transition-all shadow-aero hover:scale-105 touch-manipulation">wrap a gift</Link>
        </div>
        
        <div className="space-y-4 mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={handleHowToGiftClick}
              className="flex-1 rounded-lg px-4 sm:px-6 py-2.5 sm:py-3 font-semibold text-sm sm:text-base text-neutral-800 hover:opacity-90 transition-all touch-manipulation min-h-[44px] flex items-center justify-center relative overflow-hidden"
              style={{
                background: 'linear-gradient(180deg, #CC5500 0%, #AA4400 100%)',
                borderRadius: '12px',
              }}
            >
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1/12" style={{ 
                background: 'repeating-linear-gradient(90deg, #FFD700 0, #FFD700 8px, #FFC800 8px, #FFC800 16px)',
                borderRadius: '10px',
              }} />
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1/5" style={{ 
                background: 'repeating-linear-gradient(90deg, #FFD700 0, #FFD700 8px, #FFC800 8px, #FFC800 16px)',
                borderRadius: '10px',
              }} />
              <span className="relative z-10 text-black font-bold">how to gift</span>
            </button>
            <Link
              href="/blog"
              className="flex-1 rounded-full px-4 sm:px-6 py-2.5 sm:py-3 font-semibold text-sm sm:text-base bg-neutral-200 text-neutral-800 hover:bg-neutral-300 transition-all touch-manipulation min-h-[44px] flex items-center justify-center"
            >
              What is gift?
            </Link>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-4 text-xs sm:text-sm">
          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-neutral-700 hover:text-neutral-900 transition-colors"
          >
            Follow us on 
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
          </a>
          <p className="text-neutral-500">Created by ML</p>
        </div>
      </div>
    </div>
  )
}

