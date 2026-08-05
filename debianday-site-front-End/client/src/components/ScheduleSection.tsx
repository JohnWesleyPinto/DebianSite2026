import { useState } from 'react';
import { Clock, Mic, Laptop, Calendar } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface ScheduleItem {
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

export default function ScheduleSection() {
  const { language } = useLanguage();

  const scheduleItems: ScheduleItem[] = [
    // Day 1: 14 de Agosto (14:30 às 21:00)
    {
      day: 'day1',
      time: '14:30 - 17:00',
      title: 'Installfest (Parte 1)',
      description: language === 'en-US'
        ? 'Practical workshop dedicated to installing the Debian operating system. Bring your computer and receive help from experienced users to configure the system, drivers, and clear doubts. Free and open to beginners. (Support team; Location: Lab1)'
        : 'Oficina prática dedicada à instalação do sistema operacional Debian. Traga seu computador e receba ajuda de usuários experientes para configurar o sistema, configurar drivers e tirar dúvidas. Atividade gratuita e aberta a iniciantes. (Equipe de apoio; Local: Lab1)',
      type: 'workshop',
    },
    {
      day: 'day1',
      time: '14:30 - 17:00',
      title: language === 'en-US' ? 'Packaging with Debian Developer (Parte 1)' : 'Empacotamento com Debian Developer (Parte 1)',
      description: language === 'en-US'
        ? 'Practical workshop on packaging with Debian Developer conducted directly by an official Debian Developer (DD). (Support team; Location: Lab 02)'
        : 'Oficina prática sobre empacotamento com Debian Developer conduzida diretamente por um Debian Developer (DD) oficial. (Equipe de apoio; Local: Lab 02)',
      type: 'workshop',
    },
    {
      day: 'day1',
      time: '17:00 - 18:00',
      title: 'Coffee Break & Intervalo',
      description: language === 'en-US'
        ? 'Break for networking, coffee break, and community integration.'
        : 'Pausa para lanche, networking e integração da comunidade.',
      type: 'other',
    },
    {
      day: 'day1',
      time: '18:00 - 21:00',
      title: language === 'en-US' ? 'Debian for AppSec' : 'Debian para AppSec',
      description: language === 'en-US'
        ? 'Learn how to use Debian as a stable and secure platform for Application Security (AppSec). The session covers system configuration and the use of essential code analysis (SAST) and testing tools (DAST). (Support team; Location: Lab1)'
        : 'Aprenda a usar o Debian como plataforma estável e segura para Segurança de Aplicações (AppSec). O encontro aborda a configuração do sistema e o uso de ferramentas essenciais de análise de código (SAST) e testes (DAST). (Equipe de apoio; Local: Lab1)',
      type: 'workshop',
    },
    {
      day: 'day1',
      time: '18:00 - 21:00',
      title: language === 'en-US' ? 'Packaging with Debian Developer (Parte 2)' : 'Empacotamento com Debian Developer (Parte 2)',
      description: language === 'en-US'
        ? 'Continuation of the workshop on packaging with Debian Developer conducted by an official Debian Developer (DD). (Support team; Location: Lab 02)'
        : 'Continuação da oficina prática de empacotamento com Debian Developer conduzida por um Debian Developer (DD) oficial. (Equipe de apoio; Local: Lab 02)',
      type: 'workshop',
    },
    // Day 2: 8h às 18h05
    {
      day: 'day2',
      time: '08:00 - 08:30',
      title: language === 'en-US' ? 'Registration' : 'Credenciamento',
      description: language === 'en-US' ? 'Attendee reception' : 'Recepção do público',
      type: 'other',
    },
    {
      day: 'day2',
      time: '08:30 - 08:45',
      title: language === 'en-US' ? 'Official Opening' : 'Abertura Oficial',
      description: language === 'en-US' ? 'Welcome, schedule and announcements' : 'Boas-vindas, agenda e avisos',
      type: 'other',
    },
    {
      day: 'day2',
      time: '08:55 - 09:10',
      title: language === 'en-US' ? 'Community Projects' : 'Projetos da Comunidade',
      description: language === 'en-US' ? 'Call for volunteers and technical overview' : 'Chamada de voluntários e panorama técnico',
      type: 'other',
    },
    {
      day: 'day2',
      time: '09:20 - 09:30',
      title: language === 'en-US' ? 'Social Project' : 'Projeto Social',
      description: language === 'en-US' ? 'Guest social initiative' : 'Iniciativa social convidada',
      type: 'other',
    },
    {
      day: 'day2',
      time: '09:40 - 09:45',
      title: language === 'en-US' ? 'Cultural Project Poll¹' : 'Enquete Projeto Cultural ¹',
      description: language === 'en-US' ? 'Quick interactive panel' : 'Painel interativo rápido',
      type: 'other',
    },
    {
      day: 'day2',
      time: '09:55 - 10:10',
      title: language === 'en-US' ? 'Morning Coffee break' : 'Coffee-break Manhã',
      description: language === 'en-US' ? 'Break for snack and networking' : 'Intervalo para lanche e networking',
      type: 'other',
    },
    {
      day: 'day2',
      time: '10:15 - 10:20',
      title: language === 'en-US' ? 'Institutional Support: UFPB' : 'Apoio Institucional: UFPB',
      description: language === 'en-US' ? 'Welcome and presentation by partner' : 'Apresentação/boas-vindas do parceiro',
      type: 'other',
    },
    {
      day: 'day2',
      time: '10:20 - 10:25',
      title: language === 'en-US' ? 'Institutional Support: UNIESP' : 'Apoio Institucional: UNIESP',
      description: language === 'en-US' ? 'Welcome and presentation by partner' : 'Apresentação/boas-vindas do parceiro',
      type: 'other',
    },
    {
      day: 'day2',
      time: '10:30 - 10:55',
      title: language === 'en-US' ? 'SEBRAE Space' : 'Espaço SEBRAE',
      description: language === 'en-US' ? 'Partner presentation' : 'Apresentação do parceiro',
      type: 'other',
    },
    {
      day: 'day2',
      time: '11:05 - 11:30',
      title: language === 'en-US' ? 'Talk 1 - Coming Soon' : 'Palestra 01 - Em breve',
      description: language === 'en-US' ? 'Technical slot - To be defined' : 'Slot Técnico — A definir',
      type: 'talk',
    },
    {
      day: 'day2',
      time: '11:40 - 12:05',
      title: language === 'en-US' ? 'Talk 2 - Coming Soon' : 'Palestra 02 - Em breve',
      description: language === 'en-US' ? 'Technical slot - To be defined' : 'Slot Técnico — A definir',
      type: 'talk',
    },
    {
      day: 'day2',
      time: '12:15 - 13:30',
      title: language === 'en-US' ? 'Lunchtime' : 'Lunchtime',
      description: language === 'en-US' ? 'Free break for lunch and networking' : 'Intervalo livre para almoço e networking',
      type: 'other',
    },
    {
      day: 'day2',
      time: '13:30 - 13:35',
      title: language === 'en-US' ? 'Return and Announcements' : 'Retorno e Avisos',
      description: language === 'en-US' ? 'Calling people back for the afternoon' : 'Chamada de pessoal para a tarde',
      type: 'other',
    },
    {
      day: 'day2',
      time: '13:35 - 13:55',
      title: language === 'en-US' ? 'Light Talks Block' : 'Bloco de Light Talks',
      description: language === 'en-US' ? 'Short sessions - To be defined' : 'Sessões curtas — A definir',
      type: 'talk',
    },
    {
      day: 'day2',
      time: '13:55 - 14:20',
      title: language === 'en-US' ? 'Talk 3 - Coming Soon' : 'Palestra 03 - Em breve',
      description: language === 'en-US' ? 'Technical slot - To be defined' : 'Slot Técnico — A definir',
      type: 'talk',
    },
    {
      day: 'day2',
      time: '14:30 - 14:55',
      title: language === 'en-US' ? 'Talk 4 - Coming Soon' : 'Palestra 04 - Em breve',
      description: language === 'en-US' ? 'Technical slot - To be defined' : 'Slot Técnico — A definir',
      type: 'talk',
    },
    {
      day: 'day2',
      time: '15:05 - 15:30',
      title: language === 'en-US' ? 'Talk 5 - Coming Soon' : 'Palestra 05 - Em breve',
      description: language === 'en-US' ? 'Technical slot - To be defined' : 'Slot Técnico — A definir',
      type: 'talk',
    },
    {
      day: 'day2',
      time: '15:40 - 16:05',
      title: language === 'en-US' ? 'Talk 6 - Coming Soon' : 'Palestra 06 - Em breve',
      description: language === 'en-US' ? 'Technical slot - To be defined' : 'Slot Técnico — A definir',
      type: 'talk',
    },
    {
      day: 'day2',
      time: '16:15 - 16:40',
      title: language === 'en-US' ? 'Official Photo, Debian Cake & Coffee Break' : 'Foto Oficial, Bolo Debian & Coffee-break',
      description: language === 'en-US' ? 'Event photo and celebration' : 'Registro do evento e celebração',
      type: 'other',
    },
    {
      day: 'day2',
      time: '16:40 - 17:10',
      title: language === 'en-US' ? 'Games & Interaction' : 'Games & Interação',
      description: language === 'en-US' ? 'Interactive activities and giveaways' : 'Dinâmica com o público e sorteios',
      type: 'other',
    },
    {
      day: 'day2',
      time: '17:10 - 17:50',
      title: language === 'en-US' ? 'Round Table ²' : 'Mesa Redonda ²',
      description: language === 'en-US' ? 'Debate and reading of the Cultural Poll' : 'Debate e leitura da Enquete Cultural',
      type: 'other',
    },
    {
      day: 'day2',
      time: '17:50 - 18:05',
      title: language === 'en-US' ? 'Closing Ceremony' : 'Encerramento',
      description: language === 'en-US' ? 'Thank you and closing (End: 18:05)' : 'Agradecimentos e fechamento (Fim: 18:05)',
      type: 'other',
    },
  ];

  const [activeDay, setActiveDay] = useState<'day1' | 'day2'>('day1');

  const day1 = scheduleItems.filter((item) => item.day === 'day1');
  const day2 = scheduleItems.filter((item) => item.day === 'day2');

  // Render CFP block if schedule page is disabled by Admin
  if (false /* !isPageActive */) {
    return (
      <section id="schedule" className="py-16 md:py-24 bg-gray-50 dark:bg-slate-950 overflow-hidden relative transition-colors duration-300">
        {/* Ambient back glows */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="container relative z-10 max-w-4xl mx-auto px-4 text-center">
          <div className="p-4 bg-red-50 dark:bg-red-955/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/35 rounded-full w-fit mx-auto mb-6">
            <Clock className="w-8 h-8" />
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mt-4 mb-4 tracking-tight">
            {language === 'en-US' ? 'Schedule Coming Soon!' : 'Programação em breve!'}
          </h2>
          <p className="text-base md:text-lg text-gray-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
            {language === 'en-US'
              ? 'The committee is finalizing the official schedule of talks and workshops for Debian Day João Pessoa 2026. Stay tuned!'
              : 'O comitê está finalizando a grade oficial de palestras e workshops do Debian Day João Pessoa 2026. Acompanhe nossas novidades!'}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="schedule" className="py-16 md:py-24 bg-white dark:bg-slate-900 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl md:text-5xl font-bold mb-8 text-center text-gray-900 dark:text-white">
          {language === 'en-US' ? 'Schedule' : 'Programação'}
        </h2>

        {/* Day Selector Tabs */}
        <div className="flex justify-center gap-3 mb-12">
          <button
            onClick={() => setActiveDay('day1')}
            className={`px-6 py-3 rounded-xl font-bold text-sm md:text-base transition-all duration-300 shadow-sm cursor-pointer border ${
              activeDay === 'day1'
                ? 'bg-red-600 text-white border-transparent shadow-md scale-[1.02]'
                : 'bg-gray-50 dark:bg-slate-950 text-gray-700 dark:text-slate-300 border-gray-200 dark:border-slate-800 hover:bg-gray-100 dark:hover:bg-slate-900'
            }`}
          >
            {language === 'en-US' ? 'August 14 (Friday)' : '14 de Agosto (Sexta-feira)'}
          </button>
          <button
            onClick={() => setActiveDay('day2')}
            className={`px-6 py-3 rounded-xl font-bold text-sm md:text-base transition-all duration-300 shadow-sm cursor-pointer border ${
              activeDay === 'day2'
                ? 'bg-red-600 text-white border-transparent shadow-md scale-[1.02]'
                : 'bg-gray-50 dark:bg-slate-950 text-gray-700 dark:text-slate-300 border-gray-200 dark:border-slate-800 hover:bg-gray-100 dark:hover:bg-slate-900'
            }`}
          >
            {language === 'en-US' ? 'August 15 (Saturday)' : '15 de Agosto (Sábado)'}
          </button>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {(activeDay === 'day1' ? day1 : day2).map((item, index) => (
            <div
              key={index}
              className={`border-l-4 p-5 rounded-xl hover:shadow-md transition-all duration-300 bg-gray-50 dark:bg-slate-950 border-gray-300 dark:border-slate-800 ${
                item.type === 'talk'
                  ? 'border-l-red-600 shadow-sm bg-white dark:bg-slate-900'
                  : item.type === 'workshop'
                  ? 'border-l-purple-600 shadow-sm bg-purple-50/5 dark:bg-purple-950/5'
                  : 'border-l-gray-350 dark:border-l-slate-700'
              }`}
            >
              <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center">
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
                      <span className="px-2 py-0.5 text-[9px] font-bold bg-purple-100 dark:bg-purple-955/40 text-purple-700 dark:text-purple-450 rounded-full uppercase tracking-wider">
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
          ))}
        </div>
      </div>
    </section>
  );
}
