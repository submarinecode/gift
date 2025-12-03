import { kv as vercelKV } from '@vercel/kv'

// Check if KV environment variables are present
// Vercel KV uses KV_REST_API_URL and KV_REST_API_TOKEN
const hasKV = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN)

// In production (Vercel), we should use KV, not memory fallback
const isProduction = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production'
const isLocalDev = !isProduction

let kv: typeof vercelKV | undefined

if (hasKV) {
  try {
    kv = vercelKV
  } catch (error) {
    console.error('Failed to initialize KV:', error)
    if (isProduction) {
      throw new Error('KV initialization failed in production. Please check your Vercel KV configuration.')
    }
  }
} else if (isProduction) {
  // In production without KV, we should fail loudly
  console.error('KV environment variables not found in production!')
  console.error('Required: KV_REST_API_URL and KV_REST_API_TOKEN')
  throw new Error('Vercel KV is not configured. Please set KV_REST_API_URL and KV_REST_API_TOKEN in your Vercel project settings.')
}

// Minimal in-memory fallback ONLY for local development
interface MemoryEntry {
  value: unknown
  expiresAt?: number // timestamp in milliseconds
}

const memory = new Map<string, MemoryEntry>()

function isExpired(entry: MemoryEntry): boolean {
  if (!entry.expiresAt) return false
  return Date.now() > entry.expiresAt
}

export async function kvSet<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
  if (kv) {
    try {
      if (ttlSeconds) {
        await kv.set(key, value, { ex: ttlSeconds })
      } else {
        await kv.set(key, value)
      }
      return
    } catch (error) {
      console.error('KV set failed:', error)
      if (isProduction) {
        throw error
      }
      // Only fall back to memory in local dev
      console.warn('Falling back to memory storage (local dev only)')
    }
  }
  
  // Only use memory fallback in local development
  if (!isLocalDev) {
    throw new Error('Storage unavailable: KV not configured and not in local development mode')
  }
  
  // Store in memory with expiration timestamp if TTL is provided
  const expiresAt = ttlSeconds ? Date.now() + (ttlSeconds * 1000) : undefined
  memory.set(key, { value, expiresAt })
}

export async function kvGet<T>(key: string): Promise<T | null> {
  if (kv) {
    try {
      return (await kv.get(key)) as T | null
    } catch (error) {
      console.error('KV get failed:', error)
      if (isProduction) {
        throw error
      }
      // Only fall back to memory in local dev
      console.warn('Falling back to memory storage (local dev only)')
    }
  }
  
  // Only use memory fallback in local development
  if (!isLocalDev) {
    return null
  }
  
  const entry = memory.get(key)
  if (!entry) return null
  
  // Check if expired and remove if so
  if (isExpired(entry)) {
    memory.delete(key)
    return null
  }
  
  return entry.value as T
}

export async function kvIncr(key: string) {
  if (kv) {
    try {
      return await kv.incr(key)
    } catch (error) {
      console.error('KV incr failed:', error)
      if (isProduction) {
        throw error
      }
      // Only fall back to memory in local dev
      console.warn('Falling back to memory storage (local dev only)')
    }
  }
  
  // Only use memory fallback in local development
  if (!isLocalDev) {
    throw new Error('Storage unavailable: KV not configured and not in local development mode')
  }
  
  const entry = memory.get(key)
  let currentValue = 0
  
  if (entry && !isExpired(entry)) {
    currentValue = Number(entry.value ?? 0)
  }
  
  const newValue = currentValue + 1
  memory.set(key, { value: newValue })
  return newValue
}

