"use client"

import { useState, useEffect, useRef } from 'react'

interface LinkEmbedProps {
  url: string
}

export default function LinkEmbed({ url }: LinkEmbedProps) {
  const [embedHtml, setEmbedHtml] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const embedRef = useRef<HTMLDivElement>(null)
  const scriptLoadedRef = useRef(false)

  useEffect(() => {
    if (!url) return

    const fetchEmbed = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/embed?url=${encodeURIComponent(url)}`)
        const data = await response.json()

        if (data.html) {
          setEmbedHtml(data.html)
          
          // Load Twitter widget script if needed
          if (url.includes('twitter.com') || url.includes('x.com')) {
            if (!scriptLoadedRef.current && typeof window !== 'undefined') {
              const script = document.createElement('script')
              script.src = 'https://platform.twitter.com/widgets.js'
              script.async = true
              script.charset = 'utf-8'
              script.onload = () => {
                scriptLoadedRef.current = true
                // Trigger widget rendering
                if ((window as any).twttr && (window as any).twttr.widgets) {
                  (window as any).twttr.widgets.load(embedRef.current)
                }
              }
              document.body.appendChild(script)
            } else if ((window as any).twttr && (window as any).twttr.widgets) {
              (window as any).twttr.widgets.load(embedRef.current)
            }
          }
        } else if (data.error) {
          setError(data.error)
        } else {
          setError('Unable to embed this link')
        }
      } catch (err) {
        console.error('Error fetching embed:', err)
        setError('Failed to load embed')
      } finally {
        setLoading(false)
      }
    }

    fetchEmbed()
  }, [url])

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-neutral-500">Loading...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-neutral-100">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--present-orange)] hover:underline break-all"
        >
          {url}
        </a>
      </div>
    )
  }

  if (embedHtml) {
    const isYouTube = url.includes('youtube.com') || url.includes('youtu.be')
    return (
      <div
        ref={embedRef}
        className={`w-full mx-auto ${isYouTube ? 'max-w-4xl' : 'max-w-2xl'}`}
        dangerouslySetInnerHTML={{ __html: embedHtml }}
      />
    )
  }

  return null
}

