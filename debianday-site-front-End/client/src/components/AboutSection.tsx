import { Calendar, Users, Zap, Gift } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function AboutSection() {
  const { t, language } = useLanguage();

  const features = [
    {
      icon: Calendar,
      title: language === 'en-US' ? '2-Day Event' : '2 Dias de Evento',
      description: language === 'en-US' ? 'August 14 and 15 with talks and workshops' : '14 e 15 de agosto com palestras e workshops',
    },
    {
      icon: Users,
      title: language === 'en-US' ? 'Up to 350 People' : 'Até 350 Pessoas',
      description: language === 'en-US' ? 'Modern auditorium at UNIESP' : 'Auditório moderno na UNIESP',
    },
    {
      icon: Zap,
      title: language === 'en-US' ? 'Equipped Labs' : 'Laboratórios Equipados',
      description: language === 'en-US' ? 'Installfest with VMs and complete structure' : 'Installfest com VMs e estrutura completa',
    },
    {
      icon: Gift,
      title: language === 'en-US' ? 'Solidary Tickets' : 'Ingressos Solidários',
      description: language === 'en-US' ? 'Free Admission' : 'Entrada Gratuita',
    },
  ];

  return (
    <section id="about" className="py-16 md:py-24 bg-white dark:bg-slate-900 transition-colors duration-300">
      <div className="container mx-auto px-4">
        {/* Main Content */}
        <div className="max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-center text-gray-900 dark:text-white">
            {t('home.aboutTitle')}
          </h2>
          <p className="text-lg text-gray-700 dark:text-slate-300 leading-relaxed text-center mb-6">
            {language === 'en-US' ? (
              <>
                <strong>Debian Day João Pessoa</strong> is a community event, 100% free and proudly organized by the <strong>Debian Paraíba</strong> community. Our goal is to celebrate the anniversary of the <strong>Debian Project</strong> — founded on August 16, 1993 by Ian Murdock — bringing together Free Software enthusiasts for two days of learning and sharing experience.
              </>
            ) : (
              <>
                O <strong>Debian Day João Pessoa</strong> é um evento comunitário, 100% gratuito e organizado com muito orgulho pela comunidade <strong>Debian Paraíba</strong>. Nosso objetivo é celebrar o aniversário do <strong>Projeto Debian</strong> — fundado em 16 de agosto de 1993 por Ian Murdock — reunindo entusiastas do Software Livre em dois dias de muito aprendizado e troca de experiências.
              </>
            )}
          </p>
          <p className="text-lg text-gray-700 dark:text-slate-300 leading-relaxed text-center">
            {language === 'en-US' ? (
              <>
                More than a technical conference, the event seeks to strengthen the technology community in Northeast Brazil. It is the ideal space to connect students, experienced professionals, and companies around the "universal operating system," promoting collaboration, discussions about open source culture, and sharing of practical knowledge.
              </>
            ) : (
              <>
                Mais do que uma conferência técnica, o evento busca fortalecer a comunidade de tecnologia do Nordeste. É o espaço ideal para conectar estudantes, profissionais experientes e empresas em torno do "sistema operacional universal", promovendo a colaboração, discussões sobre a cultura open source e o compartilhamento de conhecimentos práticos.
              </>
            )}
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-800 dark:to-slate-850 rounded-lg p-6 hover:shadow-lg dark:hover:shadow-black/30 transition-all duration-300 border border-gray-100 dark:border-slate-750"
              >
                <div className="mb-4">
                  <Icon className="w-12 h-12 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-slate-400">{feature.description}</p>
              </div>
            );
          })}
        </div>

        {/* Call to Action */}
        <div className="bg-gradient-to-r from-red-600 to-red-700 dark:from-red-700 dark:to-red-800 rounded-lg p-8 md:p-12 text-center text-white shadow-lg">
          <h3 className="text-2xl md:text-3xl font-bold mb-4">
            {language === 'en-US' ? "Don't miss this opportunity!" : 'Não perca essa oportunidade!'}
          </h3>
          <p className="text-lg mb-8 opacity-90">
            {language === 'en-US'
              ? 'Limited spots. Secure your place at the largest Debian event in Northeast Brazil.'
              : 'Vagas limitadas. Garanta já o seu lugar no maior evento Debian do Nordeste.'}
          </p>
          <a
            href="#registration"
            className="inline-block px-8 py-3 bg-white text-red-600 dark:text-red-700 font-bold rounded hover:bg-gray-100 transition-colors duration-200 shadow-md"
          >
            {language === 'en-US' ? 'Get Your Ticket Now' : 'Adquirir Ingresso Agora'}
          </a>
        </div>
      </div>
    </section>
  );
}
