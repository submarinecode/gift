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
            <button onClick={open} className="rounded-full px-6 sm:px-8 py-3 sm:py-4 font-bold text-base sm:text-lg bg-[var(--present-yellow)] text-black hover:opacity-90 transition-all shadow-aero hover:scale-105 active:scale-95 touch-manipulation">
              Open Gift!
            </button>
          </div>
        </div>
      )}

      {/* peel animation overlay */}
      {!opened && animating && (
        <div className="absolute inset-0 z-20 overflow-hidden">
          <div className="absolute inset-0 origin-left animate-[peel_1.6s_ease-in-out_forwards]" style={{ background: wrapperColor }} />
          <style jsx>{`
            @keyframes peel {
              0% { transform: rotate(0deg) translateX(0); opacity: 1; }
              60% { transform: rotate(-12deg) translateX(-10%); opacity: 0.9; }
              100% { transform: rotate(-25deg) translateX(-120%); opacity: 0; }
            }
          `}</style>
        </div>
      )}

      {opened && (
        <div className="relative z-10 w-full h-full flex items-center justify-center animate-[fadeIn_0.5s_ease-in]">
          <div className="glass rounded-3xl max-w-2xl w-[92%] h-[92%] p-4 sm:p-8 overflow-auto">
            {content}
          </div>
          <style jsx>{`
            @keyframes fadeIn {
              from { opacity: 0; transform: scale(0.95); }
              to { opacity: 1; transform: scale(1); }
            }
          `}</style>
        </div>
      )}
    </div>
  )
}

