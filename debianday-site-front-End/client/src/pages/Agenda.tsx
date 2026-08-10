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
    // Day 1: 14 de Agosto (14:30 às 21:00)
    {
      id: 1,
      day: 'day1',
      time: '14:30 - 17:00',
      title: 'Installfest (Parte 1)',
      description: language === 'en-US'
        ? 'Practical workshop dedicated to installing the Debian operating system. Bring your computer and receive help from experienced users to configure the system, drivers, and clear doubts. Free and open to beginners. (Support team; Location: Lab1)'
        : 'Oficina prática dedicada à instalação do sistema operacional Debian. Traga seu computador e receba ajuda de usuários experientes para configurar o sistema, configurar drivers e tirar dúvidas. Atividade gratuita e aberta a iniciantes. (Equipe de apoio; Local: Lab1)',
      type: 'workshop',
    },
    {
      id: 2,
      day: 'day1',
      time: '14:30 - 17:00',
      title: language === 'en-US' ? 'Packaging with Debian Developer (Parte 1)' : 'Empacotamento com Debian Developer (Parte 1)',
      description: language === 'en-US'
        ? 'Practical workshop on packaging with Debian Developer conducted directly by an official Debian Developer (DD). (Support team; Location: Lab 02)'
        : 'Oficina prática sobre empacotamento com Debian Developer conduzida diretamente por um Debian Developer (DD) oficial. (Equipe de apoio; Local: Lab 02)',
      type: 'workshop',
    },
    {
      id: 3,
      day: 'day1',
      time: '17:00 - 18:00',
      title: 'Coffee Break & Intervalo',
      description: language === 'en-US'
        ? 'Break for networking, coffee break, and community integration.'
        : 'Pausa para lanche, networking e integração da comunidade.',
      type: 'other',
    },
    {
      id: 4,
      day: 'day1',
      time: '18:00 - 21:00',
      title: language === 'en-US' ? 'Debian for AppSec' : 'Debian para AppSec',
      description: language === 'en-US'
        ? 'Learn how to use Debian as a stable and secure platform for Application Security (AppSec). The session covers system configuration and the use of essential code analysis (SAST) and testing tools (DAST). (Support team; Location: Lab1)'
        : 'Aprenda a usar o Debian como plataforma estável e segura para Segurança de Aplicações (AppSec). O encontro aborda a configuração do sistema e o uso de ferramentas essenciais de análise de código (SAST) e testes (DAST). (Equipe de apoio; Local: Lab1)',
      type: 'workshop',
    },
    {
      id: 5,
      day: 'day1',
      time: '18:00 - 21:00',
      title: language === 'en-US' ? 'Packaging with Debian Developer (Parte 2)' : 'Empacotamento com Debian Developer (Parte 2)',
      description: language === 'en-US'
        ? 'Continuation of the workshop on packaging with Debian Developer conducted by an official Debian Developer (DD). (Support team; Location: Lab 02)'
        : 'Continuação da oficina prática de empacotamento com Debian Developer conduzida por um Debian Developer (DD) oficial. (Equipe de apoio; Local: Lab 02)',
      type: 'workshop',
    },
    // Day 2: 15 de Agosto (08:00 às 18:00)
    {
      id: 10,
      day: 'day2',
      time: '08:00 - 09:05',
      title: 'Credenciamento + Coffee-break',
      description: language === 'en-US' ? 'Registration and attendee reception with morning coffee break' : 'Credenciamento e recepção do público com coffee-break matinal',
      type: 'other',
    },
    {
      id: 11,
      day: 'day2',
      time: '09:05 - 09:15',
      title: 'Boas-vindas + 3A (Agenda + Agradecimentos + Avisos)',
      description: language === 'en-US' ? 'Opening of morning activities with schedule overview and announcements' : 'Abertura das atividades da manhã com apresentação da agenda, agradecimentos e avisos',
      type: 'other',
    },
    {
      id: 12,
      day: 'day2',
      time: '09:15 - 09:30',
      title: 'Apoio Institucional',
      description: language === 'en-US' ? 'Presentation of institutional partners' : 'Apresentação e boas-vindas dos parceiros institucionais',
      type: 'other',
    },
    {
      id: 13,
      day: 'day2',
      time: '09:30 - 09:40',
      title: 'Mostra Projeto Social - Geladeira Solidaria (Dona Flora)',
      description: language === 'en-US' ? 'Guest social initiative presentation' : 'Apresentação da iniciativa social convidada Geladeira Solidária',
      type: 'other',
    },
    {
      id: 14,
      day: 'day2',
      time: '09:40 - 10:10',
      title: 'Abertura Oficial',
      description: language === 'en-US' ? 'Official opening ceremony of Debian Day' : 'Cerimônia de abertura oficial do Debian Day',
      type: 'other',
    },
    {
      id: 15,
      day: 'day2',
      time: '10:10 - 10:40',
      title: 'Debian na era da Inteligência Artificial - Maria Gabriela',
      description: language === 'en-US' ? 'Talk by Maria Gabriela' : 'Palestra ministrada por Maria Gabriela',
      type: 'talk',
    },
    {
      id: 16,
      day: 'day2',
      time: '10:40 - 11:10',
      title: 'Proxmox VE: Desvendando a Virtualização de Alta Performance com KVM, QEMU e Debian - Marcílio Ramos',
      description: language === 'en-US' ? 'Talk by Marcílio Ramos' : 'Palestra ministrada por Marcílio Ramos',
      type: 'talk',
    },
    {
      id: 17,
      day: 'day2',
      time: '11:10 - 11:50',
      title: 'Legendas no ar, sobre Debian - Closed Caption em produção na TV pública - Paulo Fragoso',
      description: language === 'en-US' ? 'Talk by Paulo Fragoso' : 'Palestra ministrada por Paulo Fragoso',
      type: 'talk',
    },
    {
      id: 18,
      day: 'day2',
      time: '11:50 - 13:00',
      title: 'Almoço (No máximo 1h total)',
      description: language === 'en-US' ? 'Free break for lunch and networking' : 'Intervalo livre para almoço e networking',
      type: 'other',
    },
    {
      id: 19,
      day: 'day2',
      time: '13:00 - 13:05',
      title: 'Retorno + Esquenta',
      description: language === 'en-US' ? 'Gathering attendees for afternoon sessions' : 'Retorno e recepção do público para a tarde',
      type: 'other',
    },
    {
      id: 20,
      day: 'day2',
      time: '13:05 - 13:40',
      title: 'Lighting Talks',
      description: language === 'en-US' ? 'Short and dynamic community talks' : 'Bloco de apresentações curtas e dinâmicas da comunidade',
      type: 'talk',
    },
    {
      id: 21,
      day: 'day2',
      time: '13:40 - 14:10',
      title: 'Ciência Aberta e Open Journal Systems - Luis Leal',
      description: language === 'en-US' ? 'Talk by Luis Leal' : 'Palestra ministrada por Luis Leal',
      type: 'talk',
    },
    {
      id: 22,
      day: 'day2',
      time: '14:10 - 14:40',
      title: 'Compilando o Futuro: Mantendo o Kernel Linux e Customizando Sistemas Debian com o Projeto Liz - Daniel Pereira',
      description: language === 'en-US' ? 'Talk by Daniel Pereira' : 'Palestra ministrada por Daniel Pereira',
      type: 'talk',
    },
    {
      id: 23,
      day: 'day2',
      time: '14:40 - 15:20',
      title: 'Como virar um membro do projeto Debian - Sérgio Cipriano',
      description: language === 'en-US' ? 'Talk by Sérgio Cipriano' : 'Palestra ministrada por Sérgio Cipriano',
      type: 'talk',
    },
    {
      id: 24,
      day: 'day2',
      time: '15:20 - 16:00',
      title: 'IA, Negócios e Comportamento Empreendedor SEBRAE - Marco Maia',
      description: language === 'en-US' ? 'Talk by Marco Maia (SEBRAE)' : 'Palestra ministrada por Marco Maia (SEBRAE)',
      type: 'talk',
    },
    {
      id: 25,
      day: 'day2',
      time: '16:00 - 16:30',
      title: 'Coffee-break + Bolo + Foto Oficial',
      description: language === 'en-US' ? 'Break for snack, Debian birthday cake, and official group photo' : 'Pausa para lanche, celebração com o bolo Debian e registro da foto oficial',
      type: 'other',
    },
    {
      id: 26,
      day: 'day2',
      time: '16:30 - 17:00',
      title: 'Games',
      description: language === 'en-US' ? 'Interactive games and activities with attendees' : 'Dinâmica interativa com o público e jogos',
      type: 'other',
    },
    {
      id: 27,
      day: 'day2',
      time: '17:00 - 18:00',
      title: 'Mesa Redonda',
      description: language === 'en-US' ? 'Debate panel and closing ceremony' : 'Mesa redonda, debate final e encerramento do evento',
      type: 'other',
    },
  ];

  const [selectedDay, setSelectedDay] = useState<'day1' | 'day2' | 'all'>('all');
  const [selectedType, setSelectedType] = useState<string>('all');

  // Block agenda page if page is disabled by admin (Shows "Programação em breve")
  if (false /* !isPageActive */) {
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

  const filteredDay1 = day1Items.filter((item) => {
    return selectedType === 'all' || item.type === selectedType;
  });
  const filteredDay2 = day2Items.filter((item) => {
    return selectedType === 'all' || item.type === selectedType;
  });

  const renderCard = (item: ScheduleItem) => (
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
            <Clock className="w-4 h-4 text-red-655 dark:text-red-450 flex-shrink-0" />
            <span className="font-bold text-sm text-gray-900 dark:text-white">{item.time}</span>
          </div>

          <div className="flex items-center gap-2">
            <h4 className="font-bold text-lg text-gray-900 dark:text-white tracking-tight leading-snug">
              {item.title}
            </h4>
            {item.type === 'workshop' && (
              <span className="px-2 py-0.5 text-[9px] font-bold bg-purple-100 dark:bg-purple-955/40 text-purple-700 dark:text-purple-400 rounded-full uppercase tracking-wider">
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
      </div>
    </div>
  );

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

          {/* Schedule Columns Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Column 1: August 14 */}
            {(selectedDay === 'all' || selectedDay === 'day1') && (
              <div className={selectedDay === 'day1' ? 'lg:col-span-2' : ''}>
                <h3 className="text-2xl font-bold mb-6 text-red-655 dark:text-red-450 flex items-center gap-2 border-b border-gray-200 dark:border-slate-800 pb-3">
                  <Calendar className="w-6 h-6 shrink-0" />
                  {language === 'en-US' ? 'August 14 (Friday)' : '14 de Agosto (Sexta-feira)'}
                </h3>
                <div className="space-y-4">
                  {filteredDay1.length > 0 ? (
                    filteredDay1.map((item) => renderCard(item))
                  ) : (
                    <div className="bg-white dark:bg-slate-900 rounded-lg p-8 text-center border border-gray-200/50 dark:border-slate-800">
                      <p className="text-gray-500 dark:text-slate-400 italic">
                        {language === 'en-US' ? 'No activities found.' : 'Nenhuma atividade encontrada.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Column 2: August 15 */}
            {(selectedDay === 'all' || selectedDay === 'day2') && (
              <div className={selectedDay === 'day2' ? 'lg:col-span-2' : ''}>
                <h3 className="text-2xl font-bold mb-6 text-purple-600 dark:text-purple-400 flex items-center gap-2 border-b border-gray-200 dark:border-slate-800 pb-3">
                  <Calendar className="w-6 h-6 shrink-0" />
                  {language === 'en-US' ? 'August 15 (Saturday)' : '15 de Agosto (Sábado)'}
                </h3>
                <div className="space-y-4">
                  {filteredDay2.length > 0 ? (
                    filteredDay2.map((item) => renderCard(item))
                  ) : (
                    <div className="bg-white dark:bg-slate-900 rounded-lg p-8 text-center border border-gray-200/50 dark:border-slate-800">
                      <p className="text-gray-500 dark:text-slate-400 italic">
                        {language === 'en-US' ? 'No activities found.' : 'Nenhuma atividade encontrada.'}
                      </p>
                    </div>
                  )}
                </div>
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
