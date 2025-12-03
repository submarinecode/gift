"use client"
import { useMemo, useState, useEffect, useRef, useCallback } from 'react'
import ColorPicker from '@/components/ColorPicker'
import GiftBox from '@/components/GiftBox'
import Logo from '@/components/Logo'

export default function CreatePage() {
  const [text, setText] = useState('I love you.')
  const [imageB64, setImageB64] = useState<string>('')
  const [audioB64, setAudioB64] = useState<string>('')
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
  const [audioChunks, setAudioChunks] = useState<Blob[]>([])
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null)
  const [wrapperColor, setWrapperColor] = useState('#CC5500')
  const [ribbonColor, setRibbonColor] = useState('#FFD700')
  // const [expires, setExpires] = useState<0 | 1>(1) // Expiration feature commented out
  const [creating, setCreating] = useState(false)
  const [link, setLink] = useState<string>('')
  const [giftUrl, setGiftUrl] = useState<string>('')
  const [linkCopied, setLinkCopied] = useState(false)
  const [manualCopyClicked, setManualCopyClicked] = useState(false)
  const [showCamera, setShowCamera] = useState(false)
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  const preview = useMemo(() => (
    <div className="scale-75 sm:scale-110">
      <GiftBox wrapperColor={wrapperColor} ribbonColor={ribbonColor} size={280} />
    </div>
  ), [wrapperColor, ribbonColor])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)
    try {
      // Determine content and type: image > audio > text priority
      let content: string
      let contentType: 'image' | 'audio' | 'text'
      let textContent: string | undefined
      
      if (imageB64) {
        content = imageB64
        contentType = 'image'
        // Include text if provided alongside image
        if (text.trim()) {
          textContent = text.trim()
        }
      } else if (audioB64) {
        content = audioB64
        contentType = 'audio'
        // Include text if provided alongside audio
        if (text.trim()) {
          textContent = text.trim()
        }
      } else if (text.trim()) {
        content = text.trim()
        contentType = 'text'
      } else {
        alert('Please enter a message, upload an image, or record audio')
        setCreating(false)
        return
      }

      const requestBody = {
        content,
        contentType,
        text: textContent,
        wrapperColor,
        ribbonColor,
        link: link.trim() || undefined,
        // expiresInDays: expires, // Expiration feature commented out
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
      // Automatically copy link to clipboard (with mobile fallback)
      try {
        // Try modern clipboard API first
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(data.url)
          setLinkCopied(true)
          setTimeout(() => setLinkCopied(false), 5000)
        } else {
          // Fallback for mobile/older browsers - don't auto-copy, let user click button
          setLinkCopied(false)
        }
      } catch (err) {
        console.error('Failed to copy link:', err)
        setLinkCopied(false)
      }
    } catch (err) {
      console.error('Error creating gift:', err)
      alert((err as Error).message)
    } finally {
      setCreating(false)
    }
  }

  const imageUploadRef = useRef<HTMLLabelElement>(null)

  const handleImage = useCallback(async (file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      alert('Please paste or upload an image file')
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
      alert('Unable to access camera. Please check permissions.')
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
      setIsRecording(true)
      setRecordingTime(0)

      // Start timer
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    } catch (err) {
      console.error('Error accessing microphone:', err)
      alert('Unable to access microphone. Please check permissions.')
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
    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current)
      }
      if (mediaRecorder && isRecording) {
        mediaRecorder.stop()
      }
    }
  }, [mediaRecorder, isRecording])

  const handleCopyLink = useCallback(async () => {
    if (!giftUrl) return
    
    try {
      // Try modern clipboard API first
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(giftUrl)
        setManualCopyClicked(true)
        setTimeout(() => setManualCopyClicked(false), 3000)
      } else {
        // Fallback for mobile/older browsers
        const textArea = document.createElement('textarea')
        textArea.value = giftUrl
        textArea.style.position = 'fixed'
        textArea.style.left = '0'
        textArea.style.top = '0'
        textArea.style.opacity = '0'
        document.body.appendChild(textArea)
        textArea.focus()
        textArea.select()
        try {
          const successful = document.execCommand('copy')
          if (successful) {
            setManualCopyClicked(true)
            setTimeout(() => setManualCopyClicked(false), 3000)
          }
        } catch (err) {
          console.error('Fallback copy failed:', err)
        }
        document.body.removeChild(textArea)
      }
    } catch (err) {
      console.error('Failed to copy link:', err)
    }
  }, [giftUrl])

  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop())
      }
    }
  }, [cameraStream])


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
    <div className="flex min-h-screen md:h-screen md:overflow-hidden items-center justify-center p-4 sm:p-6">
      <div className="mx-auto max-w-7xl w-full">
        <div className="mb-3 sm:mb-4">
          <Logo />
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4 text-center text-[var(--present-orange)]">Wrap a gift</h1>
        <div className="grid grid-cols-1 md:grid-cols-[1fr,2.5fr] gap-4 sm:gap-6 items-center">
          <div className="flex items-center justify-center md:justify-start md:-ml-4 md:-mt-8">{preview}</div>
          <form onSubmit={onSubmit} className="glass rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm sm:text-base text-neutral-700 font-semibold">Your message</label>
            <textarea className="glass w-full rounded-xl p-3 sm:p-4 min-h-[120px] text-sm sm:text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[var(--present-orange)]/50" value={text} onChange={(e)=>setText(e.target.value)} placeholder="Enter your message here..." />
          </div>

          <div className="space-y-2">
            <label className="text-sm sm:text-base text-neutral-700 font-semibold block">Add a voice message</label>
            {audioB64 ? (
              <div className="relative">
                <div className="glass rounded-xl p-4 border-2 border-solid border-neutral-300 text-center relative min-h-[100px] flex flex-col items-center justify-center">
                  <audio src={audioB64} controls className="w-full max-w-md mb-2" />
                  <button
                    type="button"
                    onClick={deleteRecording}
                    className="text-xs text-red-600 hover:text-red-700 mt-2 underline"
                  >
                    Click to remove
                  </button>
                </div>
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
            <label className="text-sm sm:text-base text-neutral-700 font-semibold block">Add a picture</label>
            {imageB64 ? (
              <div className="relative">
                <div className="glass rounded-xl p-4 border-2 border-solid border-neutral-300 text-center relative min-h-[150px] flex items-center justify-center">
                  <div className="w-full h-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageB64} alt="Preview" className="max-w-full max-h-[200px] mx-auto rounded-lg object-contain" />
                    <button
                      type="button"
                      onClick={() => setImageB64('')}
                      className="text-xs text-red-600 hover:text-red-700 mt-2 block underline"
                    >
                      Click to remove
                    </button>
                  </div>
                </div>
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
            <label className="text-sm sm:text-base text-neutral-700 font-semibold">Link (optional)</label>
            <input
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://example.com"
              className="glass w-full rounded-xl p-3 sm:p-4 text-sm sm:text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[var(--present-orange)]/50"
            />
            <p className="text-xs text-neutral-500">Add a link to embed (social media, news, etc.)</p>
          </div>

          {showCamera && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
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

          <ColorPicker label="Wrapping color" value={wrapperColor} onChange={setWrapperColor} />
          <ColorPicker label="Ribbon color" value={ribbonColor} onChange={setRibbonColor} />

          {/* Expiration feature commented out
          <div className="flex items-center gap-3 text-sm">
            <span className="w-36 text-neutral-700 font-semibold">Expiration</span>
            <select className="glass px-3 py-2 rounded-lg text-neutral-800" value={expires} onChange={(e)=>setExpires(Number(e.target.value) as 0|1)}>
              <option value={0}>Permanent</option>
              <option value={1}>Expires in 1 day</option>
            </select>
          </div>
          */}

          <button disabled={creating} className="rounded-full px-6 sm:px-8 py-3 sm:py-4 font-bold text-base sm:text-lg bg-[var(--present-orange)] text-white hover:opacity-90 transition-all disabled:opacity-50 shadow-aero hover:scale-105 active:scale-95 w-full touch-manipulation">
            {linkCopied ? 'Link copied, share with a friend' : 'Create gift'}
          </button>
          
          {giftUrl && (
            <div className="space-y-2 pt-2">
              <label className="text-sm sm:text-base text-neutral-700 font-semibold">Copy link</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={giftUrl}
                  readOnly
                  className="flex-1 glass rounded-xl p-3 sm:p-4 text-sm sm:text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[var(--present-orange)]/50"
                  onClick={(e) => (e.target as HTMLInputElement).select()}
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
    </div>
  )
}

