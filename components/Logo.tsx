import Link from 'next/link'
import GiftBox from './GiftBox'

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
      <GiftBox wrapperColor="#CC5500" ribbonColor="#FFD700" size={60} pulsing={false} />
      <span className="text-2xl sm:text-3xl font-bold text-[var(--present-orange)]">gift</span>
    </Link>
  )
}

