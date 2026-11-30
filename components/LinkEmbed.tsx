"use client"

import { useState, useEffect, useRef } from 'react'

interface LinkEmbedProps {
  url: string
}

declare global {
  interface Window {
    twttr?: { widgets?: { load: (element: HTMLElement | null) => void } }
  }
}

export default function LinkEmbed({ url }: LinkEmbedProps) {
  const [embedHtml, setEmbedHtml] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const embedRef = useRef<HTMLDivElement>(null)
  const scriptLoadedRef = useRef(false)

  useEffect(() => {
    if (!url) {
      setLoading(false)
      return
    }

    const fetchEmbed = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/embed?url=${encodeURIComponent(url)}`)
        const data = await response.json()

        if (data.html) {
          setEmbedHtml(data.html)
          
          // Load Twitter widget script if needed
          if (url.includes('twitter.com') || url.includes('x.com')) {
            // Wait a bit for the HTML to be set, then load Twitter widgets
            setTimeout(() => {
              if (!scriptLoadedRef.current && typeof window !== 'undefined') {
                const script = document.createElement('script')
                script.src = 'https://platform.twitter.com/widgets.js'
                script.async = true
                script.charset = 'utf-8'
                script.id = 'twitter-wjs'
                script.onload = () => {
                  scriptLoadedRef.current = true
                  // Trigger widget rendering after a short delay
                  setTimeout(() => {
                    if (window.twttr?.widgets) {
                      window.twttr.widgets.load(embedRef.current)
                    }
                  }, 100)
                }
                // Remove existing script if present
                const existingScript = document.getElementById('twitter-wjs')
                if (existingScript) {
                  existingScript.remove()
                }
                document.body.appendChild(script)
              } else if (window.twttr?.widgets) {
                setTimeout(() => {
                  window.twttr?.widgets?.load(embedRef.current)
                }, 100)
              }
            }, 100)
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
        <div className="text-neutral-600" role="status">Loading link…</div>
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
    const isTwitter = url.includes('twitter.com') || url.includes('x.com')
    return (
      <div
        ref={embedRef}
        className={`w-full mx-auto ${isYouTube ? 'max-w-4xl' : 'max-w-2xl'} ${isTwitter ? 'min-h-[200px]' : ''}`}
        style={{
          border: '1px solid #e1e8ed',
          borderRadius: '12px',
          padding: isTwitter ? '12px' : '0',
          backgroundColor: isTwitter ? 'white' : 'transparent',
        }}
        dangerouslySetInnerHTML={{ __html: embedHtml }}
      />
    )
  }

  return null
}

