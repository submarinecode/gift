"use client"

import { useState, useEffect, useCallback, useRef } from 'react'

interface WordleGameProps {
  word: string
  hint?: string
  openedAt?: string | null
}

export default function WordleGame({ word, hint, openedAt }: WordleGameProps) {
  const [guesses, setGuesses] = useState<string[]>([])
  const [currentGuess, setCurrentGuess] = useState('')
  const [gameOver, setGameOver] = useState<'won' | 'lost' | null>(null)
  const [letterStates, setLetterStates] = useState<Record<string, 'correct' | 'present' | 'absent'>>({})
  const [completionTime, setCompletionTime] = useState<number | null>(null)
  const [showHint, setShowHint] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const startTimeRef = useRef<number | null>(null)

  useEffect(() => {
    if (openedAt) {
      startTimeRef.current = new Date(openedAt).getTime()
    } else {
      startTimeRef.current = Date.now()
    }
    // Focus input on mount for mobile
    if (inputRef.current && !gameOver) {
      inputRef.current.focus()
    }
  }, [openedAt, gameOver])

  const MAX_GUESSES = 6
  const WORD_LENGTH = 5
  const targetWord = word.toUpperCase().replace(/[^A-Z]/g, '').slice(0, WORD_LENGTH)

  useEffect(() => {
    if (guesses.length > 0 && guesses[guesses.length - 1].toUpperCase() === targetWord) {
      setGameOver('won')
      // Calculate completion time
      if (startTimeRef.current) {
        const endTime = Date.now()
        const timeTaken = Math.floor((endTime - startTimeRef.current) / 1000) // seconds
        setCompletionTime(timeTaken)
      }
    } else if (guesses.length >= MAX_GUESSES) {
      setGameOver('lost')
    }
  }, [guesses, targetWord])

  const scoreGuess = useCallback((guess: string): Array<'correct' | 'present' | 'absent'> => {
    const result: Array<'correct' | 'present' | 'absent'> = Array(WORD_LENGTH).fill('absent')
    const remaining: Record<string, number> = {}
    for (const letter of targetWord) remaining[letter] = (remaining[letter] || 0) + 1
    for (let i = 0; i < WORD_LENGTH; i += 1) {
      if (guess[i] === targetWord[i]) {
        result[i] = 'correct'
        remaining[guess[i]] -= 1
      }
    }
    for (let i = 0; i < WORD_LENGTH; i += 1) {
      if (result[i] === 'correct') continue
      if ((remaining[guess[i]] || 0) > 0) {
        result[i] = 'present'
        remaining[guess[i]] -= 1
      }
    }
    return result
  }, [targetWord])

  const submitGuess = useCallback(() => {
    if (gameOver || guesses.length >= MAX_GUESSES || currentGuess.length !== WORD_LENGTH) return

    const guess = currentGuess.toUpperCase()
    const scored = scoreGuess(guess)
    setGuesses([...guesses, guess])

    const newStates = { ...letterStates }
    guess.split('').forEach((letter, index) => {
      const mark = scored[index]
      const previous = newStates[letter]
      if (mark === 'correct' || !previous || (mark === 'present' && previous === 'absent')) {
        newStates[letter] = mark
      }
    })

    setLetterStates(newStates)
    setCurrentGuess('')
    window.setTimeout(() => {
      if (inputRef.current && !gameOver) inputRef.current.focus()
    }, 100)
  }, [currentGuess, guesses, gameOver, letterStates, scoreGuess])

  const handleKeyPress = useCallback((key: string) => {
    if (gameOver || guesses.length >= MAX_GUESSES) return

    if (key === 'Enter' && currentGuess.length === WORD_LENGTH) {
      submitGuess()
    } else if (key === 'Backspace') {
      setCurrentGuess(currentGuess.slice(0, -1))
    } else if (/^[A-Za-z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
      setCurrentGuess(currentGuess + key.toUpperCase())
    }
  }, [currentGuess, guesses, gameOver, submitGuess])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, WORD_LENGTH)
    setCurrentGuess(value)
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target === inputRef.current) return
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
      if (e.key === 'Enter' || e.key === 'Backspace' || /^[A-Za-z]$/.test(e.key)) {
        e.preventDefault()
        handleKeyPress(e.key)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyPress])

  const getLetterColor = (_letter: string, index: number, guess: string) => {
    const mark = scoreGuess(guess)[index]
    if (mark === 'correct') return 'bg-green-600 text-white border-green-600'
    if (mark === 'present') return 'bg-yellow-500 text-neutral-950 border-yellow-500'
    return 'bg-neutral-300 text-neutral-800 border-neutral-300'
  }

  const rows = []
  for (let i = 0; i < MAX_GUESSES; i++) {
    const guess = guesses[i] || ''
    const isCurrentRow = i === guesses.length && gameOver === null
    const displayGuess = isCurrentRow ? currentGuess : guess
    
    rows.push(
      <div key={i} className="flex gap-2 justify-center">
        {Array.from({ length: WORD_LENGTH }).map((_, j) => (
          <div
            key={j}
            className={`w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center text-xl sm:text-2xl font-bold rounded border-2 ${
              guess
                ? getLetterColor(displayGuess[j] || '', j, guess)
                : 'border-neutral-300 bg-white'
            }`}
          >
            {displayGuess[j] || ''}
          </div>
        ))}
      </div>
    )
  }

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    if (mins > 0) {
      return `${mins} minute${mins !== 1 ? 's' : ''}${secs > 0 ? ` and ${secs} second${secs !== 1 ? 's' : ''}` : ''}`
    }
    return `${secs} second${secs !== 1 ? 's' : ''}`
  }

  return (
    <div className="glass rounded-xl p-6 border-2 border-neutral-300 max-w-md mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6 text-neutral-800">Wordle</h2>
      
      {hint && (
        <div className="mb-4">
          {!showHint ? (
            <button
              type="button"
              onClick={() => setShowHint(true)}
              className="w-full px-4 py-2 bg-blue-50 border-2 border-blue-300 rounded-lg text-blue-700 hover:bg-blue-100 transition-colors text-sm font-semibold"
            >
              💡 Show Hint
            </button>
          ) : (
            <div className="p-3 bg-blue-50 border-2 border-blue-300 rounded-lg">
              <p className="text-sm font-semibold text-blue-800 mb-1">Hint:</p>
              <p className="text-sm text-blue-700">{hint}</p>
            </div>
          )}
        </div>
      )}
      
      <div className="space-y-2 mb-6">{rows}</div>

      {gameOver === 'won' && (
        <div className="text-center mb-4 p-4 bg-green-50/20 border-2 border-green-400 rounded-lg">
          <p className="text-xl font-bold text-green-700">🎉 You won!</p>
          <p className="text-sm text-green-600 mt-1">The word was: {targetWord}</p>
          {completionTime !== null && (
            <p className="text-sm text-green-600 mt-1">Time taken: {formatTime(completionTime)}</p>
          )}
        </div>
      )}

      {gameOver === 'lost' && (
        <div className="text-center mb-4 p-4 bg-red-50/20 border-2 border-red-400 rounded-lg">
          <p className="text-xl font-bold text-red-700">💀 Game Over</p>
          <p className="text-sm text-red-600 mt-1">The word was: {targetWord}</p>
        </div>
      )}

      {!gameOver && (
        <div className="space-y-3">
          <div className="text-center text-sm text-neutral-600">
            <p>Guesses remaining: {MAX_GUESSES - guesses.length}</p>
          </div>
          <div className="flex flex-col gap-2">
            <input
              ref={inputRef}
              type="text"
              value={currentGuess}
              onChange={handleInputChange}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && currentGuess.length === WORD_LENGTH) {
                  e.preventDefault()
                  submitGuess()
                } else if (e.key === 'Backspace') {
                  setCurrentGuess(currentGuess.slice(0, -1))
                }
              }}
              maxLength={WORD_LENGTH}
              placeholder="Type your guess..."
              className="w-full px-4 py-3 text-center text-lg sm:text-xl font-bold uppercase tracking-wider border-2 border-neutral-300 rounded-lg focus:outline-none focus:border-[var(--present-orange)] bg-white"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck="false"
            />
            <button
              type="button"
              onClick={submitGuess}
              disabled={currentGuess.length !== WORD_LENGTH}
              className="w-full px-4 py-3 bg-[var(--present-orange)] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Submit Guess
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

