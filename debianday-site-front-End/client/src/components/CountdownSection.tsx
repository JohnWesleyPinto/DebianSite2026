import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Sparkles } from 'lucide-react';

export default function CountdownSection() {
  const { language } = useLanguage();
  
  // Target: August 14, 2026 at 14:00 (UTC-3 / Horário de Brasília)
  const targetDate = new Date('2026-08-14T14:00:00-03:00');
  
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isFinished: false,
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +targetDate - +new Date();
      if (difference <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, isFinished: true };
      }
      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
        isFinished: false,
      };
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatNumber = (num: number): string => {
    return num.toString().padStart(2, '0');
  };

  if (timeLeft.isFinished) {
    return (
      <section className="py-12 bg-gradient-to-b from-gray-50 to-white dark:from-slate-950 dark:to-slate-900 border-y border-gray-150 dark:border-slate-850 overflow-hidden relative">
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-100 dark:bg-red-955/35 text-red-700 dark:text-red-400 border border-red-200/50 dark:border-red-900/30 text-sm font-bold uppercase tracking-wider mb-4 animate-pulse">
            <Sparkles className="w-4 h-4" />
            {language === 'en-US' ? 'The event is live!' : 'O evento começou!'}
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            {language === 'en-US' ? 'Welcome to Debian Day João Pessoa 2026!' : 'Bem-vindo ao Debian Day João Pessoa 2026!'}
          </h2>
        </div>
      </section>
    );
  }

  const items = [
    { label: language === 'en-US' ? 'Days' : 'Dias', value: timeLeft.days },
    { label: language === 'en-US' ? 'Hours' : 'Horas', value: timeLeft.hours },
    { label: language === 'en-US' ? 'Minutes' : 'Minutos', value: timeLeft.minutes },
    { label: language === 'en-US' ? 'Seconds' : 'Segundos', value: timeLeft.seconds },
  ];

  return (
    <section className="py-12 md:py-16 bg-gradient-to-b from-gray-50 to-white dark:from-slate-950 dark:to-slate-900 border-y border-gray-150 dark:border-slate-850 overflow-hidden relative transition-colors duration-300">
      {/* Background ambient glows */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-80 h-80 bg-red-500/5 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-80 h-80 bg-purple-500/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10 max-w-4xl">
        <div className="text-center mb-8 md:mb-10">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            {language === 'en-US' ? 'Prepare for the Largest Debian Meeting in Paraíba' : 'Prepare-se para o Maior Encontro Debian da Paraíba'}
          </h2>
          <p className="text-sm md:text-base text-gray-500 dark:text-slate-400 mt-2 max-w-xl mx-auto">
            {language === 'en-US' 
              ? 'Join us on August 14th starting at 2:00 PM (Brasília time).'
              : 'Junte-se a nós no dia 14 de Agosto, a partir das 14:00 (Horário de Brasília).'}
          </p>
        </div>

        {/* Countdown Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {items.map((item, index) => (
            <div 
              key={index}
              className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border border-gray-200/60 dark:border-slate-800/60 rounded-2xl p-6 md:p-8 text-center shadow-sm hover:shadow-md dark:hover:shadow-black/20 hover:border-red-500/30 dark:hover:border-red-500/20 hover:-translate-y-0.5 transition-all duration-300 group"
            >
              <span className="block text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                {formatNumber(item.value)}
              </span>
              <span className="block text-[11px] md:text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-widest mt-2 group-hover:text-gray-700 dark:group-hover:text-slate-200 transition-colors">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
