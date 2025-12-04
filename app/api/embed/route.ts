import { NextRequest, NextResponse } from 'next/server'

// Helper function to escape HTML entities
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }
  return text.replace(/[&<>"']/g, (m) => map[m])
}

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
    // For non-oEmbed platforms (like news articles), create a simple link preview card
    try {
      // Fetch the page to get Open Graph meta tags
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
        },
        redirect: 'follow',
      })
      
      if (response.ok) {
        const contentType = response.headers.get('content-type') || ''
        // Only process if it's HTML
        if (contentType.includes('text/html')) {
          try {
            const html = await response.text()
          
            // Extract head section for faster processing (meta tags are usually in head)
            const headMatch = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i)
            const searchHtml = headMatch ? headMatch[1] : html.substring(0, 50000) // Limit to first 50KB if no head
        
        // Simple function to extract content attribute from meta tags
        const extractMetaContent = (html: string, property?: string, name?: string): string | null => {
          // Create pattern to match meta tag with property or name
          let tagPattern = '<meta'
          if (property) {
            tagPattern += `[^>]*property=["']${property.replace(/:/g, '\\:')}["']`
          }
          if (name) {
            tagPattern += `[^>]*name=["']${name}["']`
          }
          tagPattern += '[^>]*>'
          
          // Find the meta tag
          const tagMatch = html.match(new RegExp(tagPattern, 'i'))
          if (tagMatch) {
            // Extract content attribute from the matched tag
            const contentMatch = tagMatch[0].match(/content=["']([^"']+)["']/i)
            if (contentMatch && contentMatch[1]) {
              return contentMatch[1]
            }
          }
          
          // Try reverse order (content before property/name)
          if (property) {
            const reversePattern = `<meta[^>]*content=["']([^"']+)["'][^>]*property=["']${property.replace(/:/g, '\\:')}["']`
            const reverseMatch = html.match(new RegExp(reversePattern, 'i'))
            if (reverseMatch && reverseMatch[1]) {
              return reverseMatch[1]
            }
          }
          
          if (name) {
            const reversePattern = `<meta[^>]*content=["']([^"']+)["'][^>]*name=["']${name}["']`
            const reverseMatch = html.match(new RegExp(reversePattern, 'i'))
            if (reverseMatch && reverseMatch[1]) {
              return reverseMatch[1]
            }
          }
          
          return null
        }
        
        // Extract meta tags
        const ogTitle = extractMetaContent(searchHtml, 'og:title') || 
                       searchHtml.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() || null
        const ogDescription = extractMetaContent(searchHtml, 'og:description') || 
                            extractMetaContent(searchHtml, undefined, 'description') || null
        const ogImage = extractMetaContent(searchHtml, 'og:image:secure_url') ||
                       extractMetaContent(searchHtml, 'og:image') ||
                       extractMetaContent(searchHtml, undefined, 'twitter:image') || null
        
        // Helper to decode HTML entities
        const decodeHtmlEntity = (str: string): string => {
          return str
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#039;/g, "'")
            .replace(/&#39;/g, "'")
            .replace(/&nbsp;/g, ' ')
            .replace(/&apos;/g, "'")
        }
        
        // Decode HTML entities and URL encoding
        let title = ogTitle ? decodeHtmlEntity(ogTitle.trim()) : null
        let description = ogDescription ? decodeHtmlEntity(ogDescription.trim()) : null
        let image = ogImage ? decodeHtmlEntity(ogImage.trim()) : null
        
        // Try URL decoding if needed
        if (title) {
          try {
            title = decodeURIComponent(title)
          } catch {
            // Keep original if decoding fails
          }
        }
        if (description) {
          try {
            description = decodeURIComponent(description)
          } catch {
            // Keep original if decoding fails
          }
        }
        if (image) {
          try {
            image = decodeURIComponent(image)
          } catch {
            // Keep original if decoding fails
          }
        }
        
        // Convert relative image URLs to absolute URLs
        if (image) {
          try {
            // Decode URL-encoded characters
            image = decodeURIComponent(image)
          } catch {
            // If decoding fails, continue with original
          }
          
          try {
            // If it's already an absolute URL, this will work
            new URL(image)
          } catch {
            // It's a relative URL, convert to absolute
            try {
              const baseUrl = new URL(url)
              // Handle protocol-relative URLs (//example.com/image.jpg)
              if (image.startsWith('//')) {
                image = `${baseUrl.protocol}${image}`
              } else {
                image = new URL(image, baseUrl.origin).href
              }
            } catch {
              // If conversion fails, try prepending the origin
              try {
                const baseUrl = new URL(url)
                image = image.startsWith('/') ? `${baseUrl.origin}${image}` : `${baseUrl.origin}/${image}`
              } catch {
                image = null
              }
            }
          }
        }
        
        // Create a simple card preview
        const urlObj = new URL(url)
        const domain = escapeHtml(urlObj.hostname.replace('www.', ''))
        const escapedUrl = escapeHtml(url)
        const escapedTitle = title ? escapeHtml(title) : null
        const escapedDescription = description ? escapeHtml(description) : null
        const escapedImage = image ? escapeHtml(image) : null
        
        let cardHtml = `<a href="${escapedUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none; display: block; border: 1px solid #e1e8ed; border-radius: 12px; overflow: hidden; max-width: 550px; margin: 0 auto; background: white; transition: background-color 0.2s;" onmouseover="this.style.backgroundColor='#f7f9fa'" onmouseout="this.style.backgroundColor='white'">`
        
        if (escapedImage) {
          cardHtml += `<div style="width: 100%; height: 0; padding-bottom: 52.5%; background: #f7f9fa; position: relative; overflow: hidden;">
            <img src="${escapedImage}" alt="${escapedTitle || ''}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover;" onerror="this.style.display='none';" />
          </div>`
        }
        
        cardHtml += `<div style="padding: 12px;">
          <div style="font-size: 15px; font-weight: bold; color: #14171a; margin-bottom: 4px; line-height: 1.3;">
            ${escapedTitle || escapedUrl}
          </div>`
        
        if (escapedDescription) {
          const truncatedDesc = escapedDescription.length > 200 ? escapedDescription.substring(0, 200) + '...' : escapedDescription
          cardHtml += `<div style="font-size: 15px; color: #657786; line-height: 1.4; margin-bottom: 8px;">
            ${truncatedDesc}
          </div>`
        }
        
        cardHtml += `<div style="font-size: 13px; color: #657786;">
            ${domain}
          </div>
        </div>
        </a>`
        
            return NextResponse.json({ html: cardHtml })
          } catch (parseError) {
            console.error('Error parsing HTML:', parseError)
            // Continue to fallback
          }
        }
      }
    } catch (error) {
      console.error('Error fetching page for preview:', error)
      // Continue to fallback
    }
    
    // Fallback: simple link card without fetching
    try {
      const urlObj = new URL(url)
      const domain = escapeHtml(urlObj.hostname.replace('www.', ''))
      const escapedUrl = escapeHtml(url)
      const cardHtml = `<a href="${escapedUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none; display: block; border: 1px solid #e1e8ed; border-radius: 12px; padding: 12px; max-width: 550px; margin: 0 auto; background: white; transition: background-color 0.2s;" onmouseover="this.style.backgroundColor='#f7f9fa'" onmouseout="this.style.backgroundColor='white'">
        <div style="font-size: 15px; font-weight: bold; color: #14171a; margin-bottom: 4px; word-break: break-all;">
          ${escapedUrl}
        </div>
        <div style="font-size: 13px; color: #657786;">
          ${domain}
        </div>
      </a>`
      return NextResponse.json({ html: cardHtml })
    } catch {
      // Final fallback
      const escapedUrl = escapeHtml(url)
      return NextResponse.json({
        html: `<a href="${escapedUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none; display: block; border: 1px solid #e1e8ed; border-radius: 12px; padding: 12px; max-width: 550px; margin: 0 auto; background: white; transition: background-color 0.2s;" onmouseover="this.style.backgroundColor='#f7f9fa'" onmouseout="this.style.backgroundColor='white'">
          <div style="color: #1da1f2; word-break: break-all;">${escapedUrl}</div>
        </a>`,
      })
    }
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
    // Fallback to simple link card
    try {
      const urlObj = new URL(url)
      const domain = escapeHtml(urlObj.hostname.replace('www.', ''))
      const escapedUrl = escapeHtml(url)
      const cardHtml = `<a href="${escapedUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none; display: block; border: 1px solid #e1e8ed; border-radius: 12px; padding: 12px; max-width: 550px; margin: 0 auto; background: white; transition: background-color 0.2s;" onmouseover="this.style.backgroundColor='#f7f9fa'" onmouseout="this.style.backgroundColor='white'">
        <div style="font-size: 15px; font-weight: bold; color: #14171a; margin-bottom: 4px; word-break: break-all;">
          ${escapedUrl}
        </div>
        <div style="font-size: 13px; color: #657786;">
          ${domain}
        </div>
      </a>`
      return NextResponse.json({ html: cardHtml })
    } catch {
      const escapedUrl = escapeHtml(url)
      return NextResponse.json({
        html: `<a href="${escapedUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none; display: block; border: 1px solid #e1e8ed; border-radius: 12px; padding: 12px; max-width: 550px; margin: 0 auto; background: white; transition: background-color 0.2s;" onmouseover="this.style.backgroundColor='#f7f9fa'" onmouseout="this.style.backgroundColor='white'">
          <div style="color: #1da1f2; word-break: break-all;">${escapedUrl}</div>
        </a>`,
      })
    }
  }
}

