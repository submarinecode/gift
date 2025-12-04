"use client"

import { useEffect, useState, useRef } from 'react'
import GiftBox from './GiftBox'

interface FallingGift {
  id: number
  left: number
  rotation: number
  wrapperColor: string
  ribbonColor: string
  animationDuration: number
  delay: number
  top: number
}

interface FallingGiftsProps {
  boxRef?: React.RefObject<HTMLDivElement>
}

const GIFT_SIZE = 100

function getRandomHexColor(): string {
  // Generate a random hex color
  return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')
}

function getRandomColor() {
  return {
    wrapper: getRandomHexColor(),
    ribbon: getRandomHexColor(),
  }
}

function getRandomLeft() {
  // Random position, but avoid edges and ensure spacing
  return Math.random() * (100 - 12) + 6 // 6% to 94% of screen width (leaving space for gift size)
}

function getRandomRotation() {
  return Math.random() * 360 // 0 to 360 degrees
}

function getRandomDuration() {
  return 10 // Constant 10 seconds for consistent flow
}

export default function FallingGifts({ boxRef }: FallingGiftsProps) {
  const [gifts, setGifts] = useState<FallingGift[]>([])
  const [giftsBehindBox, setGiftsBehindBox] = useState<Set<number>>(new Set())
  const containerRef = useRef<HTMLDivElement>(null)
  const nextIdRef = useRef(0)
  const giftPositionsRef = useRef<Set<number>>(new Set())
  const animationFrameRef = useRef<number>()
  const startTimeRef = useRef<number>(Date.now())
  const giftsRef = useRef<FallingGift[]>([])

  function isPositionValid(left: number): boolean {
    // Check if position is far enough from existing gifts
    for (const pos of giftPositionsRef.current) {
      if (Math.abs(left - pos) < 15) { // Minimum 15% spacing
        return false
      }
    }
    return true
  }

  function getValidLeft(): number {
    let attempts = 0
    let left = getRandomLeft()
    while (!isPositionValid(left) && attempts < 20) {
      left = getRandomLeft()
      attempts++
    }
    giftPositionsRef.current.add(left)
    return left
  }

  const spawnNewGift = (clickX?: number) => {
    const color = getRandomColor()
    const animationDuration = getRandomDuration() // Constant 10 seconds
    // Use click position if provided, otherwise use random position
    const left = clickX !== undefined 
      ? (clickX / window.innerWidth) * 100 
      : getValidLeft()
    const newGift: FallingGift = {
      id: nextIdRef.current++,
      left,
      rotation: getRandomRotation(),
      wrapperColor: color.wrapper,
      ribbonColor: color.ribbon,
      animationDuration: animationDuration,
      delay: 0,
      top: -100,
    }
    setGifts((prev) => {
      const updated = [...prev, newGift]
      giftsRef.current = updated
      return updated
    })
    
    // Remove gift after animation completes
    setTimeout(() => {
      setGifts((prev) => {
        const updated = prev.filter(g => g.id !== newGift.id)
        giftsRef.current = updated
        return updated
      })
      giftPositionsRef.current.delete(left)
    }, animationDuration * 1000)
  }

  useEffect(() => {
    if (!boxRef?.current) return
    
    const updateGiftPositions = () => {
      if (!boxRef?.current) {
        animationFrameRef.current = requestAnimationFrame(updateGiftPositions)
        return
      }
      
      const currentTime = Date.now() - startTimeRef.current
      const behindSet = new Set<number>()
      const boxRect = boxRef.current.getBoundingClientRect()
      
      // Use ref to get current gifts without causing re-renders
      giftsRef.current.forEach((gift) => {
        const giftLeft = (gift.left / 100) * window.innerWidth
        
        // Calculate current vertical position based on animation progress
        const elapsed = currentTime - (gift.delay * 1000)
        const progress = Math.max(0, Math.min(1, elapsed / (gift.animationDuration * 1000)))
        const currentTop = -100 + (window.innerHeight + 200) * progress
        
        // Check if gift is within box bounds
        const isHorizontallyOverlapping = giftLeft + GIFT_SIZE > boxRect.left && giftLeft < boxRect.right
        const isVerticallyOverlapping = currentTop + GIFT_SIZE > boxRect.top && currentTop < boxRect.bottom
        
        if (isHorizontallyOverlapping && isVerticallyOverlapping) {
          behindSet.add(gift.id)
        }
      })
      
      setGiftsBehindBox(behindSet)
      animationFrameRef.current = requestAnimationFrame(updateGiftPositions)
    }
    
    animationFrameRef.current = requestAnimationFrame(updateGiftPositions)
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [boxRef])

  useEffect(() => {
    startTimeRef.current = Date.now()
    
    // Initialize with gifts spread across the animation duration
    const initialGifts: FallingGift[] = []
    giftPositionsRef.current.clear()
    const animationDuration = getRandomDuration() // 10 seconds
    const totalGifts = 35
    
    // Distribute initial gifts evenly across the animation duration
    for (let i = 0; i < totalGifts; i++) {
      const color = getRandomColor()
      const left = getValidLeft()
      const delay = (i / totalGifts) * animationDuration // Spread evenly across duration
      const gift: FallingGift = {
        id: nextIdRef.current++,
        left,
        rotation: getRandomRotation(),
        wrapperColor: color.wrapper,
        ribbonColor: color.ribbon,
        animationDuration: animationDuration,
        delay: delay,
        top: -100,
      }
      initialGifts.push(gift)
      
      // Remove gift after animation completes
      setTimeout(() => {
        setGifts((prev) => {
          const updated = prev.filter(g => g.id !== gift.id)
          giftsRef.current = updated
          return updated
        })
        giftPositionsRef.current.delete(left)
      }, (animationDuration + delay) * 1000)
    }
    setGifts(initialGifts)
    giftsRef.current = initialGifts

    // Spawn new gifts at constant rate to maintain flow
    // With 10 second duration and 35 gifts, we need 3.5 gifts per second
    // So spawn every ~0.286 seconds (285ms)
    const spawnInterval = setInterval(() => {
      setGifts((prev) => {
        // Always maintain at least 35 gifts on screen
        if (prev.length < 35) {
          const color = getRandomColor()
          const left = getValidLeft()
          const newGift: FallingGift = {
            id: nextIdRef.current++,
            left,
            rotation: getRandomRotation(),
            wrapperColor: color.wrapper,
            ribbonColor: color.ribbon,
            animationDuration: animationDuration,
            delay: 0,
            top: -100,
          }
          
          // Remove gift after animation completes
          setTimeout(() => {
            setGifts((p) => {
              const updated = p.filter(g => g.id !== newGift.id)
              giftsRef.current = updated
              return updated
            })
            giftPositionsRef.current.delete(left)
          }, animationDuration * 1000)
          
          const updated = [...prev, newGift]
          giftsRef.current = updated
          return updated
        }
        return prev
      })
    }, 285) // Spawn every ~0.285 seconds for constant flow (3.5 per second = 35 per 10 seconds)

    return () => clearInterval(spawnInterval)
  }, [])

  // Handle clicks to spawn new gifts
  const handleClick = (e: React.MouseEvent) => {
    // Only spawn if clicking on the background, not on existing gifts
    if (e.target === e.currentTarget) {
      spawnNewGift(e.clientX)
    }
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden z-0 cursor-pointer"
      style={{ height: '100vh' }}
      onClick={handleClick}
    >
      {gifts.map((gift) => {
        const isBehind = giftsBehindBox.has(gift.id)
        
        return (
          <div
            key={gift.id}
            className="absolute falling-gift pointer-events-none"
            style={{
              left: `${gift.left}%`,
              top: '-100px',
              '--rotation': `${gift.rotation}deg`,
              '--duration': `${gift.animationDuration}s`,
              '--delay': `${gift.delay}s`,
              willChange: 'transform',
              filter: isBehind ? 'blur(8px)' : 'none',
            } as React.CSSProperties & { '--rotation': string; '--duration': string; '--delay': string }}
          >
            <GiftBox
              wrapperColor={gift.wrapperColor}
              ribbonColor={gift.ribbonColor}
              size={GIFT_SIZE}
              pulsing={false}
            />
          </div>
        )
      })}
    </div>
  )
}

