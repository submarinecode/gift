"use client"
import GiftBox from '@/components/GiftBox'

export default function ImagePage() {
  // Social card dimensions: 1200x631px
  const cardWidth = 1200
  const cardHeight = 631
  
  return (
    <div 
      className="flex items-center justify-center bg-neutral-50 relative"
      style={{
        width: `${cardWidth}px`,
        height: `${cardHeight}px`,
        margin: '0 auto',
        border: '1px solid black',
        gap: '70px',
      }}
    >
      <GiftBox 
        wrapperColor="#CC5500" 
        ribbonColor="#FFD700" 
        size={400}
      />
      <h1 className="text-9xl font-bold text-[var(--present-orange)]">gift</h1>
    </div>
  )
}

