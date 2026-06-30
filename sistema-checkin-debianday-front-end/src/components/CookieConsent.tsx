import { useState, useEffect } from 'react'
import { Cookie } from 'lucide-react'

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Check if user has already given cookie consent
    const consent = localStorage.getItem('ddjp-cookie-consent')
    if (!consent) {
      // Delay display slightly for premium feeling
      const timer = setTimeout(() => {
        setShowBanner(true)
        // trigger animation in the next tick
        setTimeout(() => setVisible(true), 50)
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem('ddjp-cookie-consent', 'accepted')
    setVisible(false)
    setTimeout(() => setShowBanner(false), 300)
  }

  const handleDecline = () => {
    localStorage.setItem('ddjp-cookie-consent', 'declined')
    setVisible(false)
    setTimeout(() => setShowBanner(false), 300)
  }

  if (!showBanner) return null

  return (
    <div
      className={`fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-[100] bg-card border border-border rounded-2xl shadow-2xl p-5 md:p-6 transition-all duration-350 ease-out ${
        visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'
      }`}
    >
      <div className="flex items-start gap-4">
        <div className="p-3 bg-primary/10 border border-primary/20 rounded-xl text-primary flex-shrink-0">
          <Cookie className="w-6 h-6 animate-pulse text-primary" />
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-foreground text-sm md:text-base">
            Nós respeitamos sua privacidade!
          </h4>
          <p className="text-muted-foreground text-xs leading-relaxed">
            Utilizamos cookies técnicos essenciais para manter você logado nas áreas administrativas e cookies estatísticos anônimos para entender o fluxo de acessos. Seus dados cadastrais estão assegurados pela nossa{' '}
            <a
              href={`${import.meta.env.VITE_LANDING_URL || 'http://localhost:5000'}/privacidade`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary font-semibold hover:underline"
            >
              Política de Privacidade
            </a>{' '}
            em conformidade com a LGPD.
          </p>

          <div className="flex gap-2 pt-2">
            <button
              onClick={handleDecline}
              className="flex-1 py-2 border border-border hover:bg-muted text-muted-foreground text-xs font-bold rounded-lg transition cursor-pointer"
            >
              Recusar
            </button>
            <button
              onClick={handleAccept}
              className="flex-1 py-2 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold rounded-lg transition shadow-md cursor-pointer text-center"
            >
              Aceitar Cookies
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
