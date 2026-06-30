import React from 'react'
import { Heart } from 'lucide-react'

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear()
  const landingUrl = import.meta.env.VITE_LANDING_URL || 'http://localhost:5000'

  return (
    <footer className="w-full bg-card/90 backdrop-blur-xl border-t border-border mt-auto py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="space-y-1">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <img src="/images/logo.webp" alt="Debian Day João Pessoa 2026" className="h-6 w-auto object-contain" />
              <span className="font-bold text-sm text-foreground">Debian Day João Pessoa 2026</span>
            </div>
            <p className="text-muted-foreground text-xs">
              Sistema de Check-in & Credenciamento Oficial
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
            <a 
              href={landingUrl} 
              className="hover:text-primary transition-colors"
            >
              Website Oficial
            </a>
            <a 
              href={`${landingUrl}/agenda`} 
              className="hover:text-primary transition-colors"
            >
              Programação
            </a>
            <a 
              href={`${landingUrl}/privacidade`} 
              className="hover:text-primary transition-colors"
            >
              Privacidade (LGPD)
            </a>
          </div>
        </div>

        <div className="border-t border-border mt-6 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>
            &copy; {currentYear} Comunidade Debian Brasil. Licenciado sob a{' '}
            <a 
              href="https://opensource.org/licenses/MIT" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-primary font-semibold hover:underline"
            >
              Licença MIT
            </a>.
          </p>
          <p className="flex items-center gap-1">
            Desenvolvido com <Heart className="w-3.5 h-3.5 text-primary fill-primary animate-pulse" /> para a comunidade Debian.
          </p>
        </div>
      </div>
    </footer>
  )
}
