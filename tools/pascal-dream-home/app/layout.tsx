import type { ReactNode } from 'react'
import { ClientBootstrap } from './client-bootstrap'
import './globals.css'

export const metadata = {
  title: 'Pascal Dream Home — design & preview',
  description:
    'Design a dream home, apartment, condo, or work/live space with Pascal 3D building models in the browser.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="text-slate-900 antialiased">
        <ClientBootstrap>{children}</ClientBootstrap>
      </body>
    </html>
  )
}
