import React from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { 
  Linkedin, Users, ShieldAlert, Award, ArrowLeft, AlertCircle,
  Settings, Megaphone, UserCheck, Mic, Palette, Code
} from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface Member {
  name: string;
  role?: string;
  linkedin?: string;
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

const organizers: Member[] = [
  {
    name: "Coordenação Geral",
    iconName: "ShieldAlert"
  },
  {
    name: "Diretoria Técnica & Infraestrutura",
    iconName: "Settings"
  },
  {
    name: "Comunicação & Patrocínios",
    iconName: "Megaphone"
  }
];

const volunteers: Member[] = [
  {
    name: "Credenciamento & Recepção",
    iconName: "UserCheck"
  },
  {
    name: "Apoio de Palco & Palestrantes",
    iconName: "Mic"
  },
  {
    name: "Design & Mídias Sociais",
    iconName: "Palette"
  },
  {
    name: "John Wesley",
    role: "Desenvolvedor",
    iconName: "Code"
  },
  {
    name: "Lucas Ramalho",
    role: "Desenvolvedor",
    iconName: "Code"
  }
];

export default function Organizacao() {
  const { data: pageActiveSetting } = trpc.publicSettings.get.useQuery(
    { key: 'page_organizacao_active' },
    { retry: false }
  );
  const isPageActive = pageActiveSetting !== 'false';

  const renderSection = (title: string, icon: React.ReactNode, members: Member[], description: string, isCargo: boolean = false) => (
    <div className="mb-16">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-red-50 text-red-600 rounded-xl border border-red-100 shadow-sm flex-shrink-0">
          {icon}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <p className="text-gray-500 text-sm">{description}</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {members.map((member, index) => {
          if (isCargo) {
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
                className="group relative bg-white border border-gray-200 hover:border-red-600/30 rounded-2xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-red-50/0 via-red-50/0 to-red-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                
                <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all duration-300 flex-shrink-0 shadow-sm">
                  <CargoIcon className="w-6 h-6 transition-transform duration-300 group-hover:scale-110" />
                </div>
                
                <div className="flex-1 min-w-0 z-10">
                  <h3 className="text-base font-bold text-gray-900 leading-snug group-hover:text-red-600 transition-colors duration-300">
                    {member.name}
                  </h3>
                  <p className="text-gray-500 text-xs mt-1 font-medium">{member.role || "Comissão Debian Day JP 2026"}</p>
                </div>
              </div>
            );
          }

          return (
            <div 
              key={index} 
              className="group relative bg-white border border-gray-200 hover:border-red-650/20 rounded-2xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-red-50/0 via-red-50/0 to-red-50/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              
              <img 
                src={member.avatar} 
                alt={member.name} 
                className="w-16 h-16 rounded-full object-cover border border-gray-200 group-hover:border-red-500 transition-colors duration-300 flex-shrink-0"
              />
              
              <div className="flex-1 min-w-0 z-10">
                <h3 className="text-lg font-bold text-gray-900 truncate group-hover:text-red-600 transition-colors duration-300">
                  {member.name}
                </h3>
                <p className="text-gray-500 text-sm truncate mb-2">{member.role}</p>
                
                {member.linkedin && (
                  <a 
                    href={member.linkedin} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 font-semibold transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                    <span>Perfil LinkedIn</span>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (!isPageActive) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-between">
        <Navigation />
        <main className="pt-20 md:pt-24 pb-16 flex-1 flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-white border border-gray-200 p-8 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="absolute -top-10 -left-10 w-28 h-28 bg-red-500/5 rounded-full blur-xl" />
            <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-purple-500/5 rounded-full blur-xl" />

            <div className="p-4 bg-red-50 text-red-600 border border-red-100 rounded-2xl w-fit mx-auto mb-6">
              <AlertCircle className="w-10 h-10 animate-bounce" />
            </div>

            <h1 className="text-2xl font-black text-gray-900 mb-2">Página em Manutenção</h1>
            <p className="text-gray-600 text-sm mb-6">
              A página de <strong className="text-red-600">Organização</strong> está temporariamente desativada pela organização.
            </p>

            <a
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold rounded-xl transition-all cursor-pointer"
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

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 flex flex-col">
      <Navigation />
      
      <main className="flex-1 pt-20 md:pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-bold tracking-wider uppercase border border-red-100 mb-4 shadow-sm">
              <Users className="w-3.5 h-3.5" /> Comitê Organizador
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
              Comissão Organizadora
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl">
              Conheça as comunidades de apoio, os organizadores oficiais e o incrível time de voluntários trabalhando juntos para trazer este grande evento de Software Livre à Paraíba.
            </p>
          </div>

          {renderSection("Grupo DebianJP & Comunidades", <Users className="w-6 h-6" />, communityMembers, "As comunidades e grupos de usuários de base", false)}
          {renderSection("Organizadores", <ShieldAlert className="w-6 h-6" />, organizers, "Os responsáveis pela idealização e execução do evento", true)}
          {renderSection("Voluntários", <Award className="w-6 h-6" />, volunteers, "O coração do evento apoiando as operações no local", true)}
        </div>
      </main>

      <Footer />
    </div>
  );
}
