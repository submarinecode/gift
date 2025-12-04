"use client"

import { useState, useEffect, useRef } from 'react'

interface CrosswordWord {
  word: string
  clue: string
  row: number
  col: number
  direction: 'across' | 'down'
}

interface CrosswordGameProps {
  words: CrosswordWord[]
  grid: string[][]
  openedAt?: string | null
}

export default function CrosswordGame({ words, grid, openedAt }: CrosswordGameProps) {
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({})
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null)
  const [selectedWord, setSelectedWord] = useState<CrosswordWord | null>(null)
  const [showAnswers, setShowAnswers] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [completionTime, setCompletionTime] = useState<number | null>(null)
  const startTimeRef = useRef<number | null>(null)

  // Start timer when component mounts (gift is opened)
  useEffect(() => {
    if (openedAt) {
      startTimeRef.current = new Date(openedAt).getTime()
    } else {
      startTimeRef.current = Date.now()
    }
  }, [openedAt])

  // Check if crossword is completed
  useEffect(() => {
    if (completed || !startTimeRef.current) return

    const allCorrect = words.every(word => {
      const key = `${word.direction}-${word.row}-${word.col}`
      const userAnswer = userAnswers[key] || ''
      return userAnswer.toUpperCase() === word.word.toUpperCase()
    })

    if (allCorrect && words.length > 0) {
      setCompleted(true)
      const endTime = Date.now()
      const timeTaken = Math.floor((endTime - startTimeRef.current) / 1000) // seconds
      setCompletionTime(timeTaken)
    }
  }, [userAnswers, words, completed])

  const handleCellClick = (row: number, col: number) => {
    setSelectedCell({ row, col })
    
    // Find which word this cell belongs to
    const word = words.find(w => {
      if (w.direction === 'across') {
        return w.row === row && col >= w.col && col < w.col + w.word.length
      } else {
        return w.col === col && row >= w.row && row < w.row + w.word.length
      }
    })
    
    setSelectedWord(word || null)
  }

  const handleInputChange = (value: string) => {
    if (!selectedWord) return
    
    const key = `${selectedWord.direction}-${selectedWord.row}-${selectedWord.col}`
    setUserAnswers({ ...userAnswers, [key]: value.toUpperCase() })
  }

  const getCellValue = (row: number, col: number): string => {
    if (showAnswers) {
      // Show correct answer
      const word = words.find(w => {
        if (w.direction === 'across') {
          return w.row === row && col >= w.col && col < w.col + w.word.length
        } else {
          return w.col === col && row >= w.row && row < w.row + w.word.length
        }
      })
      if (word) {
        const index = word.direction === 'across' ? col - word.col : row - word.row
        return word.word[index] || ''
      }
    } else {
      // Show user input
      const word = words.find(w => {
        if (w.direction === 'across') {
          return w.row === row && col >= w.col && col < w.col + w.word.length
        } else {
          return w.col === col && row >= w.row && row < w.row + w.word.length
        }
      })
      if (word) {
        const key = `${word.direction}-${word.row}-${word.col}`
        const userAnswer = userAnswers[key] || ''
        const index = word.direction === 'across' ? col - word.col : row - word.row
        return userAnswer[index] || ''
      }
    }
    return ''
  }

  const isCellInSelectedWord = (row: number, col: number): boolean => {
    if (!selectedWord) return false
    if (selectedWord.direction === 'across') {
      return selectedWord.row === row && col >= selectedWord.col && col < selectedWord.col + selectedWord.word.length
    } else {
      return selectedWord.col === col && row >= selectedWord.row && row < selectedWord.row + selectedWord.word.length
    }
  }

  const acrossWords = words.filter(w => w.direction === 'across')
  const downWords = words.filter(w => w.direction === 'down')

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    if (mins > 0) {
      return `${mins} minute${mins !== 1 ? 's' : ''}${secs > 0 ? ` and ${secs} second${secs !== 1 ? 's' : ''}` : ''}`
    }
    return `${secs} second${secs !== 1 ? 's' : ''}`
  }

  return (
    <div className="glass rounded-xl p-6 border-2 border-neutral-300 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6 text-neutral-800">Crossword</h2>
      
      {completed && completionTime !== null && (
        <div className="text-center mb-4 p-4 bg-green-50/20 border-2 border-green-400 rounded-lg">
          <p className="text-xl font-bold text-green-700">🎉 You completed it!</p>
          <p className="text-sm text-green-600 mt-1">Time taken: {formatTime(completionTime)}</p>
        </div>
      )}
      
      <div className="flex flex-col md:flex-row gap-6">
        {/* Grid */}
        <div className="flex-1">
          <div className="inline-block border-2 border-neutral-800">
            {grid.map((row, rowIdx) => (
              <div key={rowIdx} className="flex">
                {row.map((cell, colIdx) => {
                  const isEmpty = cell === ' ' || cell === ''
                  const isSelected = selectedCell?.row === rowIdx && selectedCell?.col === colIdx
                  const isInSelectedWord = isCellInSelectedWord(rowIdx, colIdx)
                  
                  return (
                    <div
                      key={colIdx}
                      onClick={() => !isEmpty && handleCellClick(rowIdx, colIdx)}
                      className={`w-8 h-8 sm:w-10 sm:h-10 border border-neutral-400 flex items-center justify-center text-sm sm:text-base font-bold cursor-pointer transition-colors ${
                        isEmpty
                          ? 'bg-neutral-800'
                          : isSelected
                          ? 'bg-[var(--present-orange)] text-white'
                          : isInSelectedWord
                          ? 'bg-yellow-100'
                          : 'bg-white'
                      }`}
                    >
                      {!isEmpty && getCellValue(rowIdx, colIdx)}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
          
          {selectedWord && (
            <div className="mt-4 p-4 bg-neutral-50 rounded-lg">
              <p className="font-semibold text-neutral-800 mb-2">
                {selectedWord.direction === 'across' ? 'Across' : 'Down'}
              </p>
              <p className="text-neutral-700 mb-3">{selectedWord.clue}</p>
              <input
                type="text"
                value={userAnswers[`${selectedWord.direction}-${selectedWord.row}-${selectedWord.col}`] || ''}
                onChange={(e) => handleInputChange(e.target.value)}
                maxLength={selectedWord.word.length}
                className="w-full p-2 border-2 border-neutral-300 rounded-lg text-center text-lg font-mono uppercase"
                placeholder={`Enter ${selectedWord.word.length} letters`}
              />
            </div>
          )}
        </div>

        {/* Clues */}
        <div className="md:w-64">
          <div className="mb-4">
            <h3 className="font-bold text-neutral-800 mb-2">Across</h3>
            <div className="space-y-1">
              {acrossWords.map((word, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setSelectedCell({ row: word.row, col: word.col })
                    setSelectedWord(word)
                  }}
                  className={`p-2 rounded cursor-pointer text-sm ${
                    selectedWord === word ? 'bg-[var(--present-orange)] text-white' : 'bg-neutral-50 hover:bg-neutral-100'
                  }`}
                >
                  <span className="font-semibold">{idx + 1}. </span>
                  {word.clue}
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="font-bold text-neutral-800 mb-2">Down</h3>
            <div className="space-y-1">
              {downWords.map((word, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setSelectedCell({ row: word.row, col: word.col })
                    setSelectedWord(word)
                  }}
                  className={`p-2 rounded cursor-pointer text-sm ${
                    selectedWord === word ? 'bg-[var(--present-orange)] text-white' : 'bg-neutral-50 hover:bg-neutral-100'
                  }`}
                >
                  <span className="font-semibold">{idx + 1}. </span>
                  {word.clue}
                </div>
              ))}
            </div>
          </div>
          
          <button
            onClick={() => setShowAnswers(!showAnswers)}
            className="mt-4 w-full px-4 py-2 bg-neutral-200 text-neutral-800 rounded-lg hover:bg-neutral-300 transition-colors text-sm font-semibold"
          >
            {showAnswers ? 'Hide' : 'Show'} Answers
          </button>
        </div>
      </div>
    </div>
  )
}

