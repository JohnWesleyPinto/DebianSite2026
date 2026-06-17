import { Calendar, Users, Zap, Gift } from 'lucide-react';

export default function AboutSection() {
  const features = [
    {
      icon: Calendar,
      title: '2 Dias de Evento',
      description: '14 e 15 de agosto com palestras e workshops',
    },
    {
      icon: Users,
      title: 'Até 350 Pessoas',
      description: 'Auditório moderno na UNIESP',
    },
    {
      icon: Zap,
      title: 'Laboratórios Equipados',
      description: 'Installfest com VMs e estrutura completa',
    },
    {
      icon: Gift,
      title: 'Ingressos Solidários',
      description: 'Entrada Gratuita',
    },
  ];

  return (
    <section id="about" className="py-16 md:py-24 bg-white dark:bg-slate-900 transition-colors duration-300">
      <div className="container">
        {/* Main Content */}
        <div className="max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-center text-gray-900 dark:text-white">
            Por que participar?
          </h2>
          <p className="text-lg text-gray-700 dark:text-slate-300 leading-relaxed text-center mb-6">
            O <strong>Debian Day João Pessoa</strong> é um evento comunitário, totalmente gratuito e sem fins lucrativos, organizado com muito orgulho pelo <strong>Debian Paraíba</strong>. Mais do que uma simples conferência de tecnologia, o Debian Day celebra o aniversário do Projeto Debian — fundado por Ian Murdock em 16 de agosto de 1993 — unindo a paixão pelo Software Livre, a soberania tecnológica regional e a cooperação mútua.
          </p>
          <p className="text-lg text-gray-700 dark:text-slate-300 leading-relaxed text-center">
            Nossa missão é fortalecer a comunidade do Nordeste, conectando mentes curiosas, estudantes, profissionais experientes e empresas inovadoras em torno do sistema operacional universal. É uma oportunidade única de compartilhar conhecimentos práticos, participar de discussões inspiradoras sobre a cultura open source e criar redes de colaboração que impulsionam o desenvolvimento tecnológico regional.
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
            Não perca essa oportunidade!
          </h3>
          <p className="text-lg mb-8 opacity-90">
            Vagas limitadas. Garanta já o seu lugar no maior evento Debian do Nordeste.
          </p>
          <a
            href="#registration"
            className="inline-block px-8 py-3 bg-white text-red-600 dark:text-red-700 font-bold rounded hover:bg-gray-100 transition-colors duration-200 shadow-md"
          >
            Adquirir Ingresso Agora
          </a>
        </div>
      </div>
    </section>
  );
}
