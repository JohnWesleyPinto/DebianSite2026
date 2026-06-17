import { Building2 } from 'lucide-react';
import { Link } from 'wouter';

interface Sponsor {
  id: number;
  name: string;
  category: 'platinum' | 'gold' | 'silver' | 'apoio';
  description: string;
  logo: string;
}

const sponsors: Sponsor[] = [
  {
    id: 1,
    name: 'SEBRAE',
    category: 'apoio',
    description: 'Serviço Brasileiro de Apoio às Micro e Pequenas Empresas',
    logo: '/images/sponsors/sebrae.png',
  },
  {
    id: 2,
    name: 'UFPB',
    category: 'apoio',
    description: 'Universidade Federal da Paraíba',
    logo: '/images/sponsors/ufpb.png',
  },
  {
    id: 3,
    name: 'UNIESP',
    category: 'apoio',
    description: 'Host do evento - Centro Universitário de excelência',
    logo: '/images/sponsors/uniesp.jpg',
  },
];

const categoryConfig = {
  platinum: {
    label: 'Patrocinador Platina',
    color: 'from-yellow-400 to-yellow-600',
    textColor: 'text-yellow-600 dark:text-yellow-500',
  },
  gold: {
    label: 'Patrocinador Ouro',
    color: 'from-amber-400 to-amber-600',
    textColor: 'text-amber-600 dark:text-amber-500',
  },
  silver: {
    label: 'Patrocinador Prata',
    color: 'from-gray-400 to-gray-600',
    textColor: 'text-gray-500 dark:text-gray-400',
  },
  apoio: {
    label: 'Apoio',
    color: 'from-blue-400 to-blue-600',
    textColor: 'text-blue-600 dark:text-blue-400',
  },
};

export default function SponsorsSection() {
  const apoioSponsors = sponsors.filter((s) => s.category === 'apoio');

  const SponsorPlaceholder = ({ tier, colorClass }: { tier: string; colorClass: string }) => (
    <div className="border-2 border-dashed border-gray-300 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 rounded-2xl p-6 text-center w-full max-w-[320px] flex flex-col justify-between hover:border-red-600 dark:hover:border-red-500 hover:scale-[1.02] hover:shadow-lg dark:hover:shadow-black/30 transition-all duration-300">
      <div>
        <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/20 flex items-center justify-center mx-auto mb-4 text-red-600 dark:text-red-400">
          <Building2 className="w-6 h-6" />
        </div>
        <span className={`text-[10px] font-black tracking-widest uppercase px-2.5 py-0.5 rounded-full border border-current ${colorClass} mb-3 inline-block`}>
          Nível {tier}
        </span>
        <h4 className="text-lg font-extrabold mb-1 text-gray-900 dark:text-white">Seja um Patrocinador</h4>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-6 leading-relaxed">Apoie o Debian Day João Pessoa e destaque a sua marca para toda a comunidade tecnológica.</p>
      </div>
      <Link href="/patrocinadores">
        <a className="inline-block w-full py-2.5 bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-red-600/10 hover:shadow-red-600/20 cursor-pointer">
          Quero Patrocinar
        </a>
      </Link>
    </div>
  );

  return (
    <section id="sponsors" className="py-16 md:py-24 bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-slate-100 transition-colors duration-300">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-black mb-4 text-gray-900 dark:text-white tracking-tight">
            Patrocinadores & Apoio
          </h2>
          <p className="text-gray-600 dark:text-slate-350 text-sm md:text-base leading-relaxed">
            O Debian Day João Pessoa é viabilizado pelo apoio de instituições parceiras. Seja um patrocinador oficial e conecte-se com nosso público!
          </p>
        </div>

        {/* Patrocinadores Oportunidades */}
        <div className="mb-20">
          <h3 className="text-2xl font-bold mb-8 text-center text-gray-900 dark:text-white">
            Patrocinadores
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto justify-items-center">
            <SponsorPlaceholder tier="Ouro" colorClass="text-amber-600 border-amber-600/20 bg-amber-50/10" />
            <SponsorPlaceholder tier="Prata" colorClass="text-slate-500 border-slate-500/20 bg-slate-50/10" />
            <SponsorPlaceholder tier="Bronze" colorClass="text-orange-650 border-orange-600/20 bg-orange-50/10" />
          </div>
        </div>

        {/* Apoio */}
        {apoioSponsors.length > 0 && (
          <div className="mb-16">
            <h3 className="text-2xl font-bold mb-8 text-center text-blue-600 dark:text-blue-400">
              Apoio Confirmado
            </h3>
            <div className="flex flex-wrap justify-center gap-8">
              {apoioSponsors.map((sponsor) => (
                <div
                  key={sponsor.id}
                  className="bg-white dark:bg-slate-900 border border-gray-200/60 dark:border-slate-800 rounded-3xl shadow-sm hover:shadow-md dark:shadow-black/20 hover:scale-[1.01] transition-all duration-300 overflow-hidden w-full sm:w-[280px] md:w-[260px] shrink-0 flex flex-col justify-between"
                >
                  <div className="h-24 bg-white dark:bg-slate-950 flex items-center justify-center border-b border-gray-100 dark:border-slate-800/80 p-4">
                    <img
                      src={sponsor.logo}
                      alt={sponsor.name}
                      className="max-w-full max-h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/200x100?text=${encodeURIComponent(sponsor.name)}`;
                      }}
                    />
                  </div>
                  <div className="p-5 text-center flex-1 flex flex-col justify-center">
                    <h4 className="text-base font-bold mb-1 text-gray-900 dark:text-white">{sponsor.name}</h4>
                    <p className="text-xs text-gray-500 dark:text-slate-400 leading-relaxed">{sponsor.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Call to Action for Sponsors */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-lg dark:shadow-black/30 p-8 md:p-12 text-center border border-gray-200 dark:border-slate-800 transition-colors duration-300 max-w-4xl mx-auto relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/5 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-red-600/5 rounded-full blur-2xl pointer-events-none" />
          
          <Building2 className="w-12 h-12 text-red-600 dark:text-red-400 mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
            Interessado em Patrocinar?
          </h3>
          <p className="text-gray-650 dark:text-slate-350 mb-6 max-w-2xl mx-auto leading-relaxed text-sm">
            Sua empresa pode fazer parte deste importante evento da comunidade de software livre. Entre em contato conosco para conhecer as cotas e benefícios de patrocínio.
          </p>
          <a
            href="mailto:contato@debiandayjp.org?subject=Patrocínio%20Debian%20Day%202026"
            className="inline-block px-8 py-3.5 bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white font-bold rounded-xl transition-all duration-200 hover:scale-[1.02] shadow-md shadow-red-600/10 cursor-pointer text-sm"
          >
            Fale Conosco
          </a>
        </div>
      </div>
    </section>
  );
}
