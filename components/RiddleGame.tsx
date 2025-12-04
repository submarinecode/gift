"use client"

import { useState } from 'react'

interface RiddleGameProps {
  question: string
  answer: string
  maxGuesses: number
}

export default function RiddleGame({ question, answer, maxGuesses }: RiddleGameProps) {
  const [userGuess, setUserGuess] = useState('')
  const [guesses, setGuesses] = useState<string[]>([])
  const [gameOver, setGameOver] = useState<'won' | 'lost' | null>(null)

  const handleSubmit = () => {
    if (!userGuess.trim() || gameOver) return

    const normalizedGuess = userGuess.trim().toLowerCase()
    const normalizedAnswer = answer.trim().toLowerCase()

    const newGuesses = [...guesses, userGuess.trim()]
    setGuesses(newGuesses)
    setUserGuess('')

    if (normalizedGuess === normalizedAnswer) {
      setGameOver('won')
    } else if (newGuesses.length >= maxGuesses) {
      setGameOver('lost')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit()
    }
  }

  return (
    <div className="glass rounded-xl p-6 border-2 border-neutral-300 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6 text-neutral-800">Question/Riddle</h2>
      
      <div className="mb-6 p-4 bg-neutral-50 rounded-lg">
        <p className="text-lg text-neutral-800 font-semibold mb-2">Question:</p>
        <p className="text-base text-neutral-700 whitespace-pre-wrap">{question}</p>
      </div>

      {gameOver === 'won' && (
        <div className="text-center mb-4 p-4 bg-green-50/20 border-2 border-green-400 rounded-lg">
          <p className="text-xl font-bold text-green-700">🎉 Correct!</p>
          <p className="text-sm text-green-600 mt-1">The answer was: {answer}</p>
        </div>
      )}

      {gameOver === 'lost' && (
        <div className="text-center mb-4 p-4 bg-red-50/20 border-2 border-red-400 rounded-lg">
          <p className="text-xl font-bold text-red-700">💀 Out of guesses</p>
          <p className="text-sm text-red-600 mt-1">The answer was: {answer}</p>
        </div>
      )}

      {!gameOver && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-2">
              Your answer:
            </label>
            <input
              type="text"
              value={userGuess}
              onChange={(e) => setUserGuess(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your answer..."
              className="w-full p-3 border-2 border-neutral-300 rounded-lg text-base focus:outline-none focus:border-[var(--present-orange)]"
            />
          </div>
          
          <div className="flex items-center justify-between">
            <p className="text-sm text-neutral-600">
              Guesses: {guesses.length} / {maxGuesses}
            </p>
            <button
              onClick={handleSubmit}
              disabled={!userGuess.trim()}
              className="px-6 py-2 bg-[var(--present-orange)] text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Submit
            </button>
          </div>
        </div>
      )}

      {guesses.length > 0 && (
        <div className="mt-6">
          <p className="text-sm font-semibold text-neutral-700 mb-2">Previous guesses:</p>
          <div className="space-y-1">
            {guesses.map((guess, idx) => {
              const isCorrect = guess.trim().toLowerCase() === answer.trim().toLowerCase()
              return (
                <div
                  key={idx}
                  className={`p-2 rounded ${
                    isCorrect ? 'bg-green-100 text-green-800' : 'bg-neutral-100 text-neutral-700'
                  }`}
                >
                  {idx + 1}. {guess}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

