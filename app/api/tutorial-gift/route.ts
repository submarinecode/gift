import { NextRequest, NextResponse } from 'next/server'
import { kvSet, StorageError } from '@/lib/kv'
import { Gift } from '@/lib/types'

export const dynamic = 'force-dynamic'

const TUTORIAL_GIFT_ID = 'tutorial-gift'

const TUTORIAL_TEXT = `Welcome to gift!

Here's how to use this site:

1. Click "wrap a gift" on the home page
2. Add your message, image, voice note, or a link
3. Customize the wrapper and ribbon colors
4. Share the link with someone special
5. They'll see an animated unwrapping experience

You can also:
• Add links to videos, posts, and articles
• Create puzzles (hangman, wordle, and riddles)
• Add a passcode to lock your gift
• Choose when your gift expires

Have fun sending gifts!`

export async function GET(req: NextRequest) {
  try {
    const now = new Date()
    const tutorialGift: Gift = {
      id: TUTORIAL_GIFT_ID,
      content: TUTORIAL_TEXT,
      contentType: 'text',
      text: TUTORIAL_TEXT,
      wrapperColor: '#CC5500',
      ribbonColor: '#FFD700',
      createdAt: now.toISOString(),
      expiresAt: null,
      expirationType: 'permanent',
      openedAt: null,
      opened: false,
      thanks: 0,
    }

    await kvSet(`gift:${TUTORIAL_GIFT_ID}`, tutorialGift)

    const origin = req.nextUrl.origin || 'http://localhost:3000'
    return NextResponse.json({ id: TUTORIAL_GIFT_ID, url: `${origin}/gift/${TUTORIAL_GIFT_ID}` })
  } catch (error) {
    console.error('Error getting tutorial gift:', error)
    const status = error instanceof StorageError ? 503 : 500
    return NextResponse.json({ error: 'Failed to prepare the tutorial gift' }, { status })
  }
}
