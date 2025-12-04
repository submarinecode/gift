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
  const giftElementRefs = useRef<Map<number, HTMLDivElement>>(new Map())

  function getValidLeft(): number {
    // Just return a random position - no need to track since we're not removing gifts
    return getRandomLeft()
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
    let lastVisibilityChange = Date.now()
    let wasHidden = false
    
    // Handle page visibility to ensure animations continue
    const handleVisibilityChange = () => {
      if (document.hidden) {
        wasHidden = true
        lastVisibilityChange = Date.now()
      } else {
        // Page became visible again - adjust start time to account for hidden period
        if (wasHidden) {
          const hiddenDuration = Date.now() - lastVisibilityChange
          startTimeRef.current += hiddenDuration
          wasHidden = false
        }
      }
    }
    
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    // Initialize with gifts spread across the animation duration
    const initialGifts: FallingGift[] = []
    const animationDuration = getRandomDuration() // 10 seconds
    const totalGifts = 50 // Good amount of gifts for continuous flow
    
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
    }
    setGifts(initialGifts)
    giftsRef.current = initialGifts

    // Spawn new gifts continuously at a constant rate
    // Keep dropping more gifts without removing any
    const spawnInterval = setInterval(() => {
      // Only spawn if page is visible (or spawn anyway, browser will handle it)
      setGifts((prev) => {
        // Always spawn at least one gift to maintain continuous flow
        const giftsToSpawn = 1
        
        const newGifts: FallingGift[] = []
        for (let i = 0; i < giftsToSpawn; i++) {
          try {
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
            
            newGifts.push(newGift)
          } catch (e) {
            // If we can't find a valid position, skip this gift
            console.warn('Could not spawn gift:', e)
          }
        }
        
        if (newGifts.length > 0) {
          const updated = [...prev, ...newGifts]
          giftsRef.current = updated
          return updated
        }
        return prev
      })
    }, 300) // Spawn every 300ms (~3.3 times per second) for continuous flow

    return () => {
      clearInterval(spawnInterval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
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
            ref={(el) => {
              if (el) {
                giftElementRefs.current.set(gift.id, el)
              } else {
                giftElementRefs.current.delete(gift.id)
              }
            }}
            className="absolute falling-gift pointer-events-none"
            style={{
              left: `${gift.left}%`,
              top: '-100px',
              '--rotation': `${gift.rotation}deg`,
              '--duration': `${gift.animationDuration}s`,
              '--delay': `${gift.delay}s`,
              willChange: 'transform',
            } as React.CSSProperties & { '--rotation': string; '--duration': string; '--delay': string }}
          >
            <GiftBox
              wrapperColor={gift.wrapperColor}
              ribbonColor={gift.ribbonColor}
              size={GIFT_SIZE}
              pulsing={false}
              noShadow={true}
            />
          </div>
        )
      })}
    </div>
  )
}

