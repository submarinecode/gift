const HEX_COLOR = /^#[0-9a-fA-F]{6}$/
export const MAX_STORED_CHARS = 2_500_000

export function isHexColor(value: string): boolean {
  return HEX_COLOR.test(value)
}

export function isImageDataUrl(value: string): boolean {
  return value.length <= MAX_STORED_CHARS && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(value)
}

export function isAudioDataUrl(value: string): boolean {
  return value.length <= MAX_STORED_CHARS && /^data:audio\/(webm|mpeg|mp3|mp4|ogg|wav|x-wav);base64,/i.test(value)
}

export function isPrivateAddress(address: string): boolean {
  const raw = address.toLowerCase()
  if (raw === '::1' || raw === '::') return true
  const mapped = raw.startsWith('::ffff:') ? raw.slice('::ffff:'.length) : raw
  if (mapped.includes(':')) {
    return mapped.startsWith('fc') || mapped.startsWith('fd') || mapped.startsWith('fe80')
  }
  const parts = mapped.split('.').map((part) => Number(part))
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return false
  }
  const [a, b] = parts
  if (a === 0 || a === 10 || a === 127) return true
  if (a === 169 && b === 254) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 168) return true
  if (a === 100 && b >= 64 && b <= 127) return true
  if (a >= 224) return true
  return false
}

function isBlockedHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '')
  if (!host) return true
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === '0.0.0.0' ||
    host === 'metadata.google.internal'
  ) {
    return true
  }
  if (isPrivateAddress(host)) return true
  return false
}

export function parsePublicHttpUrl(input: string): URL | null {
  let url: URL
  try {
    url = new URL(input)
  } catch {
    return null
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
  if (url.username || url.password) return null
  if (isBlockedHostname(url.hostname)) return null
  return url
}

function toHttpsIfDomain(value: string): string | null {
  const domainPattern = /^[a-zA-Z0-9][a-zA-Z0-9.-]*\.[a-zA-Z]{2,}(\/.*)?$/
  if (!domainPattern.test(value)) return null
  return `https://${value}`
}

/** Accepts a full URL or a bare domain and returns an https URL when it is safe to store. */
export function normalizeUrl(url: string): string | null {
  if (!url || !url.trim()) return null
  const trimmed = url.trim()
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : toHttpsIfDomain(trimmed)
  if (!candidate) return null
  const parsed = parsePublicHttpUrl(candidate)
  return parsed ? parsed.toString() : null
}

const ALLOWED_FRAME_HOSTS = [
  'www.youtube.com',
  'www.youtube-nocookie.com',
  'player.vimeo.com',
  'www.instagram.com',
  'www.tiktok.com',
]

export function isAllowedFrameSrc(src: string): boolean {
  const parsed = parsePublicHttpUrl(src)
  if (!parsed) return false
  return ALLOWED_FRAME_HOSTS.includes(parsed.hostname)
}

export function sanitizeEmbedHtml(html: string): string {
  let out = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<(object|embed|link|meta|base|form)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(object|embed|link|meta|base|form)\b[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')

  out = out.replace(/<iframe\b([^>]*)><\/iframe>|<iframe\b([^>]*)\/?>/gi, (_match, attrsA: string, attrsB: string) => {
    const attrs = attrsA || attrsB || ''
    const srcMatch = attrs.match(/\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i)
    const src = srcMatch?.[1] || srcMatch?.[2] || ''
    if (!isAllowedFrameSrc(src)) return ''
    const safeSrc = src.replace(/"/g, '%22')
    return `<iframe src="${safeSrc}" title="Embedded content" style="width:100%;min-height:360px;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
  })

  return out
}
