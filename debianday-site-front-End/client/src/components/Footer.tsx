import { Mail, MapPin, Phone, Calendar, Instagram, Linkedin, Send } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Footer() {
  const { t, language } = useLanguage();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div>
            <div className="mb-4">
              <img src="/images/logo.webp" alt="Debian Day João Pessoa 2026" className="h-12 w-auto object-contain bg-white/5 p-1 rounded" width={137} height={48} />
            </div>
            <p className="text-gray-400 text-sm">
              {language === 'en-US'
                ? 'Celebrating the Debian Project anniversary with talks, workshops, and great networking.'
                : 'Celebrando o aniversário do Projeto Debian com palestras, workshops e muito networking.'}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="font-semibold mb-4">{t('footer.quickLinks')}</h5>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a href="#home" className="hover:text-red-500 transition-colors">
                  {t('nav.home')}
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-red-500 transition-colors">
                  {language === 'en-US' ? 'About' : 'Sobre o Evento'}
                </a>
              </li>
              <li>
                <a href="/agenda" className="hover:text-red-500 transition-colors">
                  {t('nav.agenda')}
                </a>
              </li>
              <li>
                <a href="#registration" className="hover:text-red-500 transition-colors">
                  {t('nav.register')}
                </a>
              </li>
              <li>
                <a href="/privacidade" className="hover:text-red-500 transition-colors">
                  {t('footer.policy')}
                </a>
              </li>
            </ul>
          </div>

          {/* Event Info */}
          <div>
            <h5 className="font-semibold mb-4">{language === 'en-US' ? 'Event' : 'Evento'}</h5>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start gap-2">
                <MapPin size={16} className="mt-1 flex-shrink-0 text-red-500" />
                <span>UNIESP Centro Universitário<br />João Pessoa - PB</span>
              </li>
              <li className="flex items-start gap-2">
                <Calendar size={16} className="mt-1 flex-shrink-0 text-red-500" />
                <span>{language === 'en-US' ? 'August 14 and 15, 2026' : '14 e 15 de agosto de 2026'}</span>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h5 className="font-semibold mb-4">{language === 'en-US' ? 'Social Media' : 'Redes Sociais'}</h5>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a
                  href="https://www.instagram.com/debiandayjp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-red-500 transition-colors flex items-center gap-2"
                >
                  <Instagram size={16} className="text-red-500" />
                  <span>Instagram (@debiandayjp)</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/company/debiandayjp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-red-500 transition-colors flex items-center gap-2"
                >
                  <Linkedin size={16} className="text-red-500" />
                  <span>LinkedIn (debiandayjp)</span>
                </a>
              </li>
              <li>
                <a
                  href="https://t.me/debianpb"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-red-500 transition-colors flex items-center gap-2"
                >
                  <Send size={16} className="text-red-500" />
                  <span>Telegram (debianpb)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-400">
            <p>{language === 'en-US' ? '© 2026 Debian Day João Pessoa. Free Software always!' : '© 2026 Debian Day João Pessoa. Software Livre sempre!'}</p>
            <p>{language === 'en-US' ? 'celebrating 33 Years of Debian' : 'celebrando 33 Anos do Debian'}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
