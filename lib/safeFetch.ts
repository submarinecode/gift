import { lookup } from 'dns/promises'
import { isPrivateAddress, parsePublicHttpUrl } from '@/lib/utils'

function isIpLiteral(hostname: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.includes(':')
}

async function isPubliclyResolvable(url: URL): Promise<boolean> {
  if (isIpLiteral(url.hostname)) return !isPrivateAddress(url.hostname)
  try {
    const records = await lookup(url.hostname, { all: true, verbatim: true })
    if (records.length === 0) return false
    return records.every((record) => !isPrivateAddress(record.address))
  } catch {
    return false
  }
}

export async function safeFetch(input: string, init?: RequestInit): Promise<Response> {
  const visited = new Set<string>()
  let current = input

  for (let hop = 0; hop < 3; hop += 1) {
    const parsed = parsePublicHttpUrl(current)
    if (!parsed || !(await isPubliclyResolvable(parsed))) {
      throw new Error('URL is not allowed')
    }
    if (visited.has(parsed.href)) throw new Error('Redirect loop')
    visited.add(parsed.href)

    const response = await fetch(parsed.href, {
      ...init,
      redirect: 'manual',
      signal: AbortSignal.timeout(8000),
    })

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location')
      if (!location) throw new Error('Redirect missing location')
      current = new URL(location, parsed).href
      continue
    }

    return response
  }

  throw new Error('Too many redirects')
}

export async function readLimitedText(response: Response, maxBytes = 400_000): Promise<string> {
  const reader = response.body?.getReader()
  if (!reader) return ''
  const chunks: Uint8Array[] = []
  let total = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (!value) continue
    total += value.byteLength
    if (total > maxBytes) {
      await reader.cancel()
      break
    }
    chunks.push(value)
  }
  const merged = new Uint8Array(chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0))
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  return new TextDecoder().decode(merged)
}
