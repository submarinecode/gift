/**
 * Normalizes a URL by adding https:// if needed
 * Validates that it's a website format (text + dot + TLD)
 */
export function normalizeUrl(url: string): string | null {
  if (!url || !url.trim()) {
    return null
  }

  const trimmed = url.trim()

  // If it already has a protocol, return as-is
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed
  }

  // Check if it looks like a domain: has text, then a dot, then a TLD
  // TLD should be at least 2 characters (like .com, .org, etc.)
  // Pattern: text (letters/numbers/hyphens) + dot + TLD (2+ letters) + optional path
  const domainPattern = /^[a-zA-Z0-9][a-zA-Z0-9.-]*\.[a-zA-Z]{2,}(\/.*)?$/
  
  if (domainPattern.test(trimmed)) {
    return `https://${trimmed}`
  }

  // If it doesn't match the pattern, return null (invalid)
  return null
}

