import { Calendar, Clock, MapPin, Tag } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function EventDetails() {
  const { language } = useLanguage();

  return (
    <section id="event-details" className="py-16 md:py-24 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-950 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl md:text-5xl font-bold mb-12 text-center text-gray-900 dark:text-white">
          {language === 'en-US' ? 'Event Venue' : 'Local do Evento'}
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Event Info Cards */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-md hover:shadow-lg dark:hover:shadow-black/30 transition-shadow duration-300 border-l-4 border-red-600 dark:border-red-550 border border-transparent dark:border-slate-850">
              <div className="flex items-start gap-4">
                <Calendar className="w-8 h-8 text-red-600 dark:text-red-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-lg mb-1 text-gray-900 dark:text-white">
                    {language === 'en-US' ? 'Date' : 'Data'}
                  </h3>
                  <p className="text-gray-700 dark:text-slate-300">
                    {language === 'en-US' ? 'August 14 and 15, 2026' : '14 e 15 de agosto de 2026'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-md hover:shadow-lg dark:hover:shadow-black/30 transition-shadow duration-300 border-l-4 border-red-600 dark:border-red-550 border border-transparent dark:border-slate-850">
              <div className="flex items-start gap-4">
                <Clock className="w-8 h-8 text-red-600 dark:text-red-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-lg mb-1 text-gray-900 dark:text-white">
                    {language === 'en-US' ? 'Time' : 'Horário'}
                  </h3>
                  <p className="text-gray-700 dark:text-slate-300">
                    {language === 'en-US' ? 'Starting at 8:00 AM' : 'A partir das 8:00 AM'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-md hover:shadow-lg dark:hover:shadow-black/30 transition-shadow duration-300 border-l-4 border-red-600 dark:border-red-550 border border-transparent dark:border-slate-850">
              <div className="flex items-start gap-4">
                <MapPin className="w-8 h-8 text-red-600 dark:text-red-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-lg mb-1 text-gray-900 dark:text-white">
                    {language === 'en-US' ? 'Venue' : 'Local'}
                  </h3>
                  <p className="text-gray-700 dark:text-slate-300">
                    UNIESP Centro Universitário
                    <br />
                    João Pessoa - Paraíba
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-md hover:shadow-lg dark:hover:shadow-black/30 transition-shadow duration-300 border-l-4 border-red-600 dark:border-red-550 border border-transparent dark:border-slate-850">
              <div className="flex items-start gap-4">
                <Tag className="w-8 h-8 text-red-600 dark:text-red-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-lg mb-1 text-gray-900 dark:text-white">
                    {language === 'en-US' ? 'Theme' : 'Tema'}
                  </h3>
                  <p className="text-gray-700 dark:text-slate-300 font-medium">
                    {language === 'en-US' ? 'celebrating 33 Years of Debian' : 'celebrando 33 Anos do Debian'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Map Embed */}
          <div className="rounded-lg overflow-hidden shadow-lg h-96 bg-gray-300 dark:bg-slate-800 border dark:border-slate-800">
            <iframe
              src="https://maps.google.com/maps?q=-7.093602,-34.850138&hl=pt-br&z=16&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0, filter: 'contrast(1.1) opacity(0.9)' }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
