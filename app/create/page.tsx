"use client"
import { useMemo, useState, useEffect, useRef, useCallback } from 'react'
import ColorPicker from '@/components/ColorPicker'
import GiftBox from '@/components/GiftBox'
import Logo from '@/components/Logo'
import CustomAlert, { AlertType } from '@/components/CustomAlert'
import AudioPlayer from '@/components/AudioPlayer'
import LinkEmbed from '@/components/LinkEmbed'
import { ExpirationType } from '@/lib/types'
import { normalizeUrl } from '@/lib/utils'

// Helper to create content snapshot
function createContentSnapshot(
  text: string,
  imageB64: string,
  audioB64: string,
  hangmanWord: string,
  wordleWord: string,
  wordleHint: string,
  crosswordWords: Array<{ word: string; clue: string; row: number; col: number; direction: 'across' | 'down' }>,
  riddleQuestion: string,
  riddleAnswer: string,
  link: string,
  wrapperColor: string,
  ribbonColor: string,
  expirationType: ExpirationType
): string {
  return JSON.stringify({
    text: text.trim(),
    imageB64: imageB64 ? 'has-image' : '',
    audioB64: audioB64 ? 'has-audio' : '',
    hangmanWord: hangmanWord.trim(),
    wordleWord: wordleWord.trim(),
    wordleHint: wordleHint.trim(),
    crosswordWords: crosswordWords.length,
    riddleQuestion: riddleQuestion.trim(),
    riddleAnswer: riddleAnswer.trim(),
    link: link.trim(),
    wrapperColor,
    ribbonColor,
    expirationType,
  })
}

export default function CreatePage() {
  const [text, setText] = useState('I love you.')
  const [imageB64, setImageB64] = useState<string>('')
  const [audioB64, setAudioB64] = useState<string>('')
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
  const [audioChunks, setAudioChunks] = useState<Blob[]>([])
  const recordingTimerRef = useRef<number | null>(null)
  const [wrapperColor, setWrapperColor] = useState('#CC5500')
  const [ribbonColor, setRibbonColor] = useState('#FFD700')
  const [expirationType, setExpirationType] = useState<ExpirationType>('permanent')
  const [creating, setCreating] = useState(false)
  const [link, setLink] = useState<string>('')
  const [giftUrl, setGiftUrl] = useState<string>('')
  const [linkCopied, setLinkCopied] = useState(false)
  const [manualCopyClicked, setManualCopyClicked] = useState(false)
  const [showCopyBox, setShowCopyBox] = useState(false)
  const [contentSnapshot, setContentSnapshot] = useState<string>('')
  const [showCamera, setShowCamera] = useState(false)
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [alert, setAlert] = useState<{ message: string; type: AlertType } | null>(null)
  const [showHangmanModal, setShowHangmanModal] = useState(false)
  const [hangmanWord, setHangmanWord] = useState('')
  const [showWordleModal, setShowWordleModal] = useState(false)
  const [wordleWord, setWordleWord] = useState('')
  const [wordleHint, setWordleHint] = useState('')
  const [showCrosswordModal, setShowCrosswordModal] = useState(false)
  const [crosswordWords, setCrosswordWords] = useState<Array<{ word: string; clue: string; row: number; col: number; direction: 'across' | 'down' }>>([])
  const [showRiddleModal, setShowRiddleModal] = useState(false)
  const [riddleQuestion, setRiddleQuestion] = useState('')
  const [riddleAnswer, setRiddleAnswer] = useState('')
  const [riddleMaxGuesses, setRiddleMaxGuesses] = useState(3)
  const [newCrosswordWord, setNewCrosswordWord] = useState('')
  const [newCrosswordClue, setNewCrosswordClue] = useState('')
  const [newCrosswordDirection, setNewCrosswordDirection] = useState<'across' | 'down'>('across')
  const [newCrosswordRow, setNewCrosswordRow] = useState(0)
  const [newCrosswordCol, setNewCrosswordCol] = useState(0)
  const [passcode, setPasscode] = useState<string>('')

  const preview = useMemo(() => (
    <div className="scale-75 sm:scale-110">
      <GiftBox wrapperColor={wrapperColor} ribbonColor={ribbonColor} size={280} />
    </div>
  ), [wrapperColor, ribbonColor])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)
    try {
      // Determine content and type: prioritize puzzles, then image, then audio, then text
      // Allow multiple content types to coexist (image + audio, image + text, audio + text)
      let content: string
      let contentType: 'image' | 'audio' | 'text' | 'hangman' | 'wordle' | 'crossword' | 'riddle'
      let textContent: string | undefined
      let audioContent: string | undefined
      
      // Priority: puzzles > image > audio > text
      // Allow multiple puzzles, but prioritize first one found for contentType
      let primaryPuzzle: 'hangman' | 'wordle' | 'crossword' | 'riddle' | null = null
      if (hangmanWord.trim()) {
        content = hangmanWord.trim()
        contentType = 'hangman'
        primaryPuzzle = 'hangman'
      } else if (wordleWord.trim()) {
        content = wordleWord.trim().slice(0, 5).toUpperCase()
        contentType = 'wordle'
        primaryPuzzle = 'wordle'
      } else if (crosswordWords.length > 0) {
        content = JSON.stringify(crosswordWords)
        contentType = 'crossword'
        primaryPuzzle = 'crossword'
      } else if (riddleQuestion.trim() && riddleAnswer.trim()) {
        content = riddleQuestion.trim()
        contentType = 'riddle'
        primaryPuzzle = 'riddle'
      } else if (imageB64) {
        content = imageB64
        contentType = 'image'
        // If audio also exists, store it separately
        if (audioB64) {
          audioContent = audioB64
        }
      } else if (audioB64) {
        content = audioB64
        contentType = 'audio'
      } else if (text.trim()) {
        content = text.trim()
        contentType = 'text'
      } else {
        setAlert({ message: 'Please enter a message, upload an image, record audio, or create a puzzle', type: 'warning' })
        setCreating(false)
        return
      }
      
      // Always include text if provided, regardless of primary content type
      if (text.trim()) {
        textContent = text.trim()
      }

      // Normalize link URL - add https:// if needed
      let normalizedLink: string | undefined = undefined
      if (link.trim()) {
        const normalized = normalizeUrl(link.trim())
        if (normalized) {
          normalizedLink = normalized
        } else {
          setAlert({ message: 'Please enter a valid website URL (e.g., example.com or https://example.com)', type: 'warning' })
          setCreating(false)
          return
        }
      }

      // Generate crossword grid if needed
      let crosswordData: { words: typeof crosswordWords; grid: string[][] } | undefined = undefined
      if (contentType === 'crossword' && crosswordWords.length > 0) {
        // Simple grid generation - find max dimensions
        let maxRow = 0
        let maxCol = 0
        crosswordWords.forEach(w => {
          if (w.direction === 'across') {
            maxRow = Math.max(maxRow, w.row)
            maxCol = Math.max(maxCol, w.col + w.word.length)
          } else {
            maxRow = Math.max(maxRow, w.row + w.word.length)
            maxCol = Math.max(maxCol, w.col)
          }
        })
        
        const grid: string[][] = Array(maxRow + 1).fill(null).map(() => Array(maxCol + 1).fill(' '))
        crosswordWords.forEach(w => {
          w.word.split('').forEach((letter, idx) => {
            const row = w.direction === 'across' ? w.row : w.row + idx
            const col = w.direction === 'across' ? w.col + idx : w.col
            if (row < grid.length && col < grid[0].length) {
              grid[row][col] = letter.toUpperCase()
            }
          })
        })
        
        crosswordData = { words: crosswordWords, grid }
      }

      const requestBody = {
        content,
        contentType,
        text: textContent,
        audioContent,
        wrapperColor,
        ribbonColor,
        link: normalizedLink,
        expirationType,
        // Include all puzzles, not just the primary one
        hangmanWord: hangmanWord.trim() ? hangmanWord.trim() : undefined,
        wordleWord: wordleWord.trim() ? wordleWord.trim().slice(0, 5).toUpperCase() : undefined,
        wordleHint: wordleHint.trim() ? wordleHint.trim() : undefined,
        crosswordData: crosswordWords.length > 0 ? crosswordData : undefined,
        riddleQuestion: riddleQuestion.trim() && riddleAnswer.trim() ? riddleQuestion.trim() : undefined,
        riddleAnswer: riddleQuestion.trim() && riddleAnswer.trim() ? riddleAnswer.trim() : undefined,
        riddleMaxGuesses: riddleQuestion.trim() && riddleAnswer.trim() ? riddleMaxGuesses : undefined,
        passcode: passcode.trim() && passcode.length === 4 ? passcode : undefined,
      }
      
      console.log('Sending request:', { 
        contentType, 
        contentLength: content.length,
        hasWrapperColor: !!wrapperColor,
        hasRibbonColor: !!ribbonColor,
        // expiresInDays: expires // Expiration feature commented out
      })
      
      const res = await fetch('/api/gifts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })
      
      const responseText = await res.text()
      console.log('Response status:', res.status, 'Response length:', responseText.length)
      
      if (!res.ok) {
        let errorMessage = 'Failed to create gift'
        try {
          if (responseText) {
            const errorData = JSON.parse(responseText)
            errorMessage = errorData?.error || errorMessage
          }
        } catch (parseError) {
          console.error('Error parsing error response:', parseError)
          errorMessage = responseText || errorMessage
        }
        throw new Error(errorMessage)
      }
      
      if (!responseText) {
        throw new Error('Empty response from server')
      }
      
      let data
      try {
        data = JSON.parse(responseText)
      } catch (parseError) {
        console.error('Error parsing success response:', parseError, 'Response:', responseText)
        throw new Error('Invalid response from server')
      }
      
      if (!data.url) {
        throw new Error('Response missing URL')
      }
      
      setGiftUrl(data.url)
      // Store content snapshot to detect changes
      const snapshot = createContentSnapshot(
        text,
        imageB64,
        audioB64,
        hangmanWord,
        wordleWord,
        wordleHint,
        crosswordWords,
        riddleQuestion,
        riddleAnswer,
        link,
        wrapperColor,
        ribbonColor,
        expirationType
      )
      setContentSnapshot(snapshot)
      setHasContentChanged(false) // Reset change flag when new gift is created
      
      // Copy link to clipboard and show share on mobile
      try {
        // Copy to clipboard
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(data.url)
        }
        
        // Try Web Share API on mobile
        if (navigator.share && /Mobile|Android|iPhone|iPad/.test(navigator.userAgent)) {
          try {
            await navigator.share({
              title: 'You received a gift!',
              text: 'Check out this gift!',
              url: data.url,
            })
          } catch (shareErr) {
            // User cancelled or share failed, that's okay
            console.log('Share cancelled or failed:', shareErr)
          }
        }
        
        setLinkCopied(true)
      } catch (err) {
        console.error('Failed to copy link:', err)
        setLinkCopied(false)
      }
    } catch (err) {
      console.error('Error creating gift:', err)
      setAlert({ message: (err as Error).message, type: 'error' })
    } finally {
      setCreating(false)
    }
  }

  const imageUploadRef = useRef<HTMLLabelElement>(null)

  const handleImage = useCallback(async (file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setAlert({ message: 'Please paste or upload an image file', type: 'warning' })
      return
    }
    const reader = new FileReader()
    reader.onload = () => setImageB64(String(reader.result))
    reader.readAsDataURL(file)
  }, [])

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
      setCameraStream(stream)
      setShowCamera(true)
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (err) {
      console.error('Error accessing camera:', err)
      setAlert({ message: 'Unable to access camera. Please check permissions.', type: 'error' })
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop())
      setCameraStream(null)
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setShowCamera(false)
  }, [cameraStream])

  const capturePhoto = useCallback(() => {
    if (!videoRef.current) return
    
    const canvas = document.createElement('canvas')
    canvas.width = videoRef.current.videoWidth
    canvas.height = videoRef.current.videoHeight
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0)
      const dataUrl = canvas.toDataURL('image/png')
      setImageB64(dataUrl)
      stopCamera()
    }
  }, [stopCamera])

  const startRecording = useCallback(async () => {
    // Start timer immediately when user clicks record
    setIsRecording(true)
    setRecordingTime(0)
    
    // Clear any existing timer first
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current)
      recordingTimerRef.current = null
    }
    
    // Start timer immediately - use window.setInterval to ensure it works
    recordingTimerRef.current = window.setInterval(() => {
      setRecordingTime((prev) => {
        const newTime = prev + 1
        return newTime
      })
    }, 1000)
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      const chunks: Blob[] = []

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data)
        }
      }

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' })
        const reader = new FileReader()
        reader.onload = () => {
          setAudioB64(reader.result as string)
        }
        reader.readAsDataURL(blob)
        stream.getTracks().forEach(track => track.stop())
      }

      recorder.start()
      setMediaRecorder(recorder)
      setAudioChunks(chunks)
    } catch (err) {
      console.error('Error accessing microphone:', err)
      setAlert({ message: 'Unable to access microphone. Please check permissions.', type: 'error' })
      // Stop timer if microphone access fails
      setIsRecording(false)
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current)
        recordingTimerRef.current = null
      }
    }
  }, [])

  const stopRecording = useCallback(() => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop()
      setIsRecording(false)
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current)
        recordingTimerRef.current = null
      }
    }
  }, [mediaRecorder, isRecording])

  const deleteRecording = useCallback(() => {
    setAudioB64('')
    setRecordingTime(0)
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop()
      setIsRecording(false)
    }
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current)
      recordingTimerRef.current = null
    }
  }, [mediaRecorder, isRecording])

  useEffect(() => {
    // Only cleanup on unmount, not when recording state changes
    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current)
        recordingTimerRef.current = null
      }
      if (mediaRecorder) {
        mediaRecorder.stop()
      }
    }
  }, []) // Empty dependency array - only cleanup on unmount

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      // Try modern clipboard API first
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text)
        return true
      } else {
        // Fallback for mobile/older browsers
        const textArea = document.createElement('textarea')
        textArea.value = text
        textArea.style.position = 'fixed'
        textArea.style.left = '0'
        textArea.style.top = '0'
        textArea.style.opacity = '0'
        document.body.appendChild(textArea)
        textArea.focus()
        textArea.select()
        try {
          const successful = document.execCommand('copy')
          document.body.removeChild(textArea)
          return successful
        } catch (err) {
          console.error('Fallback copy failed:', err)
          document.body.removeChild(textArea)
          return false
        }
      }
    } catch (err) {
      console.error('Failed to copy link:', err)
      return false
    }
  }, [])

  const handleCopyLink = useCallback(async () => {
    if (!giftUrl) return
    const success = await copyToClipboard(giftUrl)
    if (success) {
      setManualCopyClicked(true)
      setTimeout(() => setManualCopyClicked(false), 3000)
    }
  }, [giftUrl, copyToClipboard])

  const handleInputClick = useCallback(async (e: React.MouseEvent<HTMLInputElement>) => {
    if (!giftUrl) return
    // Try to copy on click
    const success = await copyToClipboard(giftUrl)
    if (success) {
      setManualCopyClicked(true)
      setTimeout(() => setManualCopyClicked(false), 3000)
    } else {
      // Fallback: select text if copy fails
      (e.target as HTMLInputElement).select()
    }
  }, [giftUrl, copyToClipboard])

  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop())
      }
    }
  }, [cameraStream])

  // Detect content changes and reset linkCopied
  const [hasContentChanged, setHasContentChanged] = useState(false)
  
  useEffect(() => {
    if (!contentSnapshot) {
      setHasContentChanged(false)
      return // Don't check until first gift is created
    }
    
    const currentSnapshot = createContentSnapshot(
      text,
      imageB64,
      audioB64,
      hangmanWord,
      wordleWord,
      wordleHint,
      crosswordWords,
      riddleQuestion,
      riddleAnswer,
      link,
      wrapperColor,
      ribbonColor,
      expirationType
    )
    
    const changed = currentSnapshot !== contentSnapshot
    setHasContentChanged(changed)
    if (changed) {
      setLinkCopied(false)
    }
  }, [text, imageB64, audioB64, hangmanWord, wordleWord, wordleHint, crosswordWords, riddleQuestion, riddleAnswer, link, wrapperColor, ribbonColor, expirationType, contentSnapshot])


  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items
      if (!items) return

      for (let i = 0; i < items.length; i++) {
        const item = items[i]
        if (item.type.startsWith('image/')) {
          e.preventDefault()
          const file = item.getAsFile()
          if (file) {
            await handleImage(file)
          }
          break
        }
      }
    }

    // Add paste listener to the document
    document.addEventListener('paste', handlePaste)
    return () => {
      document.removeEventListener('paste', handlePaste)
    }
  }, [handleImage])

  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="mx-auto max-w-7xl w-full">
        <div className="mb-3 sm:mb-4">
          <Logo />
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4 text-center text-[var(--present-orange)]">Wrap a gift</h1>
        <div className="grid grid-cols-1 md:grid-cols-[1fr,2.5fr] gap-4 sm:gap-6 items-center">
          <div className="flex items-center justify-center md:justify-start md:-ml-4 md:-mt-8">{preview}</div>
          <form onSubmit={onSubmit} className="glass rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm sm:text-base text-neutral-700 font-semibold">Expiration</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setExpirationType('permanent')}
                className={`flex-1 glass rounded-xl p-2 border-2 transition-colors ${
                  expirationType === 'permanent'
                    ? '!border-[var(--present-orange)]'
                    : '!border-neutral-300 hover:!border-[var(--present-orange)]'
                }`}
              >
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-xl">∞</span>
                  <span className="text-xs text-neutral-700 font-semibold">Permanent</span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setExpirationType('24h')}
                className={`flex-1 glass rounded-xl p-2 border-2 transition-colors ${
                  expirationType === '24h'
                    ? '!border-[var(--present-orange)]'
                    : '!border-neutral-300 hover:!border-[var(--present-orange)]'
                }`}
              >
                <div className="flex flex-col items-center gap-0.5">
                  <svg className="w-5 h-5 text-neutral-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-xs text-neutral-700 font-semibold">Temporary</span>
                  <span className="text-xs text-neutral-600">Lasts 24 hours</span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setExpirationType('1m')}
                className={`flex-1 glass rounded-xl p-2 border-2 transition-colors ${
                  expirationType === '1m'
                    ? '!border-[var(--present-orange)]'
                    : '!border-neutral-300 hover:!border-[var(--present-orange)]'
                }`}
              >
                <div className="flex flex-col items-center gap-0.5">
                  <svg className="w-5 h-5 text-neutral-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span className="text-xs text-neutral-700 font-semibold">Secret Spy Mode</span>
                  <span className="text-xs text-neutral-600">Destructs after reading</span>
                </div>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm sm:text-base text-neutral-700 font-semibold">Your message</label>
            <textarea className="glass w-full rounded-xl p-3 sm:p-4 min-h-[120px] text-sm sm:text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[var(--present-orange)]/50" value={text} onChange={(e)=>setText(e.target.value)} placeholder="Enter your message here..." />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm sm:text-base text-neutral-700 font-semibold block">Add a voice message</label>
              {audioB64 && (
                <button
                  type="button"
                  onClick={deleteRecording}
                  className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 transition-colors"
                >
                  <span>Click to remove</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>
            {audioB64 ? (
              <div className="glass rounded-xl p-4 border-2 border-solid border-neutral-300">
                <AudioPlayer src={audioB64} />
              </div>
            ) : (
              <div className="flex gap-2">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="flex-1 glass rounded-xl p-4 border-2 border-solid border-neutral-300 hover:border-[var(--present-orange)] transition-colors text-center relative min-h-[80px] flex flex-col items-center justify-center cursor-pointer"
                  >
                    <svg className="w-8 h-8 mb-2 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                    <span className="text-xs text-neutral-600 block">Click to record</span>
                  </button>
                ) : (
                  <div className="flex-1 glass rounded-xl p-4 border-2 border-solid border-red-400 text-center relative min-h-[80px] flex flex-col items-center justify-center">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-semibold text-red-600">
                        {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="text-xs text-red-600 hover:text-red-700 underline"
                    >
                      Stop recording
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm sm:text-base text-neutral-700 font-semibold block">Add a picture</label>
              {imageB64 && (
                <button
                  type="button"
                  onClick={() => setImageB64('')}
                  className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 transition-colors"
                >
                  <span>Click to remove</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>
            {imageB64 ? (
              <div className="glass rounded-xl p-4 border-2 border-solid border-neutral-300 text-center relative min-h-[150px] flex flex-col items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageB64} alt="Preview" className="max-w-full max-h-[200px] mx-auto rounded-lg object-contain" />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <label ref={imageUploadRef} className="block cursor-pointer">
                  <div className="glass rounded-xl p-4 border-2 border-solid border-neutral-300 hover:border-[var(--present-orange)] transition-colors text-center relative min-h-[120px] flex flex-col items-center justify-center">
                    <svg className="w-8 h-8 mb-2 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-xs text-neutral-600 block">Click to upload or paste image</span>
                  </div>
                  <input type="file" accept="image/*" onChange={(e)=>handleImage(e.target.files?.[0]||undefined)} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={startCamera}
                  className="glass rounded-xl p-4 border-2 border-solid border-neutral-300 hover:border-[var(--present-orange)] transition-colors text-center relative min-h-[120px] flex flex-col items-center justify-center cursor-pointer"
                >
                  <svg className="w-8 h-8 mb-2 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-xs text-neutral-600 block">Click to take a picture with webcam or phone</span>
                </button>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm sm:text-base text-neutral-700 font-semibold">Link</label>
            <input
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://example.com"
              className="glass w-full rounded-xl p-3 sm:p-4 text-sm sm:text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[var(--present-orange)]/50"
            />
            <p className="text-xs text-neutral-500">Add a link to embed (social media, news, etc.)</p>
            {link.trim() && (() => {
              try {
                const normalizedLink = normalizeUrl(link.trim()) || link.trim()
                const urlObj = new URL(normalizedLink)
                const hostname = urlObj.hostname.toLowerCase()
                const shouldEmbed = hostname.includes('youtube.com')
                
                if (shouldEmbed) {
                  return (
                    <div className="mt-4 glass rounded-xl p-4 border-2 border-solid border-neutral-300">
                      <p className="text-xs text-neutral-600 mb-2 font-semibold">Preview:</p>
                      <LinkEmbed url={normalizedLink} />
                    </div>
                  )
                } else {
                  return (
                    <div className="mt-2 text-xs text-neutral-500">
                      Link will be displayed as: <a href={normalizedLink} target="_blank" rel="noopener noreferrer" className="text-[var(--present-orange)] hover:underline break-all">{normalizedLink}</a>
                    </div>
                  )
                }
              } catch (error) {
                // Invalid URL - just show the link as text without breaking
                return (
                  <div className="mt-2 text-xs text-neutral-500">
                    Link will be displayed as: <span className="text-[var(--present-orange)] break-all">{link.trim()}</span>
                  </div>
                )
              }
            })()}
          </div>

          <div className="space-y-2">
            <label className="text-sm sm:text-base text-neutral-700 font-semibold block">Send a puzzle:</label>

            {/* 3 puzzle buttons (crossword disabled for now) */}
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                {hangmanWord && (
                  <p className="text-xs text-neutral-600 text-center">Hangman</p>
                )}
                {hangmanWord ? (
                  <div className="glass rounded-xl p-4 border-2 border-solid border-neutral-300">
                    <p className="text-sm text-neutral-700 mb-3 text-center">{hangmanWord}</p>
                    <button
                      type="button"
                      onClick={() => setHangmanWord('')}
                      className="flex items-center gap-2 text-xs text-red-600 hover:text-red-700 transition-colors mx-auto"
                    >
                      <span>Click to remove</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowHangmanModal(true)}
                    className="glass rounded-xl p-4 border-2 border-solid border-neutral-300 hover:border-[var(--present-orange)] transition-colors text-center relative min-h-[80px] flex flex-col items-center justify-center cursor-pointer w-full"
                  >
                    <svg className="w-8 h-8 mb-2 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    <span className="text-xs text-neutral-600 block">Hangman</span>
                  </button>
                )}
              </div>
              
              <div className="space-y-1">
                {wordleWord && (
                  <p className="text-xs text-neutral-600 text-center">Wordle</p>
                )}
                {wordleWord ? (
                  <div className="glass rounded-xl p-4 border-2 border-solid border-neutral-300">
                    <p className="text-sm text-neutral-700 mb-3 text-center font-mono">{wordleWord.slice(0, 5).toUpperCase()}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setWordleWord('')
                        setWordleHint('')
                      }}
                      className="flex items-center gap-2 text-xs text-red-600 hover:text-red-700 transition-colors mx-auto"
                    >
                      <span>Click to remove</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowWordleModal(true)}
                    className="glass rounded-xl p-4 border-2 border-solid border-neutral-300 hover:border-[var(--present-orange)] transition-colors text-center relative min-h-[80px] flex flex-col items-center justify-center cursor-pointer w-full"
                  >
                    <svg className="w-8 h-8 mb-2 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="text-xs text-neutral-600 block">Wordle</span>
                  </button>
                )}
              </div>
              
              {/* Crossword disabled for now */}
              {/* <div className="space-y-1">
                {crosswordWords.length > 0 && (
                  <p className="text-xs text-neutral-600 text-center">Crossword</p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowCrosswordModal(true)
                  }}
                  className="glass rounded-xl p-4 border-2 border-solid border-neutral-300 hover:border-[var(--present-orange)] transition-colors text-center relative min-h-[80px] flex flex-col items-center justify-center cursor-pointer w-full"
                >
                  <svg className="w-8 h-8 mb-2 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  <span className="text-xs text-neutral-600 block">Crossword</span>
                </button>
              </div> */}
              
              <div className="space-y-1">
                {riddleQuestion && riddleAnswer && (
                  <p className="text-xs text-neutral-600 text-center">Question/Riddle</p>
                )}
                {riddleQuestion && riddleAnswer ? (
                  <div className="glass rounded-xl p-4 border-2 border-solid border-neutral-300">
                    <p className="text-sm text-neutral-700 mb-3 text-center">{riddleQuestion}{riddleQuestion.trim().endsWith('?') ? '' : '?'}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setRiddleQuestion('')
                        setRiddleAnswer('')
                        setRiddleMaxGuesses(3)
                      }}
                      className="flex items-center gap-2 text-xs text-red-600 hover:text-red-700 transition-colors mx-auto"
                    >
                      <span>Click to remove</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowRiddleModal(true)}
                    className="glass rounded-xl p-4 border-2 border-solid border-neutral-300 hover:border-[var(--present-orange)] transition-colors text-center relative min-h-[80px] flex flex-col items-center justify-center cursor-pointer w-full"
                  >
                    <svg className="w-8 h-8 mb-2 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-xs text-neutral-600 block">Question/Riddle</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {showCamera && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" style={{ backdropFilter: 'blur(2px)' }}>
              <div className="glass rounded-2xl p-6 max-w-lg w-full">
                <div className="relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full rounded-lg bg-black"
                    style={{ maxHeight: '70vh' }}
                  />
                  <div className="flex gap-3 mt-4 justify-center">
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="px-6 py-3 rounded-full bg-[var(--present-orange)] text-white font-semibold hover:opacity-90 transition-all touch-manipulation"
                    >
                      Capture
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-6 py-3 rounded-full bg-neutral-200 text-neutral-800 font-semibold hover:bg-neutral-300 transition-all touch-manipulation"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showHangmanModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" style={{ backdropFilter: 'blur(2px)' }}>
              <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-xl">
                <h3 className="text-xl font-bold text-neutral-800 mb-4">Create Hangman Puzzle</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-neutral-700 font-semibold block mb-2">
                      Word or Phrase to Guess
                    </label>
                    <input
                      type="text"
                      value={hangmanWord}
                      onChange={(e) => setHangmanWord(e.target.value)}
                      placeholder="Enter word or phrase..."
                      className="w-full rounded-xl p-3 text-base text-neutral-800 bg-neutral-50 border-2 border-neutral-300 focus:outline-none focus:border-[var(--present-orange)]"
                      autoFocus
                    />
                    <p className="text-xs text-neutral-500 mt-2">
                      Only letters, numbers, and spaces will be used. Other characters will be ignored.
                    </p>
                  </div>
                  <div className="flex gap-3 justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setShowHangmanModal(false)
                        setHangmanWord('')
                      }}
                      className="px-6 py-3 rounded-full bg-neutral-200 text-neutral-800 font-semibold hover:bg-neutral-300 transition-all touch-manipulation"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (hangmanWord.trim()) {
                          setShowHangmanModal(false)
                        } else {
                          setAlert({ message: 'Please enter a word or phrase', type: 'warning' })
                        }
                      }}
                      className="px-6 py-3 rounded-full bg-[var(--present-orange)] text-white font-semibold hover:opacity-90 transition-all touch-manipulation"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showWordleModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" style={{ backdropFilter: 'blur(2px)' }}>
              <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-xl">
                <h3 className="text-xl font-bold text-neutral-800 mb-4">Create Wordle Puzzle</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-neutral-700 font-semibold block mb-2">
                      5-Letter Word to Guess
                    </label>
                    <input
                      type="text"
                      value={wordleWord}
                      onChange={(e) => setWordleWord(e.target.value.toUpperCase().slice(0, 5))}
                      placeholder="Enter 5-letter word..."
                      className="w-full rounded-xl p-3 text-base text-neutral-800 bg-neutral-50 border-2 border-neutral-300 focus:outline-none focus:border-[var(--present-orange)] uppercase"
                      autoFocus
                      maxLength={5}
                    />
                    <p className="text-xs text-neutral-500 mt-2">
                      Enter a 5-letter word. Only letters will be used.
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-neutral-700 font-semibold block mb-2">
                      Hint (Optional)
                    </label>
                    <input
                      type="text"
                      value={wordleHint}
                      onChange={(e) => setWordleHint(e.target.value)}
                      placeholder="Enter a hint to help the player..."
                      className="w-full rounded-xl p-3 text-base text-neutral-800 bg-neutral-50 border-2 border-neutral-300 focus:outline-none focus:border-[var(--present-orange)]"
                    />
                  </div>
                  <div className="flex gap-3 justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setShowWordleModal(false)
                        setWordleWord('')
                        setWordleHint('')
                      }}
                      className="px-6 py-3 rounded-full bg-neutral-200 text-neutral-800 font-semibold hover:bg-neutral-300 transition-all touch-manipulation"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (wordleWord.trim().length === 5) {
                          setShowWordleModal(false)
                        } else {
                          setAlert({ message: 'Please enter a 5-letter word', type: 'warning' })
                        }
                      }}
                      className="px-6 py-3 rounded-full bg-[var(--present-orange)] text-white font-semibold hover:opacity-90 transition-all touch-manipulation"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showCrosswordModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" style={{ backdropFilter: 'blur(2px)' }}>
              <div className="bg-white rounded-2xl p-6 max-w-2xl w-full shadow-xl max-h-[90vh] overflow-y-auto">
                <h3 className="text-xl font-bold text-neutral-800 mb-4">Create Crossword Puzzle</h3>
                <div className="space-y-4">
                  <p className="text-sm text-neutral-600">
                    Add words with their clues. Words will be placed on a grid.
                  </p>
                  <div className="space-y-3">
                    {crosswordWords.map((word, idx) => (
                      <div key={idx} className="p-3 bg-neutral-50 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-semibold text-neutral-800">{word.word.toUpperCase()}</span>
                          <button
                            type="button"
                            onClick={() => setCrosswordWords(crosswordWords.filter((_, i) => i !== idx))}
                            className="text-red-600 hover:text-red-700 transition-colors"
                            title="Remove word"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                        <p className="text-sm text-neutral-600">{word.clue}</p>
                        <p className="text-xs text-neutral-500">
                          {word.direction === 'across' ? 'Across' : 'Down'} - Row: {word.row}, Col: {word.col}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="border-t pt-4">
                    <h4 className="font-semibold text-neutral-800 mb-3">Add New Word</h4>
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={newCrosswordWord}
                        onChange={(e) => setNewCrosswordWord(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
                        placeholder="Word (letters only)"
                        className="w-full rounded-xl p-3 text-base text-neutral-800 bg-neutral-50 border-2 border-neutral-300 focus:outline-none focus:border-[var(--present-orange)] uppercase"
                        maxLength={20}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && newCrosswordWord.trim() && newCrosswordClue.trim()) {
                            setCrosswordWords([
                              ...crosswordWords,
                              {
                                word: newCrosswordWord.trim(),
                                clue: newCrosswordClue.trim(),
                                direction: newCrosswordDirection,
                                row: newCrosswordRow,
                                col: newCrosswordCol,
                              }
                            ])
                            setNewCrosswordWord('')
                            setNewCrosswordClue('')
                            setNewCrosswordRow(0)
                            setNewCrosswordCol(0)
                          }
                        }}
                      />
                      <input
                        type="text"
                        value={newCrosswordClue}
                        onChange={(e) => setNewCrosswordClue(e.target.value)}
                        placeholder="Clue"
                        className="w-full rounded-xl p-3 text-base text-neutral-800 bg-neutral-50 border-2 border-neutral-300 focus:outline-none focus:border-[var(--present-orange)]"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && newCrosswordWord.trim() && newCrosswordClue.trim()) {
                            setCrosswordWords([
                              ...crosswordWords,
                              {
                                word: newCrosswordWord.trim(),
                                clue: newCrosswordClue.trim(),
                                direction: newCrosswordDirection,
                                row: newCrosswordRow,
                                col: newCrosswordCol,
                              }
                            ])
                            setNewCrosswordWord('')
                            setNewCrosswordClue('')
                            setNewCrosswordRow(0)
                            setNewCrosswordCol(0)
                          }
                        }}
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <select
                          value={newCrosswordDirection}
                          onChange={(e) => setNewCrosswordDirection(e.target.value as 'across' | 'down')}
                          className="rounded-xl p-3 text-base text-neutral-800 bg-neutral-50 border-2 border-neutral-300 focus:outline-none focus:border-[var(--present-orange)]"
                        >
                          <option value="across">Across</option>
                          <option value="down">Down</option>
                        </select>
                        <input
                          type="number"
                          value={newCrosswordRow}
                          onChange={(e) => setNewCrosswordRow(parseInt(e.target.value) || 0)}
                          placeholder="Row"
                          min={0}
                          className="rounded-xl p-3 text-base text-neutral-800 bg-neutral-50 border-2 border-neutral-300 focus:outline-none focus:border-[var(--present-orange)]"
                        />
                        <input
                          type="number"
                          value={newCrosswordCol}
                          onChange={(e) => setNewCrosswordCol(parseInt(e.target.value) || 0)}
                          placeholder="Col"
                          min={0}
                          className="rounded-xl p-3 text-base text-neutral-800 bg-neutral-50 border-2 border-neutral-300 focus:outline-none focus:border-[var(--present-orange)]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (newCrosswordWord.trim() && newCrosswordClue.trim()) {
                            setCrosswordWords([
                              ...crosswordWords,
                              {
                                word: newCrosswordWord.trim(),
                                clue: newCrosswordClue.trim(),
                                direction: newCrosswordDirection,
                                row: newCrosswordRow,
                                col: newCrosswordCol,
                              }
                            ])
                            setNewCrosswordWord('')
                            setNewCrosswordClue('')
                            setNewCrosswordRow(0)
                            setNewCrosswordCol(0)
                          }
                        }}
                        className="w-full px-4 py-2 bg-[var(--present-orange)] text-white rounded-lg hover:opacity-90 transition-opacity font-semibold"
                      >
                        Add Word
                      </button>
                      <p className="text-xs text-neutral-500">
                        Enter word and clue, then click "Add Word" or press Enter. Row and Col are 0-indexed positions.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3 justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCrosswordModal(false)
                        setCrosswordWords([])
                      }}
                      className="px-6 py-3 rounded-full bg-neutral-200 text-neutral-800 font-semibold hover:bg-neutral-300 transition-all touch-manipulation"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (crosswordWords.length > 0) {
                          setShowCrosswordModal(false)
                        } else {
                          setAlert({ message: 'Please add at least one word', type: 'warning' })
                        }
                      }}
                      className="px-6 py-3 rounded-full bg-[var(--present-orange)] text-white font-semibold hover:opacity-90 transition-all touch-manipulation"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showRiddleModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" style={{ backdropFilter: 'blur(2px)' }}>
              <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-xl">
                <h3 className="text-xl font-bold text-neutral-800 mb-4">Create Question/Riddle</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-neutral-700 font-semibold block mb-2">
                      Question or Riddle
                    </label>
                    <textarea
                      value={riddleQuestion}
                      onChange={(e) => setRiddleQuestion(e.target.value)}
                      placeholder="Enter your question or riddle..."
                      className="w-full rounded-xl p-3 text-base text-neutral-800 bg-neutral-50 border-2 border-neutral-300 focus:outline-none focus:border-[var(--present-orange)] min-h-[100px]"
                      autoFocus
                    />
                  </div>
                  <div>
                    <label className="text-sm text-neutral-700 font-semibold block mb-2">
                      Correct Answer
                    </label>
                    <input
                      type="text"
                      value={riddleAnswer}
                      onChange={(e) => setRiddleAnswer(e.target.value)}
                      placeholder="Enter the correct answer..."
                      className="w-full rounded-xl p-3 text-base text-neutral-800 bg-neutral-50 border-2 border-neutral-300 focus:outline-none focus:border-[var(--present-orange)]"
                    />
                    <p className="text-xs text-neutral-500 mt-2">
                      Answer matching is case-insensitive.
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-neutral-700 font-semibold block mb-2">
                      Maximum Guesses
                    </label>
                    <input
                      type="number"
                      value={riddleMaxGuesses}
                      onChange={(e) => setRiddleMaxGuesses(Math.max(1, parseInt(e.target.value) || 3))}
                      min={1}
                      max={10}
                      className="w-full rounded-xl p-3 text-base text-neutral-800 bg-neutral-50 border-2 border-neutral-300 focus:outline-none focus:border-[var(--present-orange)]"
                    />
                  </div>
                  <div className="flex gap-3 justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setShowRiddleModal(false)
                        setRiddleQuestion('')
                        setRiddleAnswer('')
                        setRiddleMaxGuesses(3)
                      }}
                      className="px-6 py-3 rounded-full bg-neutral-200 text-neutral-800 font-semibold hover:bg-neutral-300 transition-all touch-manipulation"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (riddleQuestion.trim() && riddleAnswer.trim()) {
                          setShowRiddleModal(false)
                        } else {
                          setAlert({ message: 'Please enter both a question and an answer', type: 'warning' })
                        }
                      }}
                      className="px-6 py-3 rounded-full bg-[var(--present-orange)] text-white font-semibold hover:opacity-90 transition-all transition-all touch-manipulation"
                    >
                      Create
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ColorPicker label="Wrapping color" value={wrapperColor} onChange={setWrapperColor} />
            <ColorPicker label="Ribbon color" value={ribbonColor} onChange={setRibbonColor} />
          </div>

          {/* Passcode section - full row on all screen sizes */}
          <div className="space-y-2">
            <label className="text-sm sm:text-base text-neutral-700 font-semibold">Passcode Lock (Optional)</label>
            <div className="flex gap-2 justify-start">
              {[0, 1, 2, 3].map((index) => (
                <input
                  key={index}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={passcode[index] || ''}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '')
                    if (value.length <= 1) {
                      const newPasscode = passcode.split('')
                      newPasscode[index] = value
                      setPasscode(newPasscode.join('').slice(0, 4))
                      // Auto-focus next input
                      if (value && index < 3) {
                        const nextInput = document.querySelector(`input[data-passcode-index="${index + 1}"]`) as HTMLInputElement
                        nextInput?.focus()
                      }
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !passcode[index] && index > 0) {
                      const prevInput = document.querySelector(`input[data-passcode-index="${index - 1}"]`) as HTMLInputElement
                      prevInput?.focus()
                    }
                  }}
                  data-passcode-index={index}
                  className="w-16 h-16 sm:w-20 sm:h-20 glass rounded-xl text-center text-2xl font-bold text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[var(--present-orange)]/50 [&:focus::placeholder]:opacity-0"
                  placeholder="•"
                />
              ))}
            </div>
            {passcode && (
              <button
                type="button"
                onClick={() => setPasscode('')}
                className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 transition-colors"
              >
                <span>Remove passcode</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
            <p className="text-xs text-neutral-500">Lock your gift with a 4-digit PIN</p>
          </div>

          {/* Expiration feature commented out
          <div className="flex items-center gap-3 text-sm">
            <span className="w-36 text-neutral-700 font-semibold">Expiration</span>
            <select className="glass px-3 py-2 rounded-lg text-neutral-800" value={expires} onChange={(e)=>setExpires(Number(e.target.value) as 0|1)}>
              <option value={0}>Permanent</option>
              <option value={1}>Expires in 1 day</option>
            </select>
          </div>
          */}

          <div className="flex flex-col gap-2">
            <div className="flex gap-4 items-center">
              <button disabled={creating || isRecording} className="flex-1 rounded-full px-6 sm:px-8 py-3 sm:py-4 font-bold text-base sm:text-lg bg-[var(--present-orange)] text-white hover:opacity-90 transition-all disabled:opacity-50 shadow-aero hover:scale-105 active:scale-95 touch-manipulation disabled:cursor-not-allowed">
                {isRecording ? 'Stop recording to create a gift' : linkCopied ? 'Gift link copied, share it with a friend!' : 'Create gift'}
              </button>
              {giftUrl && !hasContentChanged && (
                <button
                  type="button"
                  onClick={() => window.open(giftUrl, '_blank', 'noopener,noreferrer')}
                  className="rounded-full px-4 sm:px-6 py-3 sm:py-4 font-semibold text-sm sm:text-base bg-neutral-200 text-neutral-800 hover:bg-neutral-300 transition-all touch-manipulation flex items-center gap-2 whitespace-nowrap"
                  title="Open gift in new tab"
                >
                  <span>open it myself</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </button>
              )}
            </div>
            {giftUrl && !showCopyBox && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowCopyBox(true)}
                  className="text-sm text-neutral-600 hover:text-neutral-800 transition-colors"
                >
                  Show link
                </button>
              </div>
            )}
          </div>
          
          {giftUrl && showCopyBox && (
            <div className="space-y-2 pt-2">
              <label className="text-sm sm:text-base text-neutral-700 font-semibold">Copy link</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={giftUrl}
                  readOnly
                  className="flex-1 glass rounded-xl p-3 sm:p-4 text-sm sm:text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[var(--present-orange)]/50 cursor-pointer"
                  onClick={handleInputClick}
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="rounded-xl px-4 sm:px-6 py-3 sm:py-4 font-semibold text-sm sm:text-base bg-neutral-200 text-neutral-800 hover:bg-neutral-300 transition-all touch-manipulation whitespace-nowrap"
                >
                  {manualCopyClicked ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          )}
          </form>
        </div>
      </div>
      {alert && (
        <CustomAlert
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert(null)}
        />
      )}
    </div>
  )
}

