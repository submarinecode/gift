import { kv as vercelKV } from '@vercel/kv'

// Simple dev fallback if KV env vars are not present
const hasKV = !!(process.env.KV_URL || process.env.KV_REST_API_URL) && !!process.env.KV_REST_API_TOKEN

let kv: typeof vercelKV | undefined

if (hasKV) {
  try {
    kv = vercelKV
  } catch (error) {
    console.warn('Failed to initialize KV, using memory fallback:', error)
  }
}

// Minimal in-memory fallback to enable local dev without KV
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
      console.warn('KV set failed, falling back to memory:', error)
    }
  }
  
  // Store in memory with expiration timestamp if TTL is provided
  const expiresAt = ttlSeconds ? Date.now() + (ttlSeconds * 1000) : undefined
  memory.set(key, { value, expiresAt })
}

export async function kvGet<T>(key: string): Promise<T | null> {
  if (kv) {
    return (await kv.get(key)) as T | null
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
    return await kv.incr(key)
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

