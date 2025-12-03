import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="glass max-w-xl w-full rounded-3xl p-6 sm:p-8 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold mb-3 text-[var(--present-orange)]">present</h1>
        <p className="text-neutral-700 mb-6 sm:mb-8 text-base sm:text-lg">Send a daily gift of an image or text wrapped with love.</p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/create" className="rounded-full px-6 sm:px-8 py-3 sm:py-4 font-bold text-base sm:text-lg bg-[var(--present-orange)] text-white hover:opacity-90 transition-all shadow-aero hover:scale-105">Create a gift</Link>
        </div>
      </div>
    </div>
  )
}

