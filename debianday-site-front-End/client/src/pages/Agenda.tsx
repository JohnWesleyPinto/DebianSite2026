import { useState } from 'react';
import { Calendar, Clock, MapPin, Users, Filter, ArrowLeft, Mic, Laptop } from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import HeroCarousel from '@/components/HeroCarousel';
import { trpc } from '@/lib/trpc';
import { useLanguage } from '@/contexts/LanguageContext';

interface ScheduleItem {
  id: number;
  time: string;
  title: string;
  description: string;
  day: 'day1' | 'day2';
  type: 'talk' | 'workshop' | 'other';
  slogan?: string;
  ctaText?: string;
  ctaLink?: string;
  appealText?: string;
}

const GOOGLE_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSc4KgF0rRtuLL0-JUudQW9OiVaZ-0A2aId5XnHUAoSVpDFpnA/viewform';

export default function Agenda() {
  const { t, language } = useLanguage();

  const scheduleItems: ScheduleItem[] = [
    // Day 1: 14h às 21h
    {
      id: 1,
      day: 'day1',
      time: '14:00 - 14:30',
      title: language === 'en-US' ? 'Check-in and Welcome' : 'Credenciamento e Boas-vindas',
      description: language === 'en-US' ? 'Attendee reception and initial credential check.' : 'Recepção dos participantes e credenciamento inicial.',
      type: 'other',
    },
    {
      id: 2,
      day: 'day1',
      time: '14:30 - 15:00',
      title: language === 'en-US' ? 'Official Opening' : 'Abertura Oficial',
      description: language === 'en-US' ? 'Opening speech, introduction of the Debian Paraíba committee and official schedule.' : 'Boas-vindas, apresentação da comissão Debian Paraíba e da programação oficial.',
      type: 'other',
    },
    {
      id: 3,
      day: 'day1',
      time: '15:00 - 16:00',
      title: language === 'en-US' ? 'Schedule Coming Soon' : 'Programação em breve',
      description: language === 'en-US' ? 'Activity to be defined.' : 'Atividade a ser definida.',
      type: 'other',
    },
    {
      id: 4,
      day: 'day1',
      time: '16:00 - 16:30',
      title: 'Coffee Break & Networking',
      description: language === 'en-US' ? 'Coffee break, networking and community integration.' : 'Pausa para café, networking e integração da comunidade.',
      type: 'other',
    },
    {
      id: 5,
      day: 'day1',
      time: '16:30 - 17:30',
      title: language === 'en-US' ? 'Schedule Coming Soon' : 'Programação em breve',
      description: language === 'en-US' ? 'Activity to be defined.' : 'Atividade a ser definida.',
      type: 'other',
    },
    {
      id: 6,
      day: 'day1',
      time: '17:30 - 18:30',
      title: language === 'en-US' ? 'Schedule Coming Soon' : 'Programação em breve',
      description: language === 'en-US' ? 'Activity to be defined.' : 'Atividade a ser definida.',
      type: 'other',
    },
    {
      id: 7,
      day: 'day1',
      time: '18:30 - 19:30',
      title: language === 'en-US' ? 'Schedule Coming Soon' : 'Programação em breve',
      description: language === 'en-US' ? 'Activity to be defined.' : 'Atividade a ser definida.',
      type: 'other',
    },
    {
      id: 8,
      day: 'day1',
      time: '19:30 - 20:30',
      title: language === 'en-US' ? 'Schedule Coming Soon' : 'Programação em breve',
      description: language === 'en-US' ? 'Activity to be defined.' : 'Atividade a ser definida.',
      type: 'other',
    },
    {
      id: 9,
      day: 'day1',
      time: '20:30 - 21:00',
      title: language === 'en-US' ? 'Round Table and Networking' : 'Mesa Redonda e Networking',
      description: language === 'en-US' ? 'Open debate on the local open source ecosystem and closing of day one.' : 'Debate aberto sobre o ecossistema open source local e fechamento do primeiro dia.',
      type: 'other',
    },
    // Day 2: 8h às 17h
    {
      id: 10,
      day: 'day2',
      time: '08:00 - 08:30',
      title: language === 'en-US' ? 'Community Breakfast' : 'Café da Manhã Comunitário',
      description: language === 'en-US' ? 'Attendee reception and collaborative breakfast for networking.' : 'Recepção dos participantes e café da manhã colaborativo para networking.',
      type: 'other',
    },
    {
      id: 11,
      day: 'day2',
      time: '08:30 - 09:30',
      title: language === 'en-US' ? 'Schedule Coming Soon' : 'Programação em breve',
      description: language === 'en-US' ? 'Activity to be defined.' : 'Atividade a ser definida.',
      type: 'other',
    },
    {
      id: 12,
      day: 'day2',
      time: '09:30 - 10:30',
      title: language === 'en-US' ? 'Schedule Coming Soon' : 'Programação em breve',
      description: language === 'en-US' ? 'Activity to be defined.' : 'Atividade a ser definida.',
      type: 'other',
    },
    {
      id: 13,
      day: 'day2',
      time: '10:30 - 11:00',
      title: 'Coffee Break & Networking',
      description: language === 'en-US' ? 'Coffee break, networking and community integration.' : 'Pausa para café, networking e integração da comunidade.',
      type: 'other',
    },
    {
      id: 14,
      day: 'day2',
      time: '11:00 - 12:00',
      title: language === 'en-US' ? 'Schedule Coming Soon' : 'Programação em breve',
      description: language === 'en-US' ? 'Activity to be defined.' : 'Atividade a ser definida.',
      type: 'other',
    },
    {
      id: 15,
      day: 'day2',
      time: '12:00 - 13:30',
      title: language === 'en-US' ? 'Lunch Break' : 'Intervalo para Almoço',
      description: language === 'en-US' ? 'Free time for lunch and informal networking.' : 'Almoço livre para networking informal.',
      type: 'other',
    },
    {
      id: 16,
      day: 'day2',
      time: '13:30 - 14:30',
      title: language === 'en-US' ? 'Schedule Coming Soon' : 'Programação em breve',
      description: language === 'en-US' ? 'Activity to be defined.' : 'Atividade a ser definida.',
      type: 'other',
    },
    {
      id: 17,
      day: 'day2',
      time: '14:30 - 15:30',
      title: language === 'en-US' ? 'Schedule Coming Soon' : 'Programação em breve',
      description: language === 'en-US' ? 'Activity to be defined.' : 'Atividade a ser definida.',
      type: 'other',
    },
    {
      id: 18,
      day: 'day2',
      time: '15:30 - 16:00',
      title: 'Coffee Break Final',
      description: language === 'en-US' ? 'Final break for coffee and networking.' : 'Pausa final para café e networking.',
      type: 'other',
    },
    {
      id: 19,
      day: 'day2',
      time: '16:00 - 17:00',
      title: language === 'en-US' ? 'Closing Ceremony and Giveaways' : 'Encerramento e Sorteios',
      description: language === 'en-US' ? 'Official closing ceremony of the event with giveaways and thank you notes.' : 'Cerimônia oficial de encerramento do evento com sorteios e agradecimentos.',
      type: 'other',
    },
  ];

  const [selectedDay, setSelectedDay] = useState<'day1' | 'day2' | 'all'>('all');
  const [selectedType, setSelectedType] = useState<string>('all');

  // Block agenda page if page is disabled by admin (Shows "Programação em breve")
  if (true /* !isPageActive */) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex flex-col justify-between transition-colors duration-300">
        <Navigation />
        <main className="pt-20 md:pt-24 pb-16 flex-1 flex items-center justify-center p-6 text-center">
          <div className="max-w-2xl w-full px-4 flex flex-col items-center">
            {/* Ambient back glows */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="p-4 bg-red-50 dark:bg-red-955/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/35 rounded-full w-fit mb-6">
              <Clock className="w-8 h-8 mx-auto" />
            </div>

            <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tight">
              {language === 'en-US' ? 'Schedule Coming Soon!' : 'Programação em breve!'}
            </h1>
            <p className="text-base md:text-lg text-gray-600 dark:text-slate-400 max-w-xl mx-auto mb-8 leading-relaxed">
              {language === 'en-US'
                ? 'The committee is finalizing the official schedule of talks and workshops for Debian Day João Pessoa 2026. Stay tuned!'
                : 'O comitê está finalizando a grade oficial de palestras e workshops do Debian Day João Pessoa 2026. Acompanhe nossas novidades!'}
            </p>

            <a
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {language === 'en-US' ? 'Back to Home' : 'Voltar ao Início'}
            </a>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const filteredSchedule = scheduleItems.filter((item) => {
    const dayMatch = selectedDay === 'all' || item.day === selectedDay;
    const typeMatch = selectedType === 'all' || item.type === selectedType;
    return dayMatch && typeMatch;
  });

  const day1Items = scheduleItems.filter((item) => item.day === 'day1');
  const day2Items = scheduleItems.filter((item) => item.day === 'day2');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-slate-100 transition-colors duration-300">
      <Navigation />
      <div className="pt-16 md:pt-20">
        <HeroCarousel page="agenda" />
      </div>
      <div className="py-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
              {language === 'en-US' ? 'Schedule' : 'Programação em breve'}
            </h1>
            <p className="text-lg text-gray-600 dark:text-slate-400 max-w-2xl">
              {language === 'en-US'
                ? 'Check the complete schedule of Debian Day João Pessoa 2026. Talks, workshops, networking and more!'
                : 'Confira toda a programação do Debian Day João Pessoa 2026. Palestras, workshops, networking e muito mais!'}
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
            <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200/50 dark:border-slate-800">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="w-5 h-5 text-red-600 dark:text-red-400" />
                <span className="text-sm text-gray-600 dark:text-slate-400">{language === 'en-US' ? 'Days' : 'Dias'}</span>
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">2</p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200/50 dark:border-slate-800">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-5 h-5 text-red-600 dark:text-red-400" />
                <span className="text-sm text-gray-600 dark:text-slate-400">{language === 'en-US' ? 'Activities' : 'Atividades'}</span>
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{scheduleItems.length}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200/50 dark:border-slate-800">
              <div className="flex items-center gap-3 mb-2">
                <Mic className="w-5 h-5 text-red-600 dark:text-red-400" />
                <span className="text-sm text-gray-600 dark:text-slate-400">{language === 'en-US' ? 'Talks' : 'Palestras'}</span>
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {scheduleItems.filter((i) => i.type === 'talk').length}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200/50 dark:border-slate-800">
              <div className="flex items-center gap-3 mb-2">
                <Laptop className="w-5 h-5 text-red-600 dark:text-red-400" />
                <span className="text-sm text-gray-600 dark:text-slate-400">Workshops</span>
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {scheduleItems.filter((i) => i.type === 'workshop').length}
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm mb-8 border border-gray-200/50 dark:border-slate-800">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-red-600 dark:text-red-400" />
              <h3 className="font-bold text-gray-900 dark:text-white">{language === 'en-US' ? 'Filter Schedule' : 'Filtrar Programação'}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Day Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  {language === 'en-US' ? 'Event Day' : 'Dia do Evento'}
                </label>
                <div className="flex gap-2 flex-wrap">
                  {['all', 'day1', 'day2'].map((day) => (
                    <button
                      key={day}
                      onClick={() => setSelectedDay(day as 'day1' | 'day2' | 'all')}
                      className={`px-4 py-2 rounded font-medium transition-colors cursor-pointer ${selectedDay === day
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-750'
                        }`}
                    >
                      {day === 'all' ? (language === 'en-US' ? 'All' : 'Todos') : day === 'day1' ? (language === 'en-US' ? 'August 14' : '14 de Agosto') : (language === 'en-US' ? 'August 15' : '15 de Agosto')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Type Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  {language === 'en-US' ? 'Activity Type' : 'Tipo de Atividade'}
                </label>
                <div className="flex gap-2 flex-wrap">
                  {['all', 'talk', 'workshop'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setSelectedType(type)}
                      className={`px-4 py-2 rounded font-medium transition-colors cursor-pointer ${selectedType === type
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-750'
                        }`}
                    >
                      {type === 'all'
                        ? (language === 'en-US' ? 'All' : 'Todos')
                        : type === 'talk'
                          ? (language === 'en-US' ? 'Talks' : 'Palestras')
                          : 'Workshops'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Schedule List */}
          <div className="space-y-6">
            {filteredSchedule.length > 0 ? (
              filteredSchedule.map((item) => (
                <div
                  key={item.id}
                  className={`border-l-4 p-5 rounded-xl hover:shadow-md transition-all duration-300 bg-gray-50 dark:bg-slate-900 border-gray-300 dark:border-slate-800 ${item.type === 'talk'
                    ? 'border-l-red-600 shadow-sm bg-white dark:bg-slate-900'
                    : item.type === 'workshop'
                      ? 'border-l-purple-600 shadow-sm bg-purple-50/5 dark:bg-purple-950/5'
                      : 'border-l-gray-350 dark:border-l-slate-700'
                    }`}
                >
                  <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                    {/* Main content info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="w-4 h-4 text-red-655 dark:text-red-400 flex-shrink-0" />
                        <span className="font-bold text-sm text-gray-900 dark:text-white">{item.time}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-lg text-gray-900 dark:text-white tracking-tight leading-snug">
                          {item.title}
                        </h4>
                        {item.type === 'workshop' && (
                          <span className="px-2 py-0.5 text-[9px] font-bold bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 rounded-full uppercase tracking-wider">
                            {language === 'en-US' ? 'Workshop' : 'Oficina'}
                          </span>
                        )}
                        {item.type === 'talk' && (
                          <span className="px-2 py-0.5 text-[9px] font-bold bg-red-100 dark:bg-red-955/40 text-red-700 dark:text-red-450 rounded-full uppercase tracking-wider">
                            {language === 'en-US' ? 'Talk' : 'Apresentação'}
                          </span>
                        )}
                      </div>

                      {item.slogan && (
                        <p className="text-xs text-gray-500 dark:text-slate-400 font-medium italic mt-1 tracking-wide">
                          {item.slogan}
                        </p>
                      )}

                      <p className="text-sm text-gray-600 dark:text-slate-350 mt-2.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    {/* Dotted CTA submit area */}
                    {(item.type === 'talk' || item.type === 'workshop') && (
                      <div className={`flex flex-col gap-2.5 md:border-l md:border-gray-200 dark:md:border-slate-800 md:pl-5 w-full md:w-80 mt-3 md:mt-0 flex-shrink-0 bg-white dark:bg-slate-950 border border-dashed rounded-xl p-4 shadow-sm hover:shadow transition-all ${item.type === 'talk' ? 'border-red-200 dark:border-red-900/40 hover:border-red-400' : 'border-purple-200 dark:border-purple-900/40 hover:border-purple-400'
                        }`}>
                        <div className="flex items-center gap-2">
                          <span className="text-base">{item.type === 'talk' ? <Mic className="w-4 h-4 text-red-600 dark:text-red-400" /> : <Laptop className="w-4 h-4 text-purple-600 dark:text-purple-400" />}</span>
                          <p className={`font-bold text-[10px] uppercase tracking-wider ${item.type === 'talk' ? 'text-red-600 dark:text-red-400' : 'text-purple-600 dark:text-purple-400'
                            }`}>{language === 'en-US' ? 'Speaker Space' : 'Espaço do Palestrante'}</p>
                        </div>

                        <p className="text-[11px] text-gray-500 dark:text-slate-400 leading-normal">
                          {item.appealText}
                        </p>

                        <a
                          href={item.ctaLink || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`mt-1.5 w-full py-2 px-3 border font-bold text-xs rounded-lg transition-all duration-200 text-center flex items-center justify-center shadow-sm cursor-pointer ${item.type === 'talk'
                            ? 'bg-red-50 dark:bg-red-955/20 hover:bg-red-600 text-red-600 hover:text-white dark:text-red-400 border-red-200 dark:border-red-900/35 hover:border-transparent'
                            : 'bg-purple-50 dark:bg-purple-955/20 hover:bg-purple-600 text-purple-600 hover:text-white dark:text-purple-400 border-purple-200 dark:border-purple-900/35 hover:border-transparent'
                            }`}
                        >
                          <span>{item.ctaText}</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white dark:bg-slate-900 rounded-lg p-12 text-center border border-gray-200/50 dark:border-slate-800">
                <p className="text-gray-600 dark:text-slate-400 text-lg">
                  {language === 'en-US' ? 'No activities found with the selected filters.' : 'Nenhuma atividade encontrada com os filtros selecionados.'}
                </p>
              </div>
            )}
          </div>

          {/* Day Overview Cards */}
          <div className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Day 1 */}
            <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-955/10 dark:to-red-900/10 rounded-lg p-8 border-2 border-red-600 dark:border-red-700">
              <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                {language === 'en-US' ? 'August 14' : '14 de Agosto'}
              </h3>
              <div className="space-y-2 text-sm text-gray-700 dark:text-slate-350">
                <p>
                  <span className="font-semibold">{language === 'en-US' ? 'Total activities:' : 'Total de atividades:'}</span> {day1Items.length}
                </p>
                <p>
                  <span className="font-semibold">{language === 'en-US' ? 'Talks:' : 'Palestras:'}</span>{' '}
                  {day1Items.filter((i) => i.type === 'talk').length}
                </p>
                <p>
                  <span className="font-semibold">Workshops:</span>{' '}
                  {day1Items.filter((i) => i.type === 'workshop').length}
                </p>
                <p>
                  <span className="font-semibold">{language === 'en-US' ? 'Time:' : 'Horário:'}</span> 14:00 - 21:00
                </p>
              </div>
            </div>

            {/* Day 2 */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-955/10 dark:to-purple-900/10 rounded-lg p-8 border-2 border-purple-600 dark:border-purple-700">
              <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                {language === 'en-US' ? 'August 15' : '15 de Agosto'}
              </h3>
              <div className="space-y-2 text-sm text-gray-700 dark:text-slate-350">
                <p>
                  <span className="font-semibold">{language === 'en-US' ? 'Total activities:' : 'Total de atividades:'}</span> {day2Items.length}
                </p>
                <p>
                  <span className="font-semibold">{language === 'en-US' ? 'Talks:' : 'Palestras:'}</span>{' '}
                  {day2Items.filter((i) => i.type === 'talk').length}
                </p>
                <p>
                  <span className="font-semibold">Workshops:</span>{' '}
                  {day2Items.filter((i) => i.type === 'workshop').length}
                </p>
                <p>
                  <span className="font-semibold">{language === 'en-US' ? 'Time:' : 'Horário:'}</span> 08:00 - 17:00
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
