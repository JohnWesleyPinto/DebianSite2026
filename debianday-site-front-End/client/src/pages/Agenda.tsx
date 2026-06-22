import { useState } from 'react';
import { Calendar, Clock, MapPin, Users, Filter, ArrowLeft, Mic, Laptop } from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import HeroCarousel from '@/components/HeroCarousel';
import { trpc } from '@/lib/trpc';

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

const scheduleItems: ScheduleItem[] = [
  // Day 1: 14h às 21h
  {
    id: 1,
    day: 'day1',
    time: '14:00 - 14:30',
    title: 'Credenciamento e Boas-vindas',
    description: 'Recepção dos participantes e credenciamento inicial.',
    type: 'other',
  },
  {
    id: 2,
    day: 'day1',
    time: '14:30 - 15:00',
    title: 'Abertura Oficial',
    description: 'Boas-vindas, apresentação da comissão Debian Paraíba e da programação oficial.',
    type: 'other',
  },
  /*
  {
    id: 3,
    day: 'day1',
    time: '15:00 - 16:00',
    title: 'Palestra',
    description: 'Espaço reservado para palestra técnica ministrada por membros da comunidade.',
    type: 'talk',
    slogan: 'Tema a definir pelo comitê de avaliação de palestras',
    ctaText: 'Venha dar uma palestra',
    ctaLink: GOOGLE_FORM_URL,
    appealText: 'Compartilhe sua experiência e ideias inovadoras sobre Software Livre com centenas de entusiastas do Nordeste!',
  },
  */
  {
    id: 3,
    day: 'day1',
    time: '15:00 - 16:00',
    title: 'Programação em breve',
    description: 'Atividade a ser definida.',
    type: 'other',
  },
  {
    id: 4,
    day: 'day1',
    time: '16:00 - 16:30',
    title: 'Coffee Break & Networking',
    description: 'Pausa para café, networking e integração da comunidade.',
    type: 'other',
  },
  /*
  {
    id: 5,
    day: 'day1',
    time: '16:30 - 17:30',
    title: 'Workshop',
    description: 'Espaço reservado para workshop prático, dinâmico e interativo de tecnologia livre.',
    type: 'workshop',
    slogan: 'Tema a definir pelo comitê de avaliação de oficinas',
    ctaText: 'Venha ministrar um Workshop',
    ctaLink: GOOGLE_FORM_URL,
    appealText: 'Ensine na prática! Compartilhe o seu conhecimento técnico guiando instalações ou conduzindo laboratórios interativos.',
  },
  */
  {
    id: 5,
    day: 'day1',
    time: '16:30 - 17:30',
    title: 'Programação em breve',
    description: 'Atividade a ser definida.',
    type: 'other',
  },
  /*
  {
    id: 6,
    day: 'day1',
    time: '17:30 - 18:30',
    title: 'Palestra',
    description: 'Espaço reservado para palestra técnica ministrada por membros da comunidade.',
    type: 'talk',
    slogan: 'Tema a definir pelo comitê de avaliação de palestras',
    ctaText: 'Venha dar uma palestra',
    ctaLink: GOOGLE_FORM_URL,
    appealText: 'Mostre seu trabalho! Traga estudos de caso, soluções de infraestrutura e projetos com Debian para o palco principal.',
  },
  */
  {
    id: 6,
    day: 'day1',
    time: '17:30 - 18:30',
    title: 'Programação em breve',
    description: 'Atividade a ser definida.',
    type: 'other',
  },
  /*
  {
    id: 7,
    day: 'day1',
    time: '18:30 - 19:30',
    title: 'Workshop',
    description: 'Espaço reservado para workshop prático, dinâmico e interativo de tecnologia livre.',
    type: 'workshop',
    slogan: 'Tema a definir pelo comitê de avaliação de oficinas',
    ctaText: 'Venha ministrar um Workshop',
    ctaLink: GOOGLE_FORM_URL,
    appealText: 'Conduza uma oficina! Ensine comandos avançados, segurança, redes ou desenvolvimento com Debian em tempo real.',
  },
  */
  {
    id: 7,
    day: 'day1',
    time: '18:30 - 19:30',
    title: 'Programação em breve',
    description: 'Atividade a ser definida.',
    type: 'other',
  },
  /*
  {
    id: 8,
    day: 'day1',
    time: '19:30 - 20:30',
    title: 'Palestra',
    description: 'Espaço reservado para palestra técnica ministrada por membros da comunidade.',
    type: 'talk',
    slogan: 'Tema a definir pelo comitê de avaliação de palestras',
    ctaText: 'Venha dar uma palestra',
    ctaLink: GOOGLE_FORM_URL,
    appealText: 'Fortaleça a rede local! Discuta sobre políticas de inclusão no open source, segurança ou automação com a comunidade.',
  },
  */
  {
    id: 8,
    day: 'day1',
    time: '19:30 - 20:30',
    title: 'Programação em breve',
    description: 'Atividade a ser definida.',
    type: 'other',
  },
  {
    id: 9,
    day: 'day1',
    time: '20:30 - 21:00',
    title: 'Mesa Redonda e Networking',
    description: 'Debate aberto sobre o ecossistema open source local e fechamento do primeiro dia.',
    type: 'other',
  },
  // Day 2: 8h às 17h
  {
    id: 10,
    day: 'day2',
    time: '08:00 - 08:30',
    title: 'Café da Manhã Comunitário',
    description: 'Recepção dos participantes e café da manhã colaborativo para networking.',
    type: 'other',
  },
  /*
  {
    id: 11,
    day: 'day2',
    time: '08:30 - 09:30',
    title: 'Palestra',
    description: 'Espaço reservado para palestra técnica ministrada por membros da comunidade.',
    type: 'talk',
    slogan: 'Tema a definir pelo comitê de avaliação de palestras',
    ctaText: 'Venha dar uma palestra',
    ctaLink: GOOGLE_FORM_URL,
    appealText: 'Inspire a comunidade! Apresente as novidades do Debian, empacotamento, ou debates sobre a filosofia do Software Livre.',
  },
  */
  {
    id: 11,
    day: 'day2',
    time: '08:30 - 09:30',
    title: 'Programação em breve',
    description: 'Atividade a ser definida.',
    type: 'other',
  },
  /*
  {
    id: 12,
    day: 'day2',
    time: '09:30 - 10:30',
    title: 'Workshop',
    description: 'Espaço reservado para workshop prático, dinâmico e interativo de tecnologia livre.',
    type: 'workshop',
    slogan: 'Tema a definir pelo comitê de avaliação de oficinas',
    ctaText: 'Venha ministrar um Workshop',
    ctaLink: GOOGLE_FORM_URL,
    appealText: 'Lidere o aprendizado! Ajude desenvolvedores e administradores de sistemas a dominarem novas soluções baseadas em Linux.',
  },
  */
  {
    id: 12,
    day: 'day2',
    time: '09:30 - 10:30',
    title: 'Programação em breve',
    description: 'Atividade a ser definida.',
    type: 'other',
  },
  {
    id: 13,
    day: 'day2',
    time: '10:30 - 11:00',
    title: 'Coffee Break & Networking',
    description: 'Pausa para café, networking e integração da comunidade.',
    type: 'other',
  },
  /*
  {
    id: 14,
    day: 'day2',
    time: '11:00 - 12:00',
    title: 'Palestra',
    description: 'Espaço reservado para palestra técnica ministrada por membros da comunidade.',
    type: 'talk',
    slogan: 'Tema a definir pelo comitê de avaliação de palestras',
    ctaText: 'Venha dar uma palestra',
    ctaLink: GOOGLE_FORM_URL,
    appealText: 'Fortaleça a rede local! Discuta sobre políticas de inclusão no open source, segurança ou automação com a comunidade.',
  },
  */
  {
    id: 14,
    day: 'day2',
    time: '11:00 - 12:00',
    title: 'Programação em breve',
    description: 'Atividade a ser definida.',
    type: 'other',
  },
  {
    id: 15,
    day: 'day2',
    time: '12:00 - 13:30',
    title: 'Intervalo para Almoço',
    description: 'Almoço livre para networking informal.',
    type: 'other',
  },
  /*
  {
    id: 16,
    day: 'day2',
    time: '13:30 - 14:30',
    title: 'Workshop',
    description: 'Espaço reservado para workshop prático, dinâmico e interativo de tecnologia livre.',
    type: 'workshop',
    slogan: 'Tema a definir pelo comitê de avaliação de oficinas',
    ctaText: 'Venha ministrar um Workshop',
    ctaLink: GOOGLE_FORM_URL,
    appealText: 'Conduza uma oficina! Ensine comandos avançados, segurança, redes ou desenvolvimento com Debian em tempo real.',
  },
  */
  {
    id: 16,
    day: 'day2',
    time: '13:30 - 14:30',
    title: 'Programação em breve',
    description: 'Atividade a ser definida.',
    type: 'other',
  },
  /*
  {
    id: 17,
    day: 'day2',
    time: '14:30 - 15:30',
    title: 'Palestra',
    description: 'Espaço reservado para palestra técnica ministrada por membros da comunidade.',
    type: 'talk',
    slogan: 'Tema a definir pelo comitê de avaliação de palestras',
    ctaText: 'Venha dar uma palestra',
    ctaLink: GOOGLE_FORM_URL,
    appealText: 'Fortaleça a rede local! Discuta sobre políticas de inclusão no open source, segurança ou automação com a comunidade.',
  },
  */
  {
    id: 17,
    day: 'day2',
    time: '14:30 - 15:30',
    title: 'Programação em breve',
    description: 'Atividade a ser definida.',
    type: 'other',
  },
  {
    id: 18,
    day: 'day2',
    time: '15:30 - 16:00',
    title: 'Coffee Break Final',
    description: 'Pausa final para café e networking.',
    type: 'other',
  },
  {
    id: 19,
    day: 'day2',
    time: '16:00 - 17:00',
    title: 'Encerramento e Sorteios',
    description: 'Cerimônia oficial de encerramento do evento com sorteios e agradecimentos.',
    type: 'other',
  },
];

export default function Agenda() {
  // const { data: pageActiveSetting } = trpc.publicSettings.get.useQuery(
  //   { key: 'page_agenda_active' },
  //   { retry: false }
  // );
  // //Para ativar a programação
  // // const isPageActive = pageActiveSetting !== 'false';
  // const isPageActive = false;

  const [selectedDay, setSelectedDay] = useState<'day1' | 'day2' | 'all'>('all');
  const [selectedType, setSelectedType] = useState<string>('all');

  // Block agenda page if page is disabled by admin (Shows "Programação em breve")
  if (true /* !isPageActive */) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-between">
        <Navigation />
        <main className="pt-20 md:pt-24 pb-16 flex-1 flex items-center justify-center p-6 text-center">
          {/*
          <div className="max-w-xl w-full bg-white border border-gray-200 p-8 rounded-3xl shadow-xl relative overflow-hidden">
            <div className="absolute -top-10 -left-10 w-28 h-28 bg-red-500/5 rounded-full blur-xl" />
            <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-purple-500/5 rounded-full blur-xl" />

            <div className="p-4 bg-red-50 text-red-600 border border-red-100 rounded-full w-fit mx-auto mb-6">
              <Clock className="w-8 h-8 mx-auto" />
            </div>

            <h1 className="text-3xl font-black text-gray-900 mb-2">Programação em breve!</h1>
            <p className="text-gray-600 text-sm max-w-sm mx-auto mb-8 leading-relaxed">
              O comitê está finalizando a grade oficial de palestras e workshops do Debian Day João Pessoa 2026. Acompanhe nossas novidades!
            </p>

            <a
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold rounded-xl transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar ao Início
            </a>
          </div>
          */}

          <div className="max-w-2xl w-full px-4 flex flex-col items-center">
            {/* Ambient back glows */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="p-4 bg-red-50 text-red-600 border border-red-100 rounded-full w-fit mb-6">
              <Clock className="w-8 h-8 mx-auto" />
            </div>

            <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight">Programação em breve!</h1>
            <p className="text-base md:text-lg text-gray-600 max-w-xl mx-auto mb-8 leading-relaxed">
              O comitê está finalizando a grade oficial de palestras e workshops do Debian Day João Pessoa 2026. Acompanhe nossas novidades!
            </p>

            <a
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar ao Início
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
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="pt-16 md:pt-20">
        <HeroCarousel page="agenda" />
      </div>
      <div className="py-16">
        <div className="container">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              Programação em breve
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl">
              Confira toda a programação do Debian Day João Pessoa 2026. Palestras, workshops, networking e muito mais!
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="w-5 h-5 text-red-600" />
                <span className="text-sm text-gray-600">Dias</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">2</p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-5 h-5 text-red-600" />
                <span className="text-sm text-gray-600">Atividades</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">{scheduleItems.length}</p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Mic className="w-5 h-5 text-red-600" />
                <span className="text-sm text-gray-600">Palestras</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {scheduleItems.filter((i) => i.type === 'talk').length}
              </p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Laptop className="w-5 h-5 text-red-600" />
                <span className="text-sm text-gray-600">Workshops</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {scheduleItems.filter((i) => i.type === 'workshop').length}
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg p-6 shadow-sm mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-red-600" />
              <h3 className="font-bold text-gray-900">Filtrar Programação</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Day Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Dia do Evento
                </label>
                <div className="flex gap-2 flex-wrap">
                  {['all', 'day1', 'day2'].map((day) => (
                    <button
                      key={day}
                      onClick={() => setSelectedDay(day as 'day1' | 'day2' | 'all')}
                      className={`px-4 py-2 rounded font-medium transition-colors ${selectedDay === day
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                      {day === 'all' ? 'Todos' : day === 'day1' ? '14 de Agosto' : '15 de Agosto'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Type Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Tipo de Atividade
                </label>
                <div className="flex gap-2 flex-wrap">
                  {['all', 'talk', 'workshop'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setSelectedType(type)}
                      className={`px-4 py-2 rounded font-medium transition-colors ${selectedType === type
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                      {type === 'all'
                        ? 'Todos'
                        : type === 'talk'
                          ? 'Palestras'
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
                  className={`border-l-4 p-5 rounded-xl hover:shadow-md transition-all duration-300 bg-gray-50 ${item.type === 'talk'
                    ? 'border-red-600 shadow-sm'
                    : item.type === 'workshop'
                      ? 'border-purple-600 shadow-sm bg-purple-50/5'
                      : 'border-gray-300'
                    }`}
                >
                  <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                    {/* Main content info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="w-4 h-4 text-red-600 flex-shrink-0" />
                        <span className="font-bold text-sm text-gray-900">{item.time}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-lg text-gray-900 tracking-tight leading-snug">
                          {item.title}
                        </h4>
                        {item.type === 'workshop' && (
                          <span className="px-2 py-0.5 text-[9px] font-bold bg-purple-100 text-purple-700 rounded-full uppercase tracking-wider">
                            Oficina
                          </span>
                        )}
                        {item.type === 'talk' && (
                          <span className="px-2 py-0.5 text-[9px] font-bold bg-red-100 text-red-700 rounded-full uppercase tracking-wider">
                            Apresentação
                          </span>
                        )}
                      </div>

                      {item.slogan && (
                        <p className="text-xs text-gray-500 font-medium italic mt-1 tracking-wide">
                          {item.slogan}
                        </p>
                      )}

                      <p className="text-sm text-gray-600 mt-2.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    {/* Dotted CTA submit area */}
                    {(item.type === 'talk' || item.type === 'workshop') && (
                      <div className={`flex flex-col gap-2.5 md:border-l md:border-gray-200 md:pl-5 w-full md:w-80 mt-3 md:mt-0 flex-shrink-0 bg-white border border-dashed rounded-xl p-4 shadow-sm hover:shadow transition-all ${item.type === 'talk' ? 'border-red-200 hover:border-red-400' : 'border-purple-200 hover:border-purple-400'
                        }`}>
                        <div className="flex items-center gap-2">
                          <span className="text-base">{item.type === 'talk' ? <Mic className="w-4 h-4 text-red-600" /> : <Laptop className="w-4 h-4 text-purple-600" />}</span>
                          <p className={`font-bold text-[10px] uppercase tracking-wider ${item.type === 'talk' ? 'text-red-600' : 'text-purple-600'
                            }`}>Espaço do Palestrante</p>
                        </div>

                        <p className="text-[11px] text-gray-500 leading-normal">
                          {item.appealText}
                        </p>

                        <a
                          href={item.ctaLink || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`mt-1.5 w-full py-2 px-3 border font-bold text-xs rounded-lg transition-all duration-200 text-center flex items-center justify-center shadow-sm cursor-pointer ${item.type === 'talk'
                            ? 'bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border-red-200 hover:border-transparent'
                            : 'bg-purple-50 hover:bg-purple-600 text-purple-600 hover:text-white border-purple-200 hover:border-transparent'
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
              <div className="bg-white rounded-lg p-12 text-center">
                <p className="text-gray-600 text-lg">
                  Nenhuma atividade encontrada com os filtros selecionados.
                </p>
              </div>
            )}
          </div>

          {/* Day Overview Cards */}
          <div className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Day 1 */}
            <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-8 border-2 border-red-600">
              <h3 className="text-2xl font-bold mb-4 text-gray-900">
                14 de Agosto
              </h3>
              <div className="space-y-2 text-sm text-gray-700">
                <p>
                  <span className="font-semibold">Total de atividades:</span> {day1Items.length}
                </p>
                <p>
                  <span className="font-semibold">Palestras:</span>{' '}
                  {day1Items.filter((i) => i.type === 'talk').length}
                </p>
                <p>
                  <span className="font-semibold">Workshops:</span>{' '}
                  {day1Items.filter((i) => i.type === 'workshop').length}
                </p>
                <p>
                  <span className="font-semibold">Horário:</span> 08:00 - 15:00
                </p>
              </div>
            </div>

            {/* Day 2 */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-8 border-2 border-purple-600">
              <h3 className="text-2xl font-bold mb-4 text-gray-900">
                15 de Agosto
              </h3>
              <div className="space-y-2 text-sm text-gray-700">
                <p>
                  <span className="font-semibold">Total de atividades:</span> {day2Items.length}
                </p>
                <p>
                  <span className="font-semibold">Palestras:</span>{' '}
                  {day2Items.filter((i) => i.type === 'talk').length}
                </p>
                <p>
                  <span className="font-semibold">Workshops:</span>{' '}
                  {day2Items.filter((i) => i.type === 'workshop').length}
                </p>
                <p>
                  <span className="font-semibold">Horário:</span> 08:30 - 13:00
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
