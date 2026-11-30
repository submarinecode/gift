import './globals.css'
import type { Metadata, Viewport } from 'next'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000'),
  title: 'gift',
  description: 'Send digital gifts!',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    title: 'gift',
    description: 'Send digital gifts!',
    type: 'website',
    images: [
      {
        url: '/image.png',
        width: 1200,
        height: 631,
        alt: 'gift',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'gift',
    description: 'Send digital gifts!',
    images: ['/image.png'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <main className="relative min-h-screen">
          {children}
        </main>
      </body>
    </html>
  )
}

