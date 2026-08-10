import React from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import {
  Linkedin, Github, Users, ShieldAlert, Award, ArrowLeft, AlertCircle,
  Settings, Megaphone, UserCheck, Mic, Palette, Code, Send
} from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { useLanguage } from '@/contexts/LanguageContext';

interface Member {
  name: string;
  role?: string;
  linkedin?: string;
  github?: string;
  avatar?: string;
  iconName?: string;
}

const communityMembers: Member[] = [
  {
    name: "Debian Paraíba",
    role: "Grupo Local de Usuários Debian",
    linkedin: "",
    avatar: "/images/debian-paraiba.png"
  }
];

export default function Organizacao() {
  const { t, language } = useLanguage();

  const { data: pageActiveSetting } = trpc.publicSettings.get.useQuery(
    { key: 'page_organizacao_active' },
    { retry: false }
  );
  const isPageActive = pageActiveSetting !== 'false';

  const organizers: Member[] = [
    {
      name: "Rafael Rocha",
      role: language === 'en-US' ? "General Coordination" : "Coordenação Geral",
      linkedin: "https://www.linkedin.com/in/rafael-rocha-3b662a4",
      avatar: "/images/rafael-rocha.jpg",
      iconName: "ShieldAlert"
    }
  ];

  const volunteers: Member[] = [
    {
      name: "Camila Lima Sousa",
      role: language === 'en-US' ? "Marketing & Support" : "Marketing & Apoio",
      linkedin: "https://www.linkedin.com/in/camila-lima-sousa-cls",
      avatar: "/images/camila-lima.jpg",
      iconName: "Palette"
    },
    {
      name: "Eduardo Araujo",
      role: language === 'en-US' ? "Projects" : "Projeto",
      linkedin: "https://www.linkedin.com/in/edgerunnerml",
      avatar: "/images/eduardo-araujo.jpg",
      iconName: "Settings"
    },
    {
      name: "Isadora Garcez Alves",
      role: language === 'en-US' ? "Marketing" : "Marketing",
      linkedin: "https://www.linkedin.com/in/isadoragarcez",
      avatar: "/images/isadora-garcez.jpg",
      iconName: "Megaphone"
    },
    {
      name: "Joás Gomes",
      role: language === 'en-US' ? "Support" : "Apoio",
      avatar: "/images/joas-gomes.jpg",
      iconName: "UserCheck"
    },
    {
      name: "John Wesley",
      role: language === 'en-US' ? "Visual & Developer" : "Visual & Desenvolvedor",
      linkedin: "https://www.linkedin.com/in/john-moreira-pinto/",
      avatar: "/images/john-wesley.jpg",
      iconName: "Code"
    },
    {
      name: "Lucas Adryell Ramalho",
      role: language === 'en-US' ? "Visual & Developer" : "Visual & Desenvolvedor",
      linkedin: "https://www.linkedin.com/in/lucasadramalho/",
      iconName: "Code"
    },
    {
      name: "Lucas Aprígio",
      role: language === 'en-US' ? "Marketing & Projects" : "Marketing & Projetos",
      github: "https://github.com/LucasAprOli",
      avatar: "/images/lucas-aprigio.jpg",
      iconName: "Megaphone"
    }
  ];

  const renderSection = (title: string, icon: React.ReactNode, members: Member[], description: string, isCargo: boolean = false) => (
    <div className="mb-16">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-red-50 dark:bg-red-955/20 text-red-600 dark:text-red-400 rounded-xl border border-red-100 dark:border-red-900/35 shadow-sm flex-shrink-0">
          {icon}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h2>
          <p className="text-gray-500 dark:text-slate-400 text-sm">{description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {members.map((member, index) => {
          const hasAvatar = !!member.avatar;

          if (isCargo && !hasAvatar) {
            let CargoIcon = ShieldAlert;
            if (member.iconName === 'Settings') CargoIcon = Settings;
            else if (member.iconName === 'Megaphone') CargoIcon = Megaphone;
            else if (member.iconName === 'UserCheck') CargoIcon = UserCheck;
            else if (member.iconName === 'Mic') CargoIcon = Mic;
            else if (member.iconName === 'Palette') CargoIcon = Palette;
            else if (member.iconName === 'Code') CargoIcon = Code;

            return (
              <div
                key={index}
                className="group relative bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:border-red-655/30 rounded-2xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-red-50/0 via-red-50/0 to-red-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-955/20 border border-red-100 dark:border-red-900/35 flex items-center justify-center text-red-655 dark:text-red-400 group-hover:bg-red-600 group-hover:text-white transition-all duration-300 flex-shrink-0 shadow-sm">
                  <CargoIcon className="w-6 h-6 transition-transform duration-300 group-hover:scale-110" />
                </div>

                <div className="flex-1 min-w-0 z-10">
                  <h3 className="text-base font-bold text-gray-900 dark:text-white leading-snug group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors duration-300">
                    {member.name}
                  </h3>
                  <p className="text-gray-500 dark:text-slate-400 text-xs mt-1 font-medium">
                    {member.role || (language === 'en-US' ? "Debian Day JP 2026 Committee" : "Comissão Debian Day JP 2026")}
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    {member.linkedin && (
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold transition-colors"
                      >
                        <Linkedin className="w-3.5 h-3.5" />
                        <span>LinkedIn</span>
                      </a>
                    )}
                    {member.github && (
                      <a
                        href={member.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-gray-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white font-semibold transition-colors"
                      >
                        <Github className="w-3.5 h-3.5" />
                        <span>GitHub</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div
              key={index}
              className="group relative bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:border-red-655/20 rounded-2xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-red-50/0 via-red-50/0 to-red-50/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              {member.avatar ? (
                <img
                  src={member.avatar}
                  alt={member.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-gray-200 dark:border-slate-800 group-hover:border-red-500 transition-colors duration-300 flex-shrink-0 shadow-sm"
                />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-955/20 border border-red-100 dark:border-red-900/35 flex items-center justify-center text-red-655 dark:text-red-400 group-hover:bg-red-600 group-hover:text-white transition-all duration-300 flex-shrink-0 shadow-sm">
                  <Code className="w-6 h-6" />
                </div>
              )}

              <div className="flex-1 min-w-0 z-10">
                <h3 className="text-base font-bold text-gray-900 dark:text-white truncate group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors duration-300">
                  {member.name}
                </h3>
                <p className="text-gray-500 dark:text-slate-400 text-xs truncate mb-1.5 font-medium">{member.role}</p>

                <div className="flex items-center gap-3">
                  {member.linkedin && (
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold transition-colors"
                    >
                      <Linkedin className="w-3.5 h-3.5" />
                      <span>LinkedIn</span>
                    </a>
                  )}
                  {member.github && (
                    <a
                      href={member.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-gray-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white font-semibold transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (!isPageActive) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex flex-col justify-between">
        <Navigation />
        <main className="pt-20 md:pt-24 pb-16 flex-1 flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-8 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="absolute -top-10 -left-10 w-28 h-28 bg-red-500/5 rounded-full blur-xl" />
            <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-purple-500/5 rounded-full blur-xl" />

            <div className="p-4 bg-red-50 dark:bg-red-955/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/35 rounded-2xl w-fit mx-auto mb-6">
              <AlertCircle className="w-10 h-10 animate-bounce" />
            </div>

            <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">
              {language === 'en-US' ? 'Page under Maintenance' : 'Página em Manutenção'}
            </h1>
            <p className="text-gray-650 dark:text-slate-350 text-sm mb-6">
              {language === 'en-US'
                ? 'The Organization page is temporarily deactivated by the organization.'
                : 'A página de Organização está temporariamente desativada pela organização.'}
            </p>

            <a
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-100 dark:bg-slate-850 hover:bg-gray-200 dark:hover:bg-slate-750 text-gray-700 dark:text-slate-200 text-sm font-bold rounded-xl transition-all cursor-pointer"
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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-800 dark:text-slate-200 flex flex-col transition-colors duration-300">
      <Navigation />

      <main className="flex-1 pt-20 md:pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 dark:bg-red-955/20 text-red-655 dark:text-red-400 text-xs font-bold tracking-wider uppercase border border-red-100 dark:border-red-900/35 mb-4 shadow-sm">
              <Users className="w-3.5 h-3.5" /> {language === 'en-US' ? 'Organizing Committee' : 'Comitê Organizador'}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
              {t('org.title')}
            </h1>
            <p className="text-lg text-gray-600 dark:text-slate-355 max-w-2xl">
              {language === 'en-US'
                ? 'Meet the supporting communities, official organizers, and the amazing volunteer team working together to bring this great Free Software event to Paraíba.'
                : 'Conheça as comunidades de apoio, os organizadores oficiais e o incrível time de voluntários trabalhando juntos para trazer este grande evento de Software Livre à Paraíba.'}
            </p>
          </div>

          {/* Featured Community: Debian Paraíba */}
          <div className="mb-16 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl p-6 md:p-10 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col md:flex-row gap-8 items-center justify-between">
              <div className="flex flex-col md:flex-row gap-6 items-center text-center md:text-left">
                <img
                  src="/images/debian-paraiba.png"
                  alt="Logo Debian Paraíba"
                  className="w-24 h-24 md:w-28 md:h-28 object-contain bg-white rounded-2xl border border-gray-100 dark:border-slate-800 p-2 shadow-sm flex-shrink-0"
                />
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 dark:bg-red-955/20 text-red-655 dark:text-red-400 text-xs font-bold uppercase mb-2 border border-red-100 dark:border-red-900/35">
                    {language === 'en-US' ? 'Local Community' : 'Comunidade Local'}
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">{t('org.debianPbTitle')}</h2>
                  <p className="text-sm text-gray-600 dark:text-slate-400 max-w-xl leading-relaxed">
                    {language === 'en-US'
                      ? 'The Debian Users and Developers Group of Paraíba is the main organizer of Debian Day João Pessoa 2026. Our mission is to promote the use of the universal operating system, organize events, installfests, and strengthen technology cooperation in our state.'
                      : 'O Grupo de Usuários e Desenvolvedores Debian da Paraíba é o principal realizador do Debian Day João Pessoa 2026. Nossa missão é fomentar o uso do sistema operacional universal, organizar eventos, workshops de instalação e fortalecer a cooperação tecnológica em nosso estado.'}
                  </p>
                </div>
              </div>

              {/* Telegram Community QR Code / Call to Action */}
              <div className="flex flex-col sm:flex-row gap-6 items-center border-t md:border-t-0 md:border-l border-gray-150 dark:border-slate-800 md:pl-8 pt-6 md:pt-0 w-full md:w-auto justify-center md:justify-start">
                <div className="bg-gray-50 dark:bg-slate-950 border border-gray-150 dark:border-slate-850 p-3 rounded-2xl flex-shrink-0 shadow-inner">
                  <img
                    src="https://api.qrserver.com/v1/create-qr-code/?size=112x112&data=https://t.me/debianpb"
                    alt="QR Code Telegram Debian Paraíba"
                    className="w-24 h-24 md:w-28 md:h-28"
                    width={112}
                    height={112}
                  />
                </div>
                <div className="text-center sm:text-left max-w-[200px]">
                  <p className="text-xs font-bold text-gray-900 dark:text-white mb-1">
                    {language === 'en-US' ? 'Join our Telegram' : 'Participe do Telegram'}
                  </p>
                  <p className="text-[11px] text-gray-500 dark:text-slate-450 mb-3 leading-snug">
                    {language === 'en-US' ? 'Scan the QR Code or click the button below to join our official group.' : 'Escaneie o QR Code ou clique no botão abaixo para entrar no nosso grupo oficial.'}
                  </p>
                  <a
                    href="https://t.me/debianpb"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors shadow-md shadow-blue-600/10 cursor-pointer"
                  >
                    <Send size={12} className="text-white fill-current" />
                    <span>{language === 'en-US' ? 'Join Group' : 'Entrar no Grupo'}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {renderSection(
            language === 'en-US' ? "Organizers" : "Organizadores",
            <ShieldAlert className="w-6 h-6" />,
            organizers,
            language === 'en-US' ? "Those responsible for the planning and execution of the event" : "Os responsáveis pela idealização e execução do evento",
            true
          )}
          {renderSection(
            language === 'en-US' ? "Volunteers" : "Voluntários",
            <Award className="w-6 h-6" />,
            volunteers,
            language === 'en-US' ? "The heart of the event supporting local operations" : "O coração do evento apoiando as operações no local",
            true
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
