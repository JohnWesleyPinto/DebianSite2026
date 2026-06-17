import Navigation from '@/components/Navigation';
import HeroCarousel from '@/components/HeroCarousel';
import SponsorCarousel from '@/components/SponsorCarousel';
import AboutSection from '@/components/AboutSection';
import EventDetails from '@/components/EventDetails';
import ScheduleSection from '@/components/ScheduleSection';
import SponsorsSection from '@/components/SponsorsSection';
import Footer from '@/components/Footer';
import { AlertCircle } from 'lucide-react';
import { trpc } from '@/lib/trpc';

export default function Home() {
  const { data: pageActiveSetting } = trpc.publicSettings.get.useQuery(
    { key: 'page_home_active' },
    { retry: false }
  );
  const isPageActive = pageActiveSetting !== 'false';

  if (!isPageActive) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex flex-col justify-between transition-colors duration-300">
        <Navigation />
        <main className="pt-20 md:pt-24 pb-16 flex-1 flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-8 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="absolute -top-10 -left-10 w-28 h-28 bg-red-500/5 rounded-full blur-xl" />
            <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-purple-500/5 rounded-full blur-xl" />

            <div className="p-4 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/40 rounded-2xl w-fit mx-auto mb-6">
              <AlertCircle className="w-10 h-10 animate-bounce" />
            </div>

            <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Debian Day JP 2026</h1>
            <p className="text-gray-600 dark:text-slate-300 text-sm mb-6">
              O site do <strong className="text-red-600 dark:text-red-400">Debian Day João Pessoa 2026</strong> está temporariamente em manutenção. Volte em breve!
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 transition-colors duration-300">
      <Navigation />
      <main>
        {/* Hero Section */}
        <div id="home" className="pt-16 md:pt-20">
          <HeroCarousel />
        </div>

        {/* Sponsor Carousel */}
        <SponsorCarousel />

        {/* About Section */}
        <AboutSection />

        {/* Event Details */}
        <EventDetails />

        {/* Schedule */}
        <ScheduleSection />

        {/* Sponsors */}
        <SponsorsSection />

        {/* Registration CTA */}
        <section id="registration" className="py-16 md:py-24 bg-gradient-to-r from-red-600 to-red-700 dark:from-red-700 dark:to-red-800">
          <div className="container text-center text-white">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Pronto para se inscrever?</h2>
            <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto opacity-90">
              Não perca a oportunidade de participar do maior evento Debian do Nordeste. Fique atento para o início das inscrições!
            </p>
            {/* botão de inscrição */}
            {/* 
            <a
              href="http://localhost:3000/register"
              className="inline-block px-10 py-4 bg-white text-red-600 dark:text-red-700 font-bold text-lg rounded-lg hover:bg-gray-100 transition-colors duration-200 shadow-lg"
            >
              Ir para Inscrição
            </a>
            */}
            <button
              disabled
              className="inline-block px-10 py-4 bg-white/20 text-white/80 border border-white/20 font-bold text-lg rounded-lg cursor-not-allowed backdrop-blur-sm shadow-lg"
            >
              inscrições em breve
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
