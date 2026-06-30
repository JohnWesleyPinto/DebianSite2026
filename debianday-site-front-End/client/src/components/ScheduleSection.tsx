import { Clock, Mic, Laptop, Calendar } from 'lucide-react';
import { trpc } from '@/lib/trpc';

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

const scheduleItems: ScheduleItem[] = [
  // Day 1: 14h às 21h
  {
    day: 'day1',
    time: '14:00 - 14:30',
    title: 'Credenciamento e Boas-vindas',
    description: 'Recepção dos participantes e credenciamento inicial.',
    type: 'other',
  },
  {
    day: 'day1',
    time: '14:30 - 15:00',
    title: 'Abertura Oficial',
    description: 'Boas-vindas, apresentação da comissão Debian Paraíba e da programação oficial.',
    type: 'other',
  },
  {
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
  {
    day: 'day1',
    time: '16:00 - 16:30',
    title: 'Coffee Break & Networking',
    description: 'Pausa para café, networking e integração da comunidade.',
    type: 'other',
  },
  {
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
  {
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
  {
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
  {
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
  {
    day: 'day1',
    time: '20:30 - 21:00',
    title: 'Mesa Redonda e Networking',
    description: 'Debate aberto sobre o ecossistema open source local e fechamento do primeiro dia.',
    type: 'other',
  },
  // Day 2: 8h às 17h
  {
    day: 'day2',
    time: '08:00 - 08:30',
    title: 'Café da Manhã Comunitário',
    description: 'Recepção dos participantes e café da manhã colaborativo para networking.',
    type: 'other',
  },
  {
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
  {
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
  {
    day: 'day2',
    time: '10:30 - 11:00',
    title: 'Coffee Break & Networking',
    description: 'Pausa para café, networking e integração da comunidade.',
    type: 'other',
  },
  {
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
  {
    day: 'day2',
    time: '12:00 - 13:30',
    title: 'Intervalo para Almoço',
    description: 'Almoço livre para networking informal.',
    type: 'other',
  },
  {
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
  {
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
  {
    day: 'day2',
    time: '15:30 - 16:00',
    title: 'Coffee Break Final',
    description: 'Pausa final para café e networking.',
    type: 'other',
  },
  {
    day: 'day2',
    time: '16:00 - 17:00',
    title: 'Encerramento e Sorteios',
    description: 'Cerimônia oficial de encerramento do evento com sorteios e agradecimentos.',
    type: 'other',
  },
];

export default function ScheduleSection() {
  // const { data: pageActiveSetting } = trpc.publicSettings.get.useQuery(
  //   { key: 'page_agenda_active' },
  //   { retry: false }
  // );
  // const isPageActive = pageActiveSetting !== 'false';

  const day1 = scheduleItems.filter((item) => item.day === 'day1');
  const day2 = scheduleItems.filter((item) => item.day === 'day2');

  // Render CFP block if schedule page is disabled by Admin
  if (true /* !isPageActive */) {
    return (
      <section id="schedule" className="py-16 md:py-24 bg-gray-50 overflow-hidden relative">
        {/* Ambient back glows */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="container relative z-10 max-w-4xl mx-auto px-4 text-center">
          <div className="p-4 bg-red-50 text-red-600 border border-red-100 rounded-full w-fit mx-auto mb-6">
            <Clock className="w-8 h-8" />
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 mt-4 mb-4 tracking-tight">
            Programação em breve!
          </h2>
          <p className="text-base md:text-lg text-gray-600 max-w-xl mx-auto">
            O comitê está finalizando a grade oficial de palestras e workshops do Debian Day João Pessoa 2026. Acompanhe nossas novidades!
          </p>
        </div>

        {/*
        <div className="container relative z-10 max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-red-100/70 text-red-700 text-xs font-extrabold tracking-wider uppercase border border-red-200">
              Submissões Abertas!
            </span>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mt-4 mb-4 tracking-tight">
              Faça Parte da Programação Oficial
            </h2>
            <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto">
              Seja parte da história do Debian Day João Pessoa 2026. Compartilhe sua experiência prático-teórica com a vibrante comunidade de Software Livre da Paraíba!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Palestras Card * /}
            <div className="bg-white border border-gray-200 p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 relative overflow-hidden group hover:-translate-y-1">
              <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-bl-full transition-all group-hover:scale-110" />
              <div className="p-4 bg-red-50 text-red-600 border border-red-100 rounded-2xl w-fit mb-6">
                <Mic className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">Chamada para Palestras</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-6">
                Tem algum caso de uso do Debian, um projeto open source bacana, ou gostaria de debater sobre privacidade, desenvolvimento ou infraestrutura? Envie sua proposta de palestra técnica ou conceitual.
              </p>
              <ul className="space-y-2.5 mb-8 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <span className="text-red-500">✔</span> Duração sugerida: 40 a 50 minutos
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-red-500">✔</span> Foco em Software Livre e compartilhamento de ideias
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-red-500">✔</span> Ganhe visibilidade e faça network na área
                </li>
              </ul>
              <a
                href={GOOGLE_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl transition-all duration-200 text-center flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg"
              >
                <span>Submeter Palestra</span>
              </a>
            </div>

            {/* Workshops Card * /}
            <div className="bg-white border border-gray-200 p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 relative overflow-hidden group hover:-translate-y-1">
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-bl-full transition-all group-hover:scale-110" />
              <div className="p-4 bg-purple-50 text-purple-600 border border-purple-100 rounded-2xl w-fit mb-6">
                <Laptop className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">Chamada para Workshops</h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-6">
                Prefere ensinar na prática? Conduza um workshop prático focado em instalação, configuração de servidores, desenvolvimento com Linux, empacotamento Debian ou qualquer laboratório hands-on.
              </p>
              <ul className="space-y-2.5 mb-8 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <span className="text-purple-500">✔</span> Duração sugerida: 1h a 2h de laboratório
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-purple-500">✔</span> Ensino prático orientado a comandos ou ferramentas
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-purple-500">✔</span> Estrutura completa de laboratórios disponível
                </li>
              </ul>
              <a
                href={GOOGLE_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm rounded-xl transition-all duration-200 text-center flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg"
              >
                <span>Submeter Workshop</span>
              </a>
            </div>
          </div>

          {/* Event Hours Info Box * /}
          <div className="bg-gradient-to-r from-red-50 to-purple-50 border border-red-100 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
            <div className="flex items-center gap-4 text-left">
              <div className="p-3 bg-white shadow-sm rounded-2xl text-2xl flex-shrink-0">
                <Clock className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 text-base">Horários Estimados das Atividades</h4>
                <p className="text-gray-500 text-sm mt-0.5">Organize seu tempo! Veja a previsão de duração média do evento para submeter sua atividade:</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto text-center">
              <div className="px-5 py-3.5 bg-white border border-gray-150 rounded-2xl flex-1 md:flex-initial shadow-sm">
                <p className="text-[10px] text-red-600 font-bold uppercase tracking-wider">Dia 14 (Sexta)</p>
                <p className="font-extrabold text-gray-900 text-base mt-0.5">14h às 21h</p>
              </div>
              <div className="px-5 py-3.5 bg-white border border-gray-150 rounded-2xl flex-1 md:flex-initial shadow-sm">
                <p className="text-[10px] text-purple-600 font-bold uppercase tracking-wider">Dia 15 (Sábado)</p>
                <p className="font-extrabold text-gray-900 text-base mt-0.5">08h às 17h</p>
              </div>
            </div>
          </div>
        </div>
        */}
      </section>
    );
  }

  return (
    <section id="schedule" className="py-16 md:py-24 bg-white">
      <div className="container">
        <h2 className="text-4xl md:text-5xl font-bold mb-12 text-center text-gray-900">
          Programação
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Day 1 */}
          <div>
            <h3 className="text-2xl font-bold mb-6 text-red-600 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-red-600" />
              14 de Agosto (Sexta-feira)
            </h3>
            <div className="space-y-4">
              {day1.map((item, index) => (
                <div
                  key={index}
                  className={`border-l-4 p-5 rounded-xl hover:shadow-md transition-all duration-300 bg-gray-50 ${
                    item.type === 'talk'
                      ? 'border-red-600 shadow-sm'
                      : item.type === 'workshop'
                      ? 'border-purple-600 shadow-sm bg-purple-50/5'
                      : 'border-gray-300'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center">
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

                    {(item.type === 'talk' || item.type === 'workshop') && (
                      <div className={`flex flex-col gap-2.5 sm:border-l sm:border-gray-200 sm:pl-5 w-full sm:w-80 mt-3 sm:mt-0 flex-shrink-0 bg-white border border-dashed rounded-xl p-4 shadow-sm hover:shadow transition-all ${
                        item.type === 'talk' ? 'border-red-200 hover:border-red-400' : 'border-purple-200 hover:border-purple-400'
                      }`}>
                        <div className="flex items-center gap-2">
                          <span className="text-base">{item.type === 'talk' ? <Mic className="w-4 h-4 text-red-600" /> : <Laptop className="w-4 h-4 text-purple-600" />}</span>
                          <p className={`font-bold text-[10px] uppercase tracking-wider ${
                            item.type === 'talk' ? 'text-red-600' : 'text-purple-600'
                          }`}>Espaço do Palestrante</p>
                        </div>
                        
                        <p className="text-[11px] text-gray-500 leading-normal">
                          {item.appealText}
                        </p>

                        <a
                          href={item.ctaLink || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`mt-1.5 w-full py-2 px-3 border font-bold text-xs rounded-lg transition-all duration-200 text-center flex items-center justify-center shadow-sm cursor-pointer ${
                            item.type === 'talk'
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
              ))}
            </div>
          </div>

          {/* Day 2 */}
          <div>
            <h3 className="text-2xl font-bold mb-6 text-red-600 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-red-600" />
              15 de Agosto (Sábado)
            </h3>
            <div className="space-y-4">
              {day2.map((item, index) => (
                <div
                  key={index}
                  className={`border-l-4 p-5 rounded-xl hover:shadow-md transition-all duration-300 bg-gray-50 ${
                    item.type === 'talk'
                      ? 'border-red-600 shadow-sm'
                      : item.type === 'workshop'
                      ? 'border-purple-600 shadow-sm bg-purple-50/5'
                      : 'border-gray-300'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center">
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

                    {(item.type === 'talk' || item.type === 'workshop') && (
                      <div className={`flex flex-col gap-2.5 sm:border-l sm:border-gray-200 sm:pl-5 w-full sm:w-80 mt-3 sm:mt-0 flex-shrink-0 bg-white border border-dashed rounded-xl p-4 shadow-sm hover:shadow transition-all ${
                        item.type === 'talk' ? 'border-red-200 hover:border-red-400' : 'border-purple-200 hover:border-purple-400'
                      }`}>
                        <div className="flex items-center gap-2">
                          <span className="text-base">{item.type === 'talk' ? <Mic className="w-4 h-4 text-red-600" /> : <Laptop className="w-4 h-4 text-purple-600" />}</span>
                          <p className={`font-bold text-[10px] uppercase tracking-wider ${
                            item.type === 'talk' ? 'text-red-600' : 'text-purple-600'
                          }`}>Espaço do Palestrante</p>
                        </div>
                        
                        <p className="text-[11px] text-gray-500 leading-normal">
                          {item.appealText}
                        </p>

                        <a
                          href={item.ctaLink || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`mt-1.5 w-full py-2 px-3 border font-bold text-xs rounded-lg transition-all duration-200 text-center flex items-center justify-center shadow-sm cursor-pointer ${
                            item.type === 'talk'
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
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

