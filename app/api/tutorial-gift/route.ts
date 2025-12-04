import { NextRequest, NextResponse } from 'next/server'
import { kvGet, kvSet } from '@/lib/kv'
import { Gift } from '@/lib/types'

const TUTORIAL_GIFT_ID = 'tutorial-gift'

export async function GET(req: NextRequest) {
  try {
    // Check if tutorial gift already exists
    let tutorialGift = await kvGet<Gift>(`gift:${TUTORIAL_GIFT_ID}`)
    
    if (!tutorialGift) {
      // Create the tutorial gift
      const now = new Date()
      const tutorialText = `Welcome to gift! 🎁

Here's how to use this site:

1. Click "wrap a gift" on the home page
2. Add your message, image, or both
3. Customize the wrapper and ribbon colors
4. Share the link with someone special
5. They'll see an animated unwrapping experience!

You can also:
• Add YouTube links to embed videos
• Create puzzles (hangman, wordle, crosswords, riddles)
• Add a passcode to lock your gift
• Choose when your gift expires

Have fun sending gifts! 💝`

      tutorialGift = {
        id: TUTORIAL_GIFT_ID,
        content: '',
        contentType: 'text',
        text: tutorialText,
        wrapperColor: '#CC5500',
        ribbonColor: '#FFD700',
        createdAt: now.toISOString(),
        expiresAt: null,
        expirationType: 'permanent',
        openedAt: null,
        opened: false,
        thanks: 0,
      }
      
      // Store the tutorial gift (no expiration)
      await kvSet(`gift:${TUTORIAL_GIFT_ID}`, tutorialGift)
    }
    
    // Get the origin for the URL
    const origin = req.headers.get('origin') || req.nextUrl.origin || 'http://localhost:3000'
    const url = `${origin}/gift/${TUTORIAL_GIFT_ID}`
    
    return NextResponse.json({ id: TUTORIAL_GIFT_ID, url })
  } catch (error) {
    console.error('Error getting tutorial gift:', error)
    return NextResponse.json({ error: 'Failed to get tutorial gift' }, { status: 500 })
  }
}

