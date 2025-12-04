import Logo from '@/components/Logo'
import Link from 'next/link'

const changelog = [
  'Initial release - gift creation and sharing',
  'Animated gift unwrapping experience',
  'Custom text messages',
  'Unique gift URLs for sharing',
  'Added image upload via file picker or paste from clipboard',
  'Added color customization for gift wrapper and ribbon',
  'Added link embedding support for YouTube, Twitter, Instagram, and more',
  'Added expiration options: Permanent, 24 hours, and Secret Spy Mode (self-destructs after reading)',
  'Added puzzle games: Hangman, Wordle, Crossword, and Riddles',
  'Added camera support for taking photos directly',
  'Added voice message recording feature',
  'Enhanced news article embeds with image, title, and description previews',
  'Create gift button now disabled during recording with helpful message',
  'Improved subscribe button validation - disabled when email is empty',
  'Added link embed previews for articles, videos, and social media',
]

export default function ChangelogPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="glass max-w-3xl w-full rounded-3xl p-6 sm:p-8">
        <div className="mb-6 sm:mb-8">
          <Logo />
        </div>
        
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[var(--present-orange)]">Changelog</h1>
          <Link
            href="/"
            className="text-sm sm:text-base text-neutral-600 hover:text-neutral-800 transition-colors"
          >
            ← Back
          </Link>
        </div>
        
        <div className="space-y-2">
          {changelog.map((feature, index) => (
            <div key={index} className="flex items-start gap-2 text-neutral-700 text-base sm:text-lg">
              <span className="text-[var(--present-orange)] mt-1.5">•</span>
              <span>{feature}</span>
            </div>
          ))}
        </div>
        
        <div className="mt-8 pt-6 border-t border-neutral-200 text-center">
          <p className="text-sm text-neutral-500">
            Want to suggest a feature?{' '}
            <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--present-orange)] hover:underline"
            >
              Let us know
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

