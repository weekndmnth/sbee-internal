import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: "Smarterise — Outil de Rapport d'Alertes SBEE",
  description:
    "Outil interne Smarterise pour la génération automatique de tableaux de synthèse d'alertes destinés au client SBEE (Société Béninoise d'Energie Electrique). Propulsé par l'IA Gemini.",
  keywords: ['Smarterise', 'SBEE', 'smart metering', 'alertes réseau', 'rapport', 'Bénin'],
  authors: [{ name: 'Smarterise Integrated Solutions' }],
  robots: 'noindex, nofollow',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className={inter.variable}>
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⚡</text></svg>" />
      </head>
      <body className="bg-brand-bg font-inter text-brand-textPrimary antialiased min-h-screen">
        {children}
      </body>
    </html>
  )
}
