"use client"
import Link from 'next/link'
import { useState } from 'react'
import GiftBox from '@/components/GiftBox'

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
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="glass max-w-xl w-full rounded-3xl p-6 sm:p-8 text-center">
        <div className="flex justify-center mb-4">
          <GiftBox wrapperColor="#DC143C" ribbonColor="#FFD700" size={120} />
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold mb-3 text-[var(--present-orange)]">present</h1>
        <p className="text-neutral-700 mb-6 sm:mb-8 text-base sm:text-lg">Send a daily gift of an image or text wrapped with love.</p>
        <div className="flex flex-col items-center gap-4 mb-6 sm:mb-8">
          <Link href="/create" className="rounded-full px-6 sm:px-8 py-3 sm:py-4 font-bold text-base sm:text-lg bg-[var(--present-orange)] text-white hover:opacity-90 transition-all shadow-aero hover:scale-105 touch-manipulation">Create a gift</Link>
        </div>
        
        <div className="space-y-4 mb-6 sm:mb-8">
          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 glass rounded-full px-4 py-2.5 sm:py-3 text-sm sm:text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[var(--present-orange)]/50"
            />
            <button
              type="submit"
              className="rounded-full px-4 sm:px-6 py-2.5 sm:py-3 font-semibold text-sm sm:text-base bg-neutral-200 text-neutral-800 hover:bg-neutral-300 transition-all touch-manipulation min-h-[44px]"
            >
              {emailSubmitted ? 'Subscribed!' : 'Newsletter'}
            </button>
          </form>
          
          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-full px-4 sm:px-6 py-2.5 sm:py-3 font-semibold text-sm sm:text-base bg-black text-white hover:opacity-90 transition-all touch-manipulation min-h-[44px]"
          >
            Follow us on X
          </a>
        </div>
        
        <p className="text-xs sm:text-sm text-neutral-500">Created by ML</p>
      </div>
    </div>
  )
}

