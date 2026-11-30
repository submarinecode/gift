import { kv as vercelKV } from '@vercel/kv'

export class StorageError extends Error {
  constructor(message = 'Gift storage is unavailable.') {
    super(message)
    this.name = 'StorageError'
  }
}

// Vercel sets VERCEL=1 in production and preview runtimes.
// NODE_ENV is also "production" during `next build` and local `next start`,
// so it must not be used to decide whether storage is required.
const isVercelRuntime = process.env.VERCEL === '1'
const allowMemory = !isVercelRuntime

const hasKV = Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN)
const kv = hasKV ? vercelKV : undefined

interface MemoryEntry {
  value: unknown
  expiresAt?: number
}

const memory = new Map<string, MemoryEntry>()

function isExpired(entry: MemoryEntry): boolean {
  if (!entry.expiresAt) return false
  return Date.now() > entry.expiresAt
}

function unavailable(): never {
  throw new StorageError(
    hasKV
      ? 'Gift storage is unavailable.'
      : 'Gift storage is not configured. Set KV_REST_API_URL and KV_REST_API_TOKEN.'
  )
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
      if (!allowMemory) unavailable()
    }
  } else if (!allowMemory) {
    unavailable()
  }

  const expiresAt = ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined
  memory.set(key, { value, expiresAt })
}

export async function kvGet<T>(key: string): Promise<T | null> {
  if (kv) {
    try {
      return (await kv.get(key)) as T | null
    } catch (error) {
      console.error('KV get failed:', error)
      if (!allowMemory) unavailable()
    }
  } else if (!allowMemory) {
    unavailable()
  }

  const entry = memory.get(key)
  if (!entry) return null
  if (isExpired(entry)) {
    memory.delete(key)
    return null
  }
  return entry.value as T
}

export async function kvIncr(key: string): Promise<number> {
  if (kv) {
    try {
      return await kv.incr(key)
    } catch (error) {
      console.error('KV incr failed:', error)
      if (!allowMemory) unavailable()
    }
  } else if (!allowMemory) {
    unavailable()
  }

  const entry = memory.get(key)
  const currentValue = entry && !isExpired(entry) ? Number(entry.value ?? 0) : 0
  const newValue = currentValue + 1
  memory.set(key, { value: newValue })
  return newValue
}
