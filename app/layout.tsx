import './globals.css'
import type { Metadata, Viewport } from 'next'

export const metadata: Metadata = {
  title: 'gift',
  description: 'Send a daily gift of love',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    title: 'gift',
    description: 'Send a daily gift of love',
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
    description: 'Send a daily gift of love',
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

