"use client"

import { useState, useEffect } from 'react'

interface HangmanGameProps {
  word: string
}

export default function HangmanGame({ word }: HangmanGameProps) {
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set())
  const [wrongGuesses, setWrongGuesses] = useState(0)
  const [gameOver, setGameOver] = useState<'won' | 'lost' | null>(null)
  const [currentGuess, setCurrentGuess] = useState('')

  const MAX_WRONG_GUESSES = 6
  const normalizedWord = word.toUpperCase().replace(/[^A-Z0-9\s]/g, '')
  const uniqueLetters = new Set(normalizedWord.replace(/\s/g, '').split(''))

  useEffect(() => {
    // Check win condition
    const guessedUniqueLetters = new Set(
      Array.from(guessedLetters).filter((letter) => uniqueLetters.has(letter))
    )
    if (guessedUniqueLetters.size === uniqueLetters.size && uniqueLetters.size > 0) {
      setGameOver('won')
    }

    // Check lose condition
    if (wrongGuesses >= MAX_WRONG_GUESSES) {
      setGameOver('lost')
    }
  }, [guessedLetters, wrongGuesses, uniqueLetters])

  const handleGuess = (letter: string) => {
    if (gameOver || guessedLetters.has(letter)) return

    const upperLetter = letter.toUpperCase()
    setGuessedLetters((prev) => new Set(prev).add(upperLetter))

    if (!normalizedWord.includes(upperLetter)) {
      setWrongGuesses((prev) => prev + 1)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (currentGuess.length === 1 && /[a-zA-Z0-9]/.test(currentGuess)) {
      handleGuess(currentGuess)
      setCurrentGuess('')
    }
  }

  const displayWord = normalizedWord
    .split('')
    .map((char) => {
      if (char === ' ') return ' '
      return guessedLetters.has(char) ? char : '_'
    })
    .join(' ')

  const renderHangman = () => {
    const parts = [
      wrongGuesses >= 1 && <circle key="head" cx="50" cy="30" r="8" fill="none" stroke="currentColor" strokeWidth="2" />,
      wrongGuesses >= 2 && <line key="body" x1="50" y1="38" x2="50" y2="60" stroke="currentColor" strokeWidth="2" />,
      wrongGuesses >= 3 && <line key="left-arm" x1="50" y1="45" x2="40" y2="55" stroke="currentColor" strokeWidth="2" />,
      wrongGuesses >= 4 && <line key="right-arm" x1="50" y1="45" x2="60" y2="55" stroke="currentColor" strokeWidth="2" />,
      wrongGuesses >= 5 && <line key="left-leg" x1="50" y1="60" x2="40" y2="70" stroke="currentColor" strokeWidth="2" />,
      wrongGuesses >= 6 && <line key="right-leg" x1="50" y1="60" x2="60" y2="70" stroke="currentColor" strokeWidth="2" />,
    ].filter(Boolean)

    return (
      <svg className="w-32 h-32 mx-auto text-neutral-800" viewBox="0 0 100 100">
        {/* Gallows */}
        <line x1="20" y1="80" x2="80" y2="80" stroke="currentColor" strokeWidth="3" />
        <line x1="50" y1="20" x2="50" y2="80" stroke="currentColor" strokeWidth="3" />
        <line x1="50" y1="20" x2="70" y2="20" stroke="currentColor" strokeWidth="3" />
        <line x1="70" y1="20" x2="70" y2="30" stroke="currentColor" strokeWidth="3" />
        {parts}
      </svg>
    )
  }

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

  return (
    <div className="glass rounded-xl p-6 border-2 border-neutral-300 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6 text-neutral-800">Hangman</h2>

      {/* Hangman drawing */}
      <div className="mb-6">{renderHangman()}</div>

      {/* Word display */}
      <div className="text-center mb-6">
        <div className="text-3xl sm:text-4xl font-mono font-bold text-neutral-800 mb-4 tracking-wider">
          {displayWord}
        </div>
        <p className="text-sm text-neutral-600">
          Wrong guesses: {wrongGuesses} / {MAX_WRONG_GUESSES}
        </p>
      </div>

      {/* Game over message */}
      {gameOver === 'won' && (
        <div className="text-center mb-4 p-4 bg-green-50/20 border-2 border-green-400 rounded-lg">
          <p className="text-xl font-bold text-green-700">🎉 You won!</p>
          <p className="text-sm text-green-600 mt-1">The word was: {word}</p>
        </div>
      )}

      {gameOver === 'lost' && (
        <div className="text-center mb-4 p-4 bg-red-50/20 border-2 border-red-400 rounded-lg">
          <p className="text-xl font-bold text-red-700">💀 Game Over</p>
          <p className="text-sm text-red-600 mt-1">The word was: {word}</p>
        </div>
      )}

      {/* Guess input */}
      {!gameOver && (
        <form onSubmit={handleSubmit} className="mb-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={currentGuess}
              onChange={(e) => {
                const val = e.target.value.toUpperCase()
                if (val.length <= 1 && /^[A-Z0-9]*$/.test(val)) {
                  setCurrentGuess(val)
                }
              }}
              maxLength={1}
              placeholder="Guess a letter"
              className="flex-1 glass rounded-lg p-3 text-center text-xl font-bold text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[var(--present-orange)]/50"
              autoFocus
            />
            <button
              type="submit"
              disabled={currentGuess.length === 0}
              className="px-6 py-3 rounded-lg bg-[var(--present-orange)] text-white font-semibold hover:opacity-90 transition-all disabled:opacity-50"
            >
              Guess
            </button>
          </div>
        </form>
      )}

      {/* Letter buttons */}
      {!gameOver && (
        <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
          {alphabet.map((letter) => {
            const isGuessed = guessedLetters.has(letter)
            const isWrong = isGuessed && !normalizedWord.includes(letter)
            const isCorrect = isGuessed && normalizedWord.includes(letter)

            return (
              <button
                key={letter}
                onClick={() => handleGuess(letter)}
                disabled={isGuessed || gameOver !== null}
                className={`p-2 rounded-lg font-semibold text-sm transition-all ${
                  isCorrect
                    ? 'bg-green-200 text-green-800'
                    : isWrong
                    ? 'bg-red-200 text-red-800'
                    : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {letter}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

