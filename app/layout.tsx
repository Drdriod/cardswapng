import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: 'CardSwapNG — Convert Gift Cards to USDT',
  description: 'Nigeria\'s fastest and most trusted gift card to USDT conversion platform. Send value home instantly.',
  keywords: 'gift card, USDT, Nigeria, crypto, exchange, Amazon, iTunes, Steam',
  openGraph: {
    title: 'CardSwapNG',
    description: 'Convert gift cards to USDT instantly',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#141f18',
              color: '#e2ede8',
              border: '1px solid #1c2e22',
              borderRadius: '12px',
              fontFamily: 'Outfit, sans-serif',
            },
            success: { iconTheme: { primary: '#00e87a', secondary: '#000' } },
            error: { iconTheme: { primary: '#ff4444', secondary: '#fff' } },
          }}
        />
        {children}
      </body>
    </html>
  )
}
