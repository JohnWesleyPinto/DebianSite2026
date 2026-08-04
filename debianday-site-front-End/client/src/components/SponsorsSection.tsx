import { Building2 } from 'lucide-react';
import { Link } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';

interface Sponsor {
  id: number;
  name: string;
  category: 'platinum' | 'gold' | 'silver' | 'bronze' | 'apoio';
  description: string;
  logo: string;
  website?: string;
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
  {
    id: 4,
    name: '4 - Linux',
    category: 'silver',
    description: 'Líder em cursos e consultoria de Linux e tecnologias Open Source.',
    logo: '/images/sponsors/4-linux.png',
    website: 'https://4linux.com.br/',
  },
  {
    id: 5,
    name: 'NLink',
    category: 'silver',
    description: 'Soluções em Telecomunicações e Conectividade.',
    logo: '/images/sponsors/nlink.jpg',
    website: 'https://www.nlink.com.br/',
  },
  {
    id: 6,
    name: 'Grão Mestre Luderia',
    category: 'apoio',
    description: 'Luderia e entretenimento com jogos de tabuleiro.',
    logo: '/images/sponsors/graomestre.png',
    website: 'https://www.instagram.com/graomestreluderia/',
  },
  {
    id: 7,
    name: 'Geladeira Solidária',
    category: 'apoio',
    description: 'Projeto social de combate à fome e doação de alimentos.',
    logo: '/images/sponsors/geladeira-solidaria.png',
    website: 'https://www.instagram.com/jpgeladeirasolidaria/',
  },
  {
    id: 8,
    name: 'PLAN',
    category: 'apoio',
    description: 'Desenvolvimento e Consultoria em Tecnologia da Informação.',
    logo: '/images/sponsors/plan.jpg',
    website: 'https://www.plandc.com.br/',
  },
];

export default function SponsorsSection() {
  const { t, language } = useLanguage();
  const goldSponsors = sponsors.filter((s) => s.category === 'gold');
  const silverSponsors = sponsors.filter((s) => s.category === 'silver');
  const bronzeSponsors = sponsors.filter((s) => s.category === 'bronze');
  const apoioSponsors = sponsors.filter((s) => s.category === 'apoio');

  const SponsorPlaceholder = ({ tier, colorClass }: { tier: string; colorClass: string }) => (
    <div className="border-2 border-dashed border-gray-350 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 rounded-2xl p-6 text-center w-full max-w-[320px] flex flex-col justify-between hover:border-red-655 dark:hover:border-red-500 hover:scale-[1.02] hover:shadow-lg dark:hover:shadow-black/30 transition-all duration-300">
      <div>
        <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-955/20 flex items-center justify-center mx-auto mb-4 text-red-655 dark:text-red-400">
          <Building2 className="w-6 h-6" />
        </div>
        <span className={`text-[10px] font-black tracking-widest uppercase px-2.5 py-0.5 rounded-full border border-current ${colorClass} mb-3 inline-block`}>
          {language === 'en-US' ? `${tier} Tier` : `Nível ${tier}`}
        </span>
        <h4 className="text-lg font-extrabold mb-1 text-gray-900 dark:text-white">
          {language === 'en-US' ? 'Become a Sponsor' : 'Seja um Patrocinador'}
        </h4>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-6 leading-relaxed">
          {language === 'en-US' ? 'Support Debian Day João Pessoa and highlight your brand to the entire tech community.' : 'Apoie o Debian Day João Pessoa e destaque a sua marca para toda a comunidade tecnológica.'}
        </p>
      </div>
      <Link href="/patrocinadores">
        <a className="inline-block w-full py-2.5 bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-red-600/10 hover:shadow-red-600/20 cursor-pointer">
          {language === 'en-US' ? 'I Want to Sponsor' : 'Quero Patrocinar'}
        </a>
      </Link>
    </div>
  );

  return (
    <section id="sponsors" className="py-16 md:py-24 bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-slate-100 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-black mb-4 text-gray-900 dark:text-white tracking-tight">
            {language === 'en-US' ? 'Sponsors & Support' : 'Patrocinadores & Apoio'}
          </h2>
          <p className="text-gray-600 dark:text-slate-350 text-sm md:text-base leading-relaxed">
            {language === 'en-US'
              ? 'Debian Day João Pessoa is made possible by the support of partner institutions. Become an official sponsor and connect with our audience!'
              : 'O Debian Day João Pessoa é viabilizado pelo apoio de instituições parceiras. Seja um patrocinador oficial e conecte-se com nosso público!'}
          </p>
        </div>
        <div className="mb-20">
          <h3 className="text-2xl font-bold mb-8 text-center text-gray-900 dark:text-white">
            {language === 'en-US' ? 'Sponsors' : 'Patrocinadores'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto justify-items-center">
            {goldSponsors.length > 0 ? (
              goldSponsors.map((sponsor) => (
                <div key={sponsor.id} className="bg-white dark:bg-slate-900 border-2 border-amber-500/30 dark:border-amber-500/20 rounded-2xl shadow-md hover:shadow-lg dark:hover:shadow-black/20 hover:scale-[1.02] transition-all duration-300 overflow-hidden w-full max-w-[300px] flex flex-col justify-between">
                  <div className="h-32 bg-white dark:bg-slate-955 flex items-center justify-center border-b border-gray-100 dark:border-slate-800/80 p-4">
                    {sponsor.website ? (
                      <a href={sponsor.website} target="_blank" rel="noopener noreferrer" className="h-full w-full flex items-center justify-center">
                        <img src={sponsor.logo} alt={sponsor.name} className="max-w-full max-h-full object-contain hover:opacity-80 transition-opacity" />
                      </a>
                    ) : (
                      <img src={sponsor.logo} alt={sponsor.name} className="max-w-full max-h-full object-contain" />
                    )}
                  </div>
                  <div className="p-5 text-center flex-1 flex flex-col justify-center">
                    <span className="text-[10px] font-black tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-amber-50/10 text-amber-600 border border-amber-600/20 mb-2 inline-block mx-auto">
                      {language === 'en-US' ? 'Gold Sponsor' : 'Patrocinador Ouro'}
                    </span>
                    <h4 className="text-base font-bold mb-1 text-gray-900 dark:text-white">
                      {sponsor.website ? (
                        <a href={sponsor.website} target="_blank" rel="noopener noreferrer" className="hover:text-red-600 transition-colors">
                          {sponsor.name}
                        </a>
                      ) : (
                        sponsor.name
                      )}
                    </h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{sponsor.description}</p>
                  </div>
                </div>
              ))
            ) : (
              <SponsorPlaceholder tier={language === 'en-US' ? 'Gold' : 'Ouro'} colorClass="text-amber-600 border-amber-600/20 bg-amber-50/10" />
            )}

            {silverSponsors.length > 0 ? (
              silverSponsors.map((sponsor) => (
                <div key={sponsor.id} className="bg-white dark:bg-slate-900 border-2 border-gray-400/30 dark:border-gray-400/20 rounded-2xl shadow-md hover:shadow-lg dark:hover:shadow-black/20 hover:scale-[1.02] transition-all duration-300 overflow-hidden w-full max-w-[300px] flex flex-col justify-between">
                  <div className="h-32 bg-white dark:bg-slate-955 flex items-center justify-center border-b border-gray-100 dark:border-slate-800/80 p-4">
                    {sponsor.website ? (
                      <a href={sponsor.website} target="_blank" rel="noopener noreferrer" className="h-full w-full flex items-center justify-center">
                        <img src={sponsor.logo} alt={sponsor.name} className="max-w-full max-h-full object-contain hover:opacity-80 transition-opacity" />
                      </a>
                    ) : (
                      <img src={sponsor.logo} alt={sponsor.name} className="max-w-full max-h-full object-contain" />
                    )}
                  </div>
                  <div className="p-5 text-center flex-1 flex flex-col justify-center">
                    <span className="text-[10px] font-black tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-slate-50/10 text-slate-500 border border-slate-500/20 mb-2 inline-block mx-auto">
                      {language === 'en-US' ? 'Silver Sponsor' : 'Patrocinador Prata'}
                    </span>
                    <h4 className="text-base font-bold mb-1 text-gray-900 dark:text-white">
                      {sponsor.website ? (
                        <a href={sponsor.website} target="_blank" rel="noopener noreferrer" className="hover:text-red-600 transition-colors">
                          {sponsor.name}
                        </a>
                      ) : (
                        sponsor.name
                      )}
                    </h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{sponsor.description}</p>
                  </div>
                </div>
              ))
            ) : (
              <SponsorPlaceholder tier={language === 'en-US' ? 'Silver' : 'Prata'} colorClass="text-slate-500 border-slate-500/20 bg-slate-50/10" />
            )}

            {bronzeSponsors.length > 0 ? (
              bronzeSponsors.map((sponsor) => (
                <div key={sponsor.id} className="bg-white dark:bg-slate-900 border-2 border-orange-500/30 dark:border-orange-500/20 rounded-2xl shadow-md hover:shadow-lg dark:hover:shadow-black/20 hover:scale-[1.02] transition-all duration-300 overflow-hidden w-full max-w-[300px] flex flex-col justify-between">
                  <div className="h-32 bg-white dark:bg-slate-955 flex items-center justify-center border-b border-gray-100 dark:border-slate-800/80 p-4">
                    {sponsor.website ? (
                      <a href={sponsor.website} target="_blank" rel="noopener noreferrer" className="h-full w-full flex items-center justify-center">
                        <img src={sponsor.logo} alt={sponsor.name} className="max-w-full max-h-full object-contain hover:opacity-80 transition-opacity" />
                      </a>
                    ) : (
                      <img src={sponsor.logo} alt={sponsor.name} className="max-w-full max-h-full object-contain" />
                    )}
                  </div>
                  <div className="p-5 text-center flex-1 flex flex-col justify-center">
                    <span className="text-[10px] font-black tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-orange-50/10 text-orange-600 border border-orange-600/20 mb-2 inline-block mx-auto">
                      {language === 'en-US' ? 'Bronze Sponsor' : 'Patrocinador Bronze'}
                    </span>
                    <h4 className="text-base font-bold mb-1 text-gray-900 dark:text-white">
                      {sponsor.website ? (
                        <a href={sponsor.website} target="_blank" rel="noopener noreferrer" className="hover:text-red-600 transition-colors">
                          {sponsor.name}
                        </a>
                      ) : (
                        sponsor.name
                      )}
                    </h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{sponsor.description}</p>
                  </div>
                </div>
              ))
            ) : (
              <SponsorPlaceholder tier={language === 'en-US' ? 'Bronze' : 'Bronze'} colorClass="text-orange-655 border-orange-600/20 bg-orange-50/10" />
            )}
          </div>
        </div>

        {/* Apoio */}
        {apoioSponsors.length > 0 && (
          <div className="mb-16">
            <h3 className="text-2xl font-bold mb-8 text-center text-blue-600 dark:text-blue-400">
              {t('sponsors.apoioTitle')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-5xl mx-auto justify-items-center">
              {apoioSponsors.map((sponsor) => (
                <div
                  key={sponsor.id}
                  className="bg-white dark:bg-slate-900 border border-gray-200/60 dark:border-slate-800 rounded-2xl shadow-md hover:shadow-lg dark:hover:shadow-black/20 hover:scale-[1.02] transition-all duration-300 overflow-hidden w-full max-w-[300px] flex flex-col justify-between"
                >
                  <div className="h-32 bg-white dark:bg-slate-955 flex items-center justify-center border-b border-gray-100 dark:border-slate-800/80 p-4">
                    {sponsor.website ? (
                      <a href={sponsor.website} target="_blank" rel="noopener noreferrer" className="h-full w-full flex items-center justify-center">
                        <img
                          src={sponsor.logo}
                          alt={sponsor.name}
                          className="max-w-full max-h-full object-contain hover:opacity-80 transition-opacity"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://placehold.co/200x100?text=${encodeURIComponent(sponsor.name)}`;
                          }}
                        />
                      </a>
                    ) : (
                      <img
                        src={sponsor.logo}
                        alt={sponsor.name}
                        className="max-w-full max-h-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://placehold.co/200x100?text=${encodeURIComponent(sponsor.name)}`;
                        }}
                      />
                    )}
                  </div>
                  <div className="p-5 text-center flex-1 flex flex-col justify-center">
                    <span className="text-[10px] font-black tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-blue-50/10 text-blue-600 dark:text-blue-400 border border-blue-600/20 mb-2 inline-block mx-auto">
                      {language === 'en-US' ? 'Support' : 'Apoio'}
                    </span>
                    <h4 className="text-base font-bold mb-1 text-gray-900 dark:text-white">
                      {sponsor.website ? (
                        <a href={sponsor.website} target="_blank" rel="noopener noreferrer" className="hover:text-red-600 transition-colors">
                          {sponsor.name}
                        </a>
                      ) : (
                        sponsor.name
                      )}
                    </h4>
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
            {language === 'en-US' ? 'Interested in Sponsoring?' : 'Interessado em Patrocinar?'}
          </h3>
          <p className="text-gray-655 dark:text-slate-350 mb-6 max-w-2xl mx-auto leading-relaxed text-sm">
            {language === 'en-US'
              ? 'Your company can be part of this important open source community event. Get in touch with us to learn about sponsorship levels and benefits.'
              : 'Sua empresa pode fazer parte deste importante evento da comunidade de software livre. Entre em contato conosco para conhecer as cotas e benefícios de patrocínio.'}
          </p>
          <a
            href="mailto:contato@debiandayjp.org?subject=Patrocínio%20Debian%20Day%202026"
            className="inline-block px-8 py-3.5 bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white font-bold rounded-xl transition-all duration-200 hover:scale-[1.02] shadow-md shadow-red-600/10 cursor-pointer text-sm"
          >
            {language === 'en-US' ? 'Contact Us' : 'Fale Conosco'}
          </a>
        </div>
      </div>
    </section>
  );
}
