'use client'

import Link from 'next/link'

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="glass rounded-3xl p-6 sm:p-8 text-center max-w-md w-full">
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 mb-3">Something went wrong</h1>
        <p className="text-neutral-700 mb-6">This page hit an unexpected error. You can try again, or head home.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={reset}
            className="rounded-full px-6 py-3 font-bold bg-[var(--present-orange)] text-white hover:opacity-90"
          >
            Try again
          </button>
          <Link href="/" className="rounded-full px-6 py-3 font-semibold bg-neutral-200 text-neutral-800 hover:bg-neutral-300">
            Back home
          </Link>
        </div>
      </div>
    </div>
  )
}
