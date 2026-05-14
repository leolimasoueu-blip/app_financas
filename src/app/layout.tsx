import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Finanças Pessoais',
  description: 'Controle suas finanças pessoais com facilidade',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-background antialiased">{children}</body>
    </html>
  )
}
