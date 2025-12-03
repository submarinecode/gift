import './globals.css'
import type { Metadata, Viewport } from 'next'

export const metadata: Metadata = {
  title: 'present',
  description: 'Send a daily gift of love',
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

