import Link from 'next/link'
import Logo from '@/components/Logo'

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
        <Logo />
      </div>
      <div className="glass rounded-3xl p-6 sm:p-8 text-center max-w-md w-full">
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 mb-3">Page not found</h1>
        <p className="text-neutral-700 mb-6">That page is not part of gift.</p>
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
