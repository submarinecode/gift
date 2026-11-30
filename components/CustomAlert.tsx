"use client"

import { useEffect, useRef, useState } from 'react'

export type AlertType = 'error' | 'warning' | 'info'

interface CustomAlertProps {
  message: string
  type?: AlertType
  onClose: () => void
  duration?: number
}

export default function CustomAlert({ message, type = 'info', onClose, duration = 4000 }: CustomAlertProps) {
  const [isVisible, setIsVisible] = useState(false)

  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    setIsVisible(true)
    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(() => onCloseRef.current(), 300)
    }, duration)

    return () => clearTimeout(timer)
  }, [duration, message])

  const handleClose = () => {
    setIsVisible(false)
    setTimeout(onClose, 300)
  }

  const getTypeStyles = () => {
    switch (type) {
      case 'error':
        return 'border-red-400 bg-red-50/20'
      case 'warning':
        return 'border-yellow-400 bg-yellow-50/20'
      case 'info':
        return 'border-blue-400 bg-blue-50/20'
      default:
        return 'border-neutral-300 bg-white/10'
    }
  }

  const getIcon = () => {
    switch (type) {
      case 'error':
        return (
          <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )
      case 'warning':
        return (
          <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        )
      case 'info':
        return (
          <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )
    }
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      onClick={handleClose}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="alert-message"
        className={`glass rounded-2xl p-6 max-w-md w-full border-2 ${getTypeStyles()} transform transition-all duration-300 ${
          isVisible ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">{getIcon()}</div>
          <div className="flex-1">
            <p id="alert-message" className="text-base sm:text-lg text-neutral-800 font-medium">{message}</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Dismiss"
            className="flex-shrink-0 text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 rounded-lg bg-[var(--present-orange)] text-white font-semibold hover:opacity-90 transition-all"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  )
}

