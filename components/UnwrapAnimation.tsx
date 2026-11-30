"use client"
import { useEffect, useRef, useState } from 'react'

interface Props {
  wrapperColor: string
  ribbonColor: string
  onComplete?: () => void
  content: React.ReactNode
}

// Helper function to create a slightly darker shade of a color
function darkenColor(hex: string, percent: number): string {
  // Remove # if present
  const cleanHex = hex.replace('#', '')
  const num = parseInt(cleanHex, 16)
  
  // Extract RGB components
  const r = (num >> 16) & 255
  const g = (num >> 8) & 255
  const b = num & 255
  
  // Darken by reducing each component
  const newR = Math.max(0, Math.min(255, Math.round(r * (1 + percent / 100))))
  const newG = Math.max(0, Math.min(255, Math.round(g * (1 + percent / 100))))
  const newB = Math.max(0, Math.min(255, Math.round(b * (1 + percent / 100))))
  
  // Convert back to hex
  return `#${((newR << 16) | (newG << 8) | newB).toString(16).padStart(6, '0')}`
}

export default function UnwrapAnimation({ wrapperColor, ribbonColor, content, onComplete }: Props) {
  const [opened, setOpened] = useState(false)
  const [animating, setAnimating] = useState(false)
  const timeoutRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
    }
  }, [])

  const open = () => {
    if (opened || animating) return
    setAnimating(true)
    timeoutRef.current = window.setTimeout(() => {
      setOpened(true)
      setAnimating(false)
      onComplete?.()
    }, 1600)
  }

  // Create dynamic ribbon stripe gradient
  const ribbonGradient = `repeating-linear-gradient(
    90deg,
    ${ribbonColor} 0,
    ${ribbonColor} 8px,
    ${darkenColor(ribbonColor, -20)} 8px,
    ${darkenColor(ribbonColor, -20)} 16px
  )`

  return (
    <div className="relative w-full min-h-[70vh] sm:min-h-[78vh] flex items-center justify-center">
      {!opened && (
        <div className="relative z-10">
          <div className={`transition-transform ${animating ? 'scale-105' : ''}`}>
            <div className="mx-auto">
              <div className="flex items-center justify-center">
                <div className="scale-100">
                  {/* stylized box */}
                  <div className="relative">
                    <div className="absolute inset-0 blur-2xl opacity-30" style={{ background: ribbonColor }} />
                    <div className="relative">
                      <div 
                        className="shadow-aero" 
                        style={{ 
                          width: 260, 
                          height: 260, 
                          background: wrapperColor,
                          borderRadius: '26px', // 260 * 0.1
                        }} 
                      />
                      <div 
                        className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1/5" 
                        style={{ 
                          background: ribbonGradient,
                          borderRadius: '21.58px', // 260 * 0.083
                        }} 
                      />
                      <div 
                        className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1/5" 
                        style={{ 
                          background: ribbonGradient,
                          borderRadius: '21.58px', // 260 * 0.083
                        }} 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="text-center mt-6 sm:mt-8">
            <button type="button" onClick={open} className="rounded-full px-6 sm:px-8 py-3 sm:py-4 font-bold text-base sm:text-lg bg-[var(--present-yellow)] text-neutral-950 hover:opacity-90 transition-opacity shadow-aero touch-manipulation">
              Open gift
            </button>
          </div>
        </div>
      )}

      {/* peel animation overlay */}
      {!opened && animating && (
        <div className="absolute inset-0 z-20 overflow-hidden">
          <div className="absolute inset-0 origin-left animate-peel" style={{ background: wrapperColor }} />
        </div>
      )}

      {opened && (
        <div className="relative z-10 w-full flex items-center justify-center animate-fade-in">
          <div className="glass rounded-3xl max-w-2xl w-full max-h-[85vh] p-4 sm:p-8 overflow-auto">
            {content}
          </div>
        </div>
      )}
    </div>
  )
}

