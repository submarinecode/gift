"use client"

import { useEffect, useRef, useState } from 'react'
import GiftBox from './GiftBox'

interface FallingGift {
  id: number
  left: number
  rotation: number
  wrapperColor: string
  ribbonColor: string
  animationDuration: number
  delay: number
}

const GIFT_SIZE = 88
const MAX_GIFTS = 40

function randomColor() {
  return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')
}

function makeGift(id: number, delay: number, leftPercent?: number): FallingGift {
  return {
    id,
    left: leftPercent ?? Math.random() * 88 + 6,
    rotation: Math.random() * 360,
    wrapperColor: randomColor(),
    ribbonColor: randomColor(),
    animationDuration: 12,
    delay,
  }
}

export default function FallingGifts() {
  const [gifts, setGifts] = useState<FallingGift[]>([])
  const [enabled, setEnabled] = useState(false)
  const nextIdRef = useRef(0)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setEnabled(!media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!enabled) {
      setGifts([])
      return
    }

    const initial: FallingGift[] = []
    for (let i = 0; i < 16; i += 1) {
      initial.push(makeGift(nextIdRef.current++, -((i / 16) * 12)))
    }
    setGifts(initial)

    const spawnInterval = window.setInterval(() => {
      setGifts((prev) => {
        const room = MAX_GIFTS - prev.length
        if (room <= 0) return prev
        return [...prev, makeGift(nextIdRef.current++, 0)]
      })
    }, 700)

    return () => window.clearInterval(spawnInterval)
  }, [enabled])

  if (!enabled) return null

  return (
    <div className="fixed inset-0 overflow-hidden z-0 pointer-events-none" aria-hidden="true">
      {gifts.map((gift) => (
        <div
          key={gift.id}
          className="absolute falling-gift"
          onAnimationEnd={() => {
            setGifts((prev) => prev.filter((item) => item.id !== gift.id))
          }}
          style={{
            left: `${gift.left}%`,
            top: '-100px',
            ['--rotation' as string]: `${gift.rotation}deg`,
            ['--duration' as string]: `${gift.animationDuration}s`,
            ['--delay' as string]: `${gift.delay}s`,
          }}
        >
          <GiftBox wrapperColor={gift.wrapperColor} ribbonColor={gift.ribbonColor} size={GIFT_SIZE} noShadow />
        </div>
      ))}
    </div>
  )
}
