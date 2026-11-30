import Logo from '@/components/Logo'

export default function BlogPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="glass max-w-3xl w-full rounded-3xl p-6 sm:p-8">
        <div className="mb-6 sm:mb-8">
          <Logo />
        </div>
        
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 sm:mb-8 text-center text-[var(--present-orange)]">What is gift?</h1>
        
        <div className="space-y-6 text-neutral-700 text-base sm:text-lg leading-relaxed">
          <p>
            Giving and receiving presents is really fun. There are no social media apps where you give presents to your friends. Snapchat has snaps? But, a present does not have a counter on it that tracks how many presents you have given and received. I made gift so that people can send presents to their friends and family to each other simply because it is fun. I hope it is somewhat ready for the holiday season this year. Send a meme to your friend, a love letter to your crush, or a thank you note to your grandma for the hand-knit mittens.
          </p>
          
          <p>
            I will add more features soon, but for now, enjoy the simple gift-giving experience. This was inspired by opening two different digital gifts, one on the 3DS that you open every time you download a new game, and one on the PS5 that you open once a year when you get a new game, and the other on Cursor IDE where you click a gift icon to download the newest update. I thought it would be fun to have a digital gift that you can open every time you want to give a present to someone. 
          </p>
        </div>
      </div>
    </div>
  )
}

