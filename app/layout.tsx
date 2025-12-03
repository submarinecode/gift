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
        url: '/icon.svg',
        width: 100,
        height: 100,
        alt: 'gift',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'gift',
    description: 'Send a daily gift of love',
    images: ['/icon.svg'],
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
        <div className="fixed inset-0 bokeh pointer-events-none" />
        <main className="relative min-h-screen">
          {children}
        </main>
      </body>
    </html>
  )
}

