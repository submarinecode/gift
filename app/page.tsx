"use client"
import Link from 'next/link'
import { useState } from 'react'
import GiftBox from '@/components/GiftBox'
import FallingGifts from '@/components/FallingGifts'

export default function HomePage() {
  const [email, setEmail] = useState('')
  const [emailSubmitted, setEmailSubmitted] = useState(false)

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email.trim()) {
      // Frontend only - just show confirmation
      setEmailSubmitted(true)
      setEmail('')
      setTimeout(() => setEmailSubmitted(false), 3000)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6 relative">
      <FallingGifts />
      <div className="bg-white/10 shadow-aero border border-white/15 max-w-xl w-full rounded-3xl p-6 sm:p-8 relative z-10">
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
          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="santa@northpole.com"
              className="flex-1 bg-white/10 shadow-aero border border-white/15 rounded-full px-4 py-2.5 sm:py-3 text-sm sm:text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[var(--present-orange)]/50"
            />
            <button
              type="submit"
              disabled={!email.trim()}
              className="rounded-full px-4 sm:px-6 py-2.5 sm:py-3 font-semibold text-sm sm:text-base bg-neutral-200 text-neutral-800 hover:bg-neutral-300 transition-all touch-manipulation min-h-[44px] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-neutral-200"
            >
              {emailSubmitted ? 'Subscribed!' : 'Subscribe'}
            </button>
            <Link
              href="/blog"
              className="flex-1 rounded-full px-4 sm:px-6 py-2.5 sm:py-3 font-semibold text-sm sm:text-base bg-neutral-200 text-neutral-800 hover:bg-neutral-300 transition-all touch-manipulation min-h-[44px] flex items-center justify-center"
            >
              What is gift?
            </Link>
          </form>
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

