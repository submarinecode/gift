"use client"

import { useState, useRef, useEffect } from 'react'

interface AudioPlayerProps {
  src: string
  className?: string
}

export default function AudioPlayer({ src, className = '' }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [showControls, setShowControls] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateTime = () => setCurrentTime(audio.currentTime)
    const updateDuration = () => setDuration(audio.duration)
    const handleEnded = () => setIsPlaying(false)

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('loadedmetadata', updateDuration)
    audio.addEventListener('ended', handleEnded)

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('loadedmetadata', updateDuration)
      audio.removeEventListener('ended', handleEnded)
    }
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = volume
  }, [volume])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.playbackRate = playbackRate
  }, [playbackRate])

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio) return

    if (isPlaying) {
      audio.pause()
    } else {
      audio.play()
    }
    setIsPlaying(!isPlaying)
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current
    if (!audio) return
    const newTime = parseFloat(e.target.value)
    audio.currentTime = newTime
    setCurrentTime(newTime)
  }

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const speedOptions = [0.5, 1, 1.5, 2]

  return (
    <div className={`glass rounded-xl p-4 border-2 border-solid border-neutral-300 ${className}`}>
      <audio ref={audioRef} src={src} preload="metadata" />
      
      {/* Main controls */}
      <div className="flex items-center gap-3 mb-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause voice message' : 'Play voice message'}
          className="flex-shrink-0 w-12 h-12 rounded-full bg-[var(--present-orange)] text-white flex items-center justify-center hover:opacity-90 transition-all"
        >
          {isPlaying ? (
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
            </svg>
          ) : (
            <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>

        <div className="flex-1">
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={handleSeek}
            aria-label="Seek"
            className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-[var(--present-orange)]"
            style={{
              background: duration
                ? `linear-gradient(to right, var(--present-orange) 0%, var(--present-orange) ${(currentTime / duration) * 100}%, #e5e5e5 ${(currentTime / duration) * 100}%, #e5e5e5 100%)`
                : undefined,
            }}
          />
          <div className="flex justify-between text-xs text-neutral-600 mt-1">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>

      {/* Advanced controls toggle */}
      <button
        type="button"
        onClick={() => setShowControls(!showControls)}
        className="text-xs text-neutral-600 hover:text-neutral-800 underline mb-2"
      >
        {showControls ? 'Hide' : 'Show'} controls
      </button>

      {/* Advanced controls */}
      {showControls && (
        <div className="space-y-3 pt-2 border-t border-neutral-200">
          {/* Volume control */}
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              aria-label="Volume"
              className="flex-1 h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-[var(--present-orange)]"
            />
            <span className="text-xs text-neutral-600 w-12 text-right">{Math.round(volume * 100)}%</span>
          </div>

          {/* Playback speed */}
          <div className="flex items-center gap-3">
            <span className="text-xs text-neutral-600 w-20">Speed:</span>
            <div className="flex gap-2 flex-1">
              {speedOptions.map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => setPlaybackRate(speed)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    playbackRate === speed
                      ? 'bg-[var(--present-orange)] text-white'
                      : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

