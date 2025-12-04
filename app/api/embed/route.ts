import { NextRequest, NextResponse } from 'next/server'

// oEmbed endpoints for common platforms
const OEMBED_PROVIDERS: Record<string, string> = {
  'twitter.com': 'https://publish.twitter.com/oembed',
  'x.com': 'https://publish.twitter.com/oembed',
  'youtube.com': 'https://www.youtube.com/oembed',
  'youtu.be': 'https://www.youtube.com/oembed',
  // Instagram oEmbed requires authentication, so we'll use iframe fallback
  // 'instagram.com': 'https://api.instagram.com/oembed',
  'tiktok.com': 'https://www.tiktok.com/oembed',
  'vimeo.com': 'https://vimeo.com/api/oembed.json',
}

function detectPlatform(url: string): string | null {
  try {
    const hostname = new URL(url).hostname.replace('www.', '')
    for (const [domain, endpoint] of Object.entries(OEMBED_PROVIDERS)) {
      if (hostname.includes(domain)) {
        return endpoint
      }
    }
    return null
  } catch {
    return null
  }
}

function getEmbedUrl(url: string, endpoint: string): string {
  const params = new URLSearchParams()
  
  if (endpoint.includes('twitter.com') || endpoint.includes('x.com')) {
    params.append('url', url)
    params.append('omit_script', 'true')
  } else if (endpoint.includes('youtube.com')) {
    // Extract video ID from various YouTube URL formats
    const videoIdMatch = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)
    if (videoIdMatch) {
      params.append('url', `https://www.youtube.com/watch?v=${videoIdMatch[1]}`)
    } else {
      params.append('url', url)
    }
    params.append('format', 'json')
    params.append('maxwidth', '800')
    params.append('maxheight', '600')
  } else if (endpoint.includes('instagram.com')) {
    params.append('url', url)
    params.append('omitscript', 'true')
  } else if (endpoint.includes('tiktok.com')) {
    params.append('url', url)
  } else if (endpoint.includes('vimeo.com')) {
    params.append('url', url)
    params.append('format', 'json')
  } else {
    params.append('url', url)
  }

  return `${endpoint}?${params.toString()}`
}

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams
  const url = searchParams.get('url')

  if (!url) {
    return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 })
  }

  try {
    // Validate URL
    new URL(url)
  } catch {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 })
  }

  // Handle Instagram specifically (requires iframe embed)
  try {
    const urlObj = new URL(url)
    if (urlObj.hostname.includes('instagram.com')) {
      // Extract Instagram post ID from URL
      const postMatch = url.match(/instagram\.com\/p\/([^\/\?]+)/) || url.match(/instagram\.com\/reel\/([^\/\?]+)/)
      if (postMatch) {
        const embedUrl = `https://www.instagram.com/p/${postMatch[1]}/embed/`
        return NextResponse.json({
          html: `<iframe src="${embedUrl}" style="width: 100%; min-height: 500px; border: none; border-radius: 12px;" scrolling="no" allowtransparency="true"></iframe>`,
        })
      }
    }
  } catch {
    // Continue to oEmbed detection
  }

  const endpoint = detectPlatform(url)

  if (!endpoint) {
    // For non-oEmbed platforms, return a simple iframe or link preview
    return NextResponse.json({
      html: `<iframe src="${url}" style="width: 100%; min-height: 400px; border: none; border-radius: 12px;" sandbox="allow-same-origin allow-scripts allow-popups allow-forms"></iframe>`,
    })
  }

  try {
    const embedUrl = getEmbedUrl(url, endpoint)
    const response = await fetch(embedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; GiftApp/1.0)',
      },
    })

    if (!response.ok) {
      throw new Error(`oEmbed API returned ${response.status}`)
    }

    const data = await response.json()

    if (data.html) {
      // Clean up the HTML to make it safe
      let html = data.html
      
      // For Twitter/X, wrap in a container
      if (endpoint.includes('twitter.com') || endpoint.includes('x.com')) {
        html = `<div class="twitter-embed" style="max-width: 100%; margin: 0 auto;">${html}</div>`
      }
      
      // For YouTube, make iframes responsive and larger
      if (endpoint.includes('youtube.com')) {
        // Extract iframe src
        const iframeMatch = html.match(/<iframe[^>]+src="([^"]+)"[^>]*>/)
        if (iframeMatch) {
          const iframeSrc = iframeMatch[1]
          // Create responsive YouTube embed
          html = `<div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; overflow: hidden; max-width: 800px; margin: 0 auto; border-radius: 12px;">
            <iframe 
              src="${iframeSrc}" 
              style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none;" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowfullscreen>
            </iframe>
          </div>`
        }
      }

      return NextResponse.json({ html })
    } else {
      return NextResponse.json({ error: 'No embed HTML returned' }, { status: 404 })
    }
  } catch (error) {
    console.error('Error fetching oEmbed:', error)
    // Fallback to iframe
    return NextResponse.json({
      html: `<iframe src="${url}" style="width: 100%; min-height: 400px; border: none; border-radius: 12px;" sandbox="allow-same-origin allow-scripts allow-popups allow-forms"></iframe>`,
    })
  }
}

