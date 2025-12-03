"use client"

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import UnwrapAnimation from './UnwrapAnimation'
import LinkEmbed from './LinkEmbed'
import AudioPlayer from './AudioPlayer'
import HangmanGame from './HangmanGame'
import CircularTimer from './CircularTimer'
import { Gift } from '@/lib/types'

interface GiftDisplayClientProps {
  gift: Gift
}

export default function GiftDisplayClient({ gift }: GiftDisplayClientProps) {
  const [opened, setOpened] = useState(gift.opened || false)
  const [localOpenedAt, setLocalOpenedAt] = useState<string | null>(gift.openedAt || null)
  const [bombTimeLeft, setBombTimeLeft] = useState<number | null>(null)
  const [hasExploded, setHasExploded] = useState(false)
  const [hoursTimeLeft, setHoursTimeLeft] = useState<number | null>(null)
  const bombTimerRef = useRef<NodeJS.Timeout | null>(null)
  const hoursTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Check if gift expired (24h)
  const isExpired = gift.expiresAt && new Date(gift.expiresAt).getTime() < Date.now()

  // Handle 24h countdown timer
  useEffect(() => {
    if (gift.expirationType === '24h' && gift.expiresAt && !isExpired) {
      const updateHoursTimer = () => {
        const now = Date.now()
        const expiresAt = new Date(gift.expiresAt!).getTime()
        const remaining = Math.max(0, Math.floor((expiresAt - now) / 1000))
        setHoursTimeLeft(remaining)
        
        if (remaining <= 0) {
          if (hoursTimerRef.current) {
            clearInterval(hoursTimerRef.current)
            hoursTimerRef.current = null
          }
        }
      }
      
      updateHoursTimer()
      hoursTimerRef.current = setInterval(updateHoursTimer, 1000)
      
      return () => {
        if (hoursTimerRef.current) {
          clearInterval(hoursTimerRef.current)
        }
      }
    }
  }, [gift.expirationType, gift.expiresAt, isExpired])

  // Handle bomb countdown - check on mount and when opened
  useEffect(() => {
    if (gift.expirationType === '1m' && opened) {
      const openedTime = localOpenedAt ? new Date(localOpenedAt).getTime() : Date.now()
      const now = Date.now()
      const elapsed = Math.floor((now - openedTime) / 1000)
      const timeLeft = 60 - elapsed

      if (timeLeft <= 0) {
        setHasExploded(true)
        setBombTimeLeft(0)
      } else {
        setBombTimeLeft(timeLeft)
        // Clear any existing timer
        if (bombTimerRef.current) {
          clearInterval(bombTimerRef.current)
        }
        bombTimerRef.current = setInterval(() => {
          const currentElapsed = Math.floor((Date.now() - openedTime) / 1000)
          const currentTimeLeft = 60 - currentElapsed
          
          if (currentTimeLeft <= 0) {
            setHasExploded(true)
            setBombTimeLeft(0)
            if (bombTimerRef.current) {
              clearInterval(bombTimerRef.current)
              bombTimerRef.current = null
            }
          } else {
            setBombTimeLeft(currentTimeLeft)
          }
        }, 1000)
      }
    }

    return () => {
      if (bombTimerRef.current) {
        clearInterval(bombTimerRef.current)
      }
    }
  }, [gift.expirationType, localOpenedAt, opened])

  const handleOpenGift = async () => {
    if (opened) return
    const openedAtTime = new Date().toISOString()
    setLocalOpenedAt(openedAtTime)
    setOpened(true)
    try {
      await fetch(`/api/gifts/${gift.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'open' }),
      })
    } catch {}
  }


  // Show expired message for 24h expiration
  if (isExpired) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4 sm:p-6">
        <div className="glass rounded-2xl p-6 sm:p-8 text-center max-w-md">
          <p className="text-xl sm:text-2xl font-bold text-neutral-800 mb-4">This gift has expired</p>
          <p className="text-base text-neutral-600 mb-6">The link is no longer available.</p>
          <Link
            href="/create"
            className="rounded-full px-6 sm:px-8 py-3 sm:py-4 font-bold text-base sm:text-lg bg-[var(--present-orange)] text-white hover:opacity-90 transition-all shadow-aero hover:scale-105 active:scale-95 inline-block"
          >
            Create your own gift
          </Link>
        </div>
      </div>
    )
  }

  // Show BOOM! message if bomb exploded
  if (hasExploded) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4 sm:p-6">
        <div className="glass rounded-2xl p-6 sm:p-8 text-center max-w-md">
          <div className="text-6xl sm:text-8xl mb-4 animate-bounce">💥</div>
          <p className="text-3xl sm:text-4xl font-bold text-red-600 mb-4">BOOM!</p>
          <p className="text-base sm:text-lg text-neutral-600 mb-6">This gift has self-destructed.</p>
          <Link
            href="/create"
            className="rounded-full px-6 sm:px-8 py-3 sm:py-4 font-bold text-base sm:text-lg bg-[var(--present-orange)] text-white hover:opacity-90 transition-all shadow-aero hover:scale-105 active:scale-95 inline-block"
          >
            Create your own gift
          </Link>
        </div>
      </div>
    )
  }

  // Calculate timer props
  const showBombTimer = gift.expirationType === '1m' && opened && bombTimeLeft !== null && bombTimeLeft > 0 && !hasExploded
  const showHoursTimer = gift.expirationType === '24h' && hoursTimeLeft !== null && hoursTimeLeft > 0 && !isExpired

  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6">
      {/* Circular timer in top right */}
      {showBombTimer && (
        <CircularTimer 
          totalSeconds={60} 
          remainingSeconds={bombTimeLeft} 
          size={70}
          strokeWidth={5}
        />
      )}
      {showHoursTimer && (
        <CircularTimer 
          totalSeconds={24 * 60 * 60} 
          remainingSeconds={hoursTimeLeft} 
          size={70}
          strokeWidth={5}
        />
      )}
      <UnwrapAnimation
        wrapperColor={gift.wrapperColor}
        ribbonColor={gift.ribbonColor}
        onComplete={handleOpenGift}
        content={
          <div className="space-y-4 sm:space-y-6 text-center px-2 sm:px-0">
            {/* Bomb countdown timer */}
            {gift.expirationType === '1m' && opened && bombTimeLeft !== null && bombTimeLeft > 0 && (
              <div className="glass rounded-xl p-4 border-2 border-red-400 bg-red-50/20 mb-4">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span className="text-lg font-bold text-red-600">
                    {Math.floor(bombTimeLeft / 60)}:{(bombTimeLeft % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                <p className="text-sm text-red-600">This gift will self-destruct in {bombTimeLeft} seconds!</p>
              </div>
            )}
            {gift.contentType === 'image' && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={gift.content} alt="Gift" className="max-h-[50vh] sm:max-h-[60vh] w-auto mx-auto rounded-xl shadow-lg" />
            )}
            {gift.contentType === 'audio' && (
              <div className="flex flex-col items-center gap-3">
                <AudioPlayer src={gift.content} className="w-full max-w-md" />
                {gift.text && (
                  <p className="text-base sm:text-lg md:text-xl leading-7 sm:leading-8 whitespace-pre-wrap text-neutral-800 px-2 sm:px-0">
                    {gift.text}
                  </p>
                )}
              </div>
            )}
            {gift.contentType === 'hangman' && gift.hangmanWord && (
              <div className="flex flex-col items-center gap-3">
                <HangmanGame word={gift.hangmanWord} />
                {gift.text && (
                  <p className="text-base sm:text-lg md:text-xl leading-7 sm:leading-8 whitespace-pre-wrap text-neutral-800 px-2 sm:px-0">
                    {gift.text}
                  </p>
                )}
              </div>
            )}
            {(gift.text || gift.contentType === 'text') && gift.contentType !== 'audio' && gift.contentType !== 'hangman' && (
              <p className="text-base sm:text-lg md:text-xl leading-7 sm:leading-8 whitespace-pre-wrap text-neutral-800 px-2 sm:px-0">
                {gift.text || gift.content}
              </p>
            )}
            {gift.link && (
              <div className="mt-4 sm:mt-6">
                <LinkEmbed url={gift.link} />
              </div>
            )}
            <div className="flex justify-center gap-3 mt-6 sm:mt-8">
              <Link
                href="/create"
                className="rounded-full px-6 sm:px-8 py-3 sm:py-4 font-bold text-base sm:text-lg bg-white text-neutral-800 hover:opacity-90 transition-all shadow-aero hover:scale-105 active:scale-95 touch-manipulation"
              >
                Send a gift back
              </Link>
            </div>
          </div>
        }
      />
    </div>
  )
}

