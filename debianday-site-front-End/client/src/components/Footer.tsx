import { Mail, MapPin, Phone, Calendar, Instagram, Linkedin, Send } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div>
            <div className="mb-4">
              <img src="/images/logo.webp" alt="Debian Day João Pessoa 2026" className="h-12 w-auto object-contain bg-white/5 p-1 rounded" width={137} height={48} />
            </div>
            <p className="text-gray-400 text-sm">
              Celebrando o aniversário do Projeto Debian com palestras, workshops e muito networking.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="font-semibold mb-4">Links Rápidos</h5>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a href="#home" className="hover:text-red-500 transition-colors">
                  Início
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-red-500 transition-colors">
                  Sobre o Evento
                </a>
              </li>
              <li>
                <a href="#schedule" className="hover:text-red-500 transition-colors">
                  Programação
                </a>
              </li>
              <li>
                <a href="#registration" className="hover:text-red-500 transition-colors">
                  Inscrição
                </a>
              </li>
              <li>
                <a href="/privacidade" className="hover:text-red-500 transition-colors">
                  Política de Privacidade
                </a>
              </li>
            </ul>
          </div>

          {/* Event Info */}
          <div>
            <h5 className="font-semibold mb-4">Evento</h5>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start gap-2">
                <MapPin size={16} className="mt-1 flex-shrink-0 text-red-500" />
                <span>UNIESP Centro Universitário<br />João Pessoa - PB</span>
              </li>
              <li className="flex items-start gap-2">
                <Calendar size={16} className="mt-1 flex-shrink-0 text-red-500" />
                <span>14 e 15 de agosto de 2026</span>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h5 className="font-semibold mb-4">Redes Sociais</h5>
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
            <p>© 2026 Debian Day João Pessoa. Software Livre sempre!</p>
            <p>celebrando 33 Anos do Debian</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
