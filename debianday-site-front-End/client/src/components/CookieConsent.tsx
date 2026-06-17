import { useState, useEffect } from 'react';
import { ShieldAlert, Cookie } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if user has already given cookie consent
    const consent = localStorage.getItem('ddjp-cookie-consent');
    if (!consent) {
      // Delay display slightly for premium feeling
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('ddjp-cookie-consent', 'accepted');
    setShowBanner(false);
    // Trigger custom event so other components know cookies are allowed
    window.dispatchEvent(new Event('cookie-consent-updated'));
  };

  const handleDecline = () => {
    localStorage.setItem('ddjp-cookie-consent', 'declined');
    setShowBanner(false);
    window.dispatchEvent(new Event('cookie-consent-updated'));
  };

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-[100] bg-white border border-gray-200 rounded-2xl shadow-xl p-5 md:p-6"
        >
          <div className="flex items-start gap-4">
            <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 flex-shrink-0">
              <Cookie className="w-6 h-6 animate-pulse" />
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-gray-900 text-sm md:text-base flex items-center gap-1.5">
                Nós respeitamos sua privacidade!
              </h4>
              <p className="text-gray-500 text-xs leading-relaxed">
                Utilizamos cookies técnicos essenciais para manter você logado nas áreas administrativas e cookies estatísticos anônimos para entender o fluxo de acessos. Seus dados cadastrais estão assegurados pela nossa <a href="/privacidade" className="text-red-600 font-semibold hover:underline">Política de Privacidade</a> em conformidade com a LGPD.
              </p>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleDecline}
                  className="flex-1 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                >
                  Recusar
                </button>
                <button
                  onClick={handleAccept}
                  className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-all shadow-md shadow-red-600/10 cursor-pointer text-center"
                >
                  Aceitar Cookies
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
