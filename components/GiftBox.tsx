"use client"
import { useMemo } from 'react'

interface Props {
  wrapperColor: string
  ribbonColor: string
  size?: number
  noShadow?: boolean
  decorative?: boolean
}

export default function GiftBox({ wrapperColor, ribbonColor, size = 240, noShadow = false, decorative = false }: Props) {
  const dimension = useMemo(() => ({ width: size, height: size }), [size])
  // Calculate border radius proportionally (rounded-3xl is 24px, default size is 240px, so ratio is 0.1)
  const borderRadius = useMemo(() => size * 0.1, [size])
  const ribbonBorderRadius = useMemo(() => size * 0.083, [size]) // rounded-2xl is ~20px for 240px, ratio ~0.083

  return (
    <div
      className={`relative select-none`}
      style={{ width: dimension.width, height: dimension.height }}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : 'Gift box'}
    >
      {/* Box */}
      <div
        className={`absolute inset-0 ${noShadow ? '' : 'shadow-aero'}`}
        style={{
          background: `linear-gradient(180deg, ${wrapperColor} 0%, ${shade(wrapperColor, -10)} 100%)`,
          borderRadius: `${borderRadius}px`,
        }}
      />
      {/* Ribbon vertical */}
      <div 
        className={`absolute inset-y-0 left-1/2 -translate-x-1/2 w-1/5 ${noShadow ? '' : 'shadow-aero'}`} 
        style={{ 
          background: `repeating-linear-gradient(90deg, ${ribbonColor} 0, ${ribbonColor} 8px, ${shade(ribbonColor, -10)} 8px, ${shade(ribbonColor, -10)} 16px)`,
          borderRadius: `${ribbonBorderRadius}px`,
        }} 
      />
      {/* Ribbon horizontal */}
      <div 
        className={`absolute inset-x-0 top-1/2 -translate-y-1/2 h-1/5 ${noShadow ? '' : 'shadow-aero'}`} 
        style={{ 
          background: `repeating-linear-gradient(90deg, ${ribbonColor} 0, ${ribbonColor} 8px, ${shade(ribbonColor, -10)} 8px, ${shade(ribbonColor, -10)} 16px)`,
          borderRadius: `${ribbonBorderRadius}px`,
        }} 
      />
      {/* Gloss */}
      <div 
        className="absolute inset-0" 
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.05) 30%, rgba(255,255,255,0) 60%)',
          borderRadius: `${borderRadius}px`,
        }} 
      />
    </div>
  )
}

function shade(hex: string, percent: number) {
  const clean = hex.replace('#', '')
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '#CC5500'
  const f = parseInt(clean, 16)
  const t = percent < 0 ? 0 : 255
  const p = Math.abs(percent) / 100
  const R = f >> 16
  const G = (f >> 8) & 0x00ff
  const B = f & 0x0000ff
  const to = (c: number) => Math.round((t - c) * p) + c
  return `#${(0x1000000 + (to(R) << 16) + (to(G) << 8) + to(B)).toString(16).slice(1)}`
}

