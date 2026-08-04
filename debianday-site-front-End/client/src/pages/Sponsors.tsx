import { BarChart3, TrendingUp, Users, Eye, Share2, Award, ArrowLeft, AlertCircle, Building2, MessageCircle, Check, Minus, Mail, Send, FileText } from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { trpc } from '@/lib/trpc';
import { useLanguage } from '@/contexts/LanguageContext';

interface Sponsor {
  id: number;
  name: string;
  category: 'gold' | 'silver' | 'bronze' | 'apoio';
  description: string;
  logo: string;
  website?: string;
}

interface Metric {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}

const sponsorsList: Sponsor[] = [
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

export default function Sponsors() {
  const { t, language } = useLanguage();

  const { data: pageActiveSetting } = trpc.publicSettings.get.useQuery(
    { key: 'page_sponsors_active' },
    { retry: false }
  );
  const isPageActive = pageActiveSetting !== 'false';

  const goldSponsors = sponsorsList.filter((s) => s.category === 'gold');
  const silverSponsors = sponsorsList.filter((s) => s.category === 'silver');
  const bronzeSponsors = sponsorsList.filter((s) => s.category === 'bronze');
  const apoioSponsors = sponsorsList.filter((s) => s.category === 'apoio');

  const metrics: Metric[] = [
    {
      label: language === 'en-US' ? 'Expected Visitors' : 'Visitantes Esperados',
      value: '300',
      icon: <Users className="w-8 h-8" />,
      color: 'text-blue-600 dark:text-blue-400',
    },
    {
      label: language === 'en-US' ? 'Online Impressions' : 'Impressões Online',
      value: '16K+',
      icon: <Eye className="w-8 h-8" />,
      color: 'text-green-600 dark:text-green-400',
    },
    {
      label: language === 'en-US' ? 'Social Reach' : 'Alcance em Redes',
      value: '2K+',
      icon: <Share2 className="w-8 h-8" />,
      color: 'text-purple-600 dark:text-purple-400',
    },
    {
      label: language === 'en-US' ? 'Media Coverage' : 'Cobertura de Mídia',
      value: '8+',
      icon: <BarChart3 className="w-8 h-8" />,
      color: 'text-orange-600 dark:text-orange-400',
    },
  ];

  const categoryConfig = {
    gold: {
      label: language === 'en-US' ? 'Gold Sponsor' : 'Patrocinador Ouro',
      color: 'from-amber-400 to-amber-600',
      textColor: 'text-amber-600 dark:text-amber-550',
      borderColor: 'border-t-amber-500 dark:border-t-amber-500',
      value: 'R$ 2.200',
      benefits: language === 'en-US' ? [
        'Logo on the event website',
        'Logo on visual banners',
        'Logo on badges (volunteers, speakers, guests)',
        'Logo on t-shirts (if produced)',
        'Social media promotion',
        'Stage banner & next to check-in',
        'Distribution of company materials',
      ] : [
        'Logomarca no site do evento',
        'Logomarca nos banners de identificação visual',
        'Logomarca no crachá (voluntários, palestrantes e convidados)',
        'Logomarca na camisa (se houver produção)',
        'Divulgação nas redes sociais do evento',
        'Banner no palco e ao lado do credenciamento',
        'Distribuição de materiais informativos da empresa',
      ],
    },
    silver: {
      label: language === 'en-US' ? 'Silver Sponsor' : 'Patrocinador Prata',
      color: 'from-gray-400 to-gray-600',
      textColor: 'text-gray-500 dark:text-gray-400',
      borderColor: 'border-t-gray-500 dark:border-t-gray-500',
      value: 'R$ 1.600',
      benefits: language === 'en-US' ? [
        'Logo on the event website',
        'Logo on visual banners',
        'Logo on badges (volunteers, speakers, guests)',
        'Logo on t-shirts (if produced)',
        'Social media promotion',
      ] : [
        'Logomarca no site do evento',
        'Logomarca nos banners de identificação visual',
        'Logomarca no crachá (voluntários, palestrantes e convidados)',
        'Logomarca na camisa (se houver produção)',
        'Divulgação nas redes sociais do evento',
      ],
    },
    bronze: {
      label: language === 'en-US' ? 'Bronze Sponsor' : 'Patrocinador Bronze',
      color: 'from-orange-400 to-orange-600',
      textColor: 'text-orange-600 dark:text-orange-450',
      borderColor: 'border-t-orange-500 dark:border-t-orange-500',
      value: 'R$ 1.000',
      benefits: language === 'en-US' ? [
        'Logo on the event website',
        'Logo on visual banners',
        'Logo on badges (volunteers, speakers, guests)',
      ] : [
        'Logomarca no site do evento',
        'Logomarca nos banners de identificação visual',
        'Logomarca no crachá (voluntários, palestrantes e convidados)',
      ],
    },
  };

  const SponsorPlaceholder = ({ tier, colorClass }: { tier: string; colorClass: string }) => (
    <div className="border-2 border-dashed border-gray-350 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 rounded-2xl p-6 text-center w-full max-w-[300px] flex flex-col justify-between hover:border-red-655 dark:hover:border-red-500 hover:scale-[1.02] hover:shadow-lg dark:hover:shadow-black/30 transition-all duration-300">
      <div>
        <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-955/20 flex items-center justify-center mx-auto mb-4 text-red-655 dark:text-red-400">
          <Building2 className="w-6 h-6" />
        </div>
        <span className={`text-[10px] font-black tracking-widest uppercase px-2.5 py-0.5 rounded-full border border-current ${colorClass} mb-3 inline-block`}>
          {language === 'en-US' ? `${tier} Tier` : `Nível ${tier}`}
        </span>
        <h4 className="text-base font-extrabold mb-1 text-gray-900 dark:text-white">
          {language === 'en-US' ? 'Become a Sponsor' : 'Seja um Patrocinador'}
        </h4>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-4 leading-relaxed">
          {language === 'en-US' ? 'Support Debian Day JP and promote your brand to hundreds of professionals.' : 'Apoie o Debian Day JP e promova sua marca para centenas de profissionais.'}
        </p>
      </div>
      <div>
        <a
          href="https://salsa.debian.org/debian-paraiba-team/debianday-mediakit/-/raw/main/mediakit.pdf?ref_type=heads&inline=false"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block w-full py-2 bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
        >
          {t('sponsors.btnPatrocinar')}
        </a>
      </div>
    </div>
  );

  if (!isPageActive) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex flex-col justify-between transition-colors duration-300">
        <Navigation />
        <main className="pt-20 md:pt-24 pb-16 flex-1 flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-8 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="absolute -top-10 -left-10 w-28 h-28 bg-red-500/5 rounded-full blur-xl" />
            <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-purple-500/5 rounded-full blur-xl" />

            <div className="p-4 bg-red-50 dark:bg-red-955/30 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50 rounded-2xl w-fit mx-auto mb-6">
              <AlertCircle className="w-10 h-10 animate-bounce" />
            </div>

            <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">
              {language === 'en-US' ? 'Page under Maintenance' : 'Página em Manutenção'}
            </h1>
            <p className="text-gray-650 dark:text-slate-350 text-sm mb-6">
              {language === 'en-US'
                ? 'The Sponsors page is temporarily deactivated by the organization.'
                : 'A página de Patrocinadores está temporariamente desativada pela organização.'}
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
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-slate-100 transition-colors duration-300">
      <Navigation />
      <div className="pt-20 md:pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
              {language === 'en-US' ? 'Sponsorship' : 'Nossos Patrocinadores'}
            </h1>
            <p className="text-lg text-gray-600 dark:text-slate-355 max-w-2xl leading-relaxed">
              {language === 'en-US'
                ? 'Meet the companies and organizations making Debian Day João Pessoa possible.'
                : 'Conheça as empresas e organizações que tornam o Debian Day João Pessoa possível.'}
            </p>
          </div>

          {/* Metrics Dashboard */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-red-600 dark:text-red-400" />
              {language === 'en-US' ? 'Event Metrics' : 'Métricas do Evento'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {metrics.map((metric, index) => (
                <div key={index} className="bg-white dark:bg-slate-900 border border-gray-200/50 dark:border-slate-800 rounded-2xl p-6 shadow-md hover:shadow-lg dark:hover:shadow-black/20 transition-all duration-350">
                  <div className={`${metric.color} mb-3`}>{metric.icon}</div>
                  <p className="text-sm text-gray-600 dark:text-slate-400 mb-1">{metric.label}</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">{metric.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ROI Information & Histórico 2025 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
            <div className="bg-white dark:bg-slate-900 border border-gray-200/50 dark:border-slate-800 rounded-2xl p-6 shadow-md">
              <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-955/20 flex items-center justify-center mb-4 text-blue-600 dark:text-blue-400">
                <Eye className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">
                {language === 'en-US' ? 'Digital Engagement' : 'Engajamento Digital'}
              </h3>
              <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                {language === 'en-US'
                  ? 'The event website registered over 2,000 unique visitors and more than 16,000 accesses during the event period.'
                  : 'O site do evento registrou mais de 2.000 visitantes únicos e mais de 16 mil acessos durante o período do evento.'}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-gray-200/50 dark:border-slate-800 rounded-2xl p-6 shadow-md">
              <div className="w-12 h-12 rounded-full bg-green-50 dark:bg-green-955/20 flex items-center justify-center mb-4 text-green-600 dark:text-green-400">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">
                {language === 'en-US' ? 'Previous Registrations' : 'Inscrições Anteriores'}
              </h3>
              <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                {language === 'en-US'
                  ? 'There were 324 registered attendees in the previous edition (2025), consolidating a highly engaged audience.'
                  : 'Foram 324 pessoas inscritas na edição anterior (2025), consolidando um público altamente engajado.'}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-gray-200/50 dark:border-slate-800 rounded-2xl p-6 shadow-md">
              <div className="w-12 h-12 rounded-full bg-purple-50 dark:bg-purple-955/20 flex items-center justify-center mb-4 text-purple-600 dark:text-purple-400">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">
                {language === 'en-US' ? 'Social Impact' : 'Impacto Social'}
              </h3>
              <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                {language === 'en-US'
                  ? 'The last edition of the event donated a part of the sponsorship funds to support a local NGO.'
                  : 'A última edição do evento destinou uma parte da verba de patrocínio para o apoio a uma ONG local.'}
              </p>
            </div>
          </div>

          {/* Tabela de Contrapartidas */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
              {language === 'en-US' ? 'Benefit Matrix per Sponsorship Tier' : 'Tabela de Contrapartidas por Cota'}
            </h2>
            <div className="overflow-x-auto bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-md">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-gray-50 dark:bg-slate-850 border-b border-gray-250 dark:border-slate-800 text-gray-955 dark:text-white text-xs font-bold uppercase tracking-wider">
                    <th className="p-4 md:p-5">{language === 'en-US' ? 'Benefit' : 'Contrapartida'}</th>
                    <th className="p-4 md:p-5 text-center text-amber-600 dark:text-amber-500 w-[120px]">{language === 'en-US' ? 'Gold' : 'Ouro'}</th>
                    <th className="p-4 md:p-5 text-center text-gray-500 dark:text-gray-400 w-[120px]">{language === 'en-US' ? 'Silver' : 'Prata'}</th>
                    <th className="p-4 md:p-5 text-center text-orange-655 dark:text-orange-400 w-[120px]">{language === 'en-US' ? 'Bronze' : 'Bronze'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-800 text-xs text-gray-755 dark:text-slate-300">
                  <tr>
                    <td className="p-4 md:p-5 font-semibold">
                      {language === 'en-US' ? '1. Logo on the event website' : '1. Logomarca no site do evento'}
                    </td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 md:p-5 font-semibold">
                      {language === 'en-US' ? '2. Logo on visual banners' : '2. Logomarca nos banners de identificação visual'}
                    </td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 md:p-5 font-semibold">
                      {language === 'en-US' ? '3. Logo on badge (volunteers, speakers, guests)' : '3. Logomarca no crachá (voluntários, palestrantes e convidados)'}
                    </td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 md:p-5 font-semibold">
                      {language === 'en-US' ? '4. Logo on t-shirt (if produced)' : '4. Logomarca na camisa (se houver produção)'}
                    </td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Minus size={16} className="text-gray-300 dark:text-slate-700 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 md:p-5 font-semibold">
                      {language === 'en-US' ? '5. Social media promotion' : '5. Divulgação nas redes sociais do evento'}
                    </td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Minus size={16} className="text-gray-300 dark:text-slate-700 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 md:p-5 font-semibold">
                      {language === 'en-US' ? '6. Stage banner & next to check-in' : '6. Banner no palco e ao lado do credenciamento'}
                    </td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Minus size={16} className="text-gray-300 dark:text-slate-700 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Minus size={16} className="text-gray-300 dark:text-slate-700 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 md:p-5 font-semibold">
                      {language === 'en-US' ? '7. Distribution of company materials' : '7. Distribuição de materiais informativos da empresa'}
                    </td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Minus size={16} className="text-gray-300 dark:text-slate-700 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Minus size={16} className="text-gray-300 dark:text-slate-700 mx-auto" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Sponsorship Tiers */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold mb-8 text-gray-900 dark:text-white">{t('sponsors.title')}</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Gold */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg dark:shadow-black/20 overflow-hidden border border-gray-200 dark:border-slate-800 border-t-4 border-t-amber-500 dark:border-t-amber-500 transition-colors duration-300">
                <div className={`bg-gradient-to-r ${categoryConfig.gold.color} p-6 text-white`}>
                  <h3 className="text-2xl font-bold font-display">{language === 'en-US' ? 'Gold' : 'Ouro'}</h3>
                </div>
                <div className="p-6 flex flex-col justify-between min-h-[360px]">
                  <ul className="space-y-3 mb-6">
                    {categoryConfig.gold.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-xs text-gray-700 dark:text-slate-300 flex items-start gap-2">
                        <Check size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-gray-150 dark:border-slate-800 pt-4 mt-auto">
                    <a
                      href="https://salsa.debian.org/debian-paraiba-team/debianday-mediakit/-/raw/main/mediakit.pdf?ref_type=heads&inline=false"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer w-full justify-center"
                    >
                      <FileText size={14} />
                      {t('sponsors.btnPatrocinar')}
                    </a>
                  </div>
                </div>
              </div>

              {/* Silver */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg dark:shadow-black/20 overflow-hidden border border-gray-200 dark:border-slate-800 border-t-4 border-t-gray-500 dark:border-t-gray-500 transition-colors duration-300">
                <div className={`bg-gradient-to-r ${categoryConfig.silver.color} p-6 text-white`}>
                  <h3 className="text-2xl font-bold font-display">{language === 'en-US' ? 'Silver' : 'Prata'}</h3>
                </div>
                <div className="p-6 flex flex-col justify-between min-h-[360px]">
                  <ul className="space-y-3 mb-6">
                    {categoryConfig.silver.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-xs text-gray-700 dark:text-slate-300 flex items-start gap-2">
                        <Check size={14} className="text-gray-500 flex-shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-gray-150 dark:border-slate-800 pt-4 mt-auto">
                    <a
                      href="https://salsa.debian.org/debian-paraiba-team/debianday-mediakit/-/raw/main/mediakit.pdf?ref_type=heads&inline=false"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer w-full justify-center"
                    >
                      <FileText size={14} />
                      {t('sponsors.btnPatrocinar')}
                    </a>
                  </div>
                </div>
              </div>

              {/* Bronze */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg dark:shadow-black/20 overflow-hidden border border-gray-200 dark:border-slate-800 border-t-4 border-t-orange-500 dark:border-t-orange-500 transition-colors duration-300">
                <div className={`bg-gradient-to-r ${categoryConfig.bronze.color} p-6 text-white`}>
                  <h3 className="text-2xl font-bold font-display">Bronze</h3>
                </div>
                <div className="p-6 flex flex-col justify-between min-h-[360px]">
                  <ul className="space-y-3 mb-6">
                    {categoryConfig.bronze.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-xs text-gray-700 dark:text-slate-300 flex items-start gap-2">
                        <Check size={14} className="text-orange-500 flex-shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-gray-150 dark:border-slate-800 pt-4 mt-auto">
                    <a
                      href="https://salsa.debian.org/debian-paraiba-team/debianday-mediakit/-/raw/main/mediakit.pdf?ref_type=heads&inline=false"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer w-full justify-center"
                    >
                      <FileText size={14} />
                      {t('sponsors.btnPatrocinar')}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contato para Patrocínio */}
          <div className="mb-16 max-w-3xl mx-auto">
            <div className="bg-white dark:bg-slate-900 border border-gray-200/60 dark:border-slate-800 rounded-3xl p-8 shadow-md hover:shadow-lg dark:hover:shadow-black/20 transition-all duration-300 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-red-500/5 rounded-full blur-xl pointer-events-none" />
              
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                {language === 'en-US' ? 'How to Sponsor Debian Day' : 'Como Patrocinar o Debian Day'}
              </h2>
              <p className="text-gray-650 dark:text-slate-350 mb-6 text-sm leading-relaxed max-w-xl mx-auto">
                {language === 'en-US'
                  ? 'To learn more about the event guidelines, available sponsorship tiers, benefits, and submit your proposal, access our official Media Kit.'
                  : 'Para conhecer as diretrizes do evento, cotas de patrocínio disponíveis, contrapartidas e os dados necessários para submeter sua proposta, acesse o nosso Media Kit oficial.'}
              </p>
              <a
                href="https://salsa.debian.org/debian-paraiba-team/debianday-mediakit/-/raw/main/mediakit.pdf?ref_type=heads&inline=false"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl transition-all duration-200 hover:scale-[1.02] shadow-md shadow-red-600/10 cursor-pointer"
              >
                <FileText size={16} />
                {t('sponsors.mediaKitBtn')}
              </a>
            </div>
          </div>

          {/* Current Sponsors */}
          <div className="mb-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">
                {language === 'en-US' ? 'Confirmed Sponsors & Support' : 'Patrocinadores & Apoio Confirmados'}
              </h2>
              <p className="text-gray-500 dark:text-slate-400 text-sm max-w-xl mx-auto">
                {language === 'en-US'
                  ? 'Check out the partner organizations and open sponsorship opportunities for the event.'
                  : 'Confira as organizações parceiras e as oportunidades de patrocínio abertas para o evento.'}
              </p>
            </div>

            {/* Opportunities (Sponsor tiers placeholders) */}
            <div className="mb-16">
              <h3 className="text-xl font-bold mb-6 text-center text-gray-900 dark:text-white">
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
              <div>
                <h3 className="text-xl font-bold mb-6 text-center text-blue-600 dark:text-blue-400">{t('sponsors.apoioTitle')}</h3>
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
          </div>

          {/* CTA */}
          <div className="bg-gradient-to-r from-red-600 to-red-700 dark:from-red-700 dark:to-red-800 rounded-3xl p-8 md:p-12 text-center text-white shadow-lg transition-colors duration-300">
            <h3 className="text-2xl md:text-3xl font-bold mb-4">
              {t('sponsors.mediaKitTitle')}
            </h3>
            <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto leading-relaxed text-sm">
              {language === 'en-US'
                ? 'Associate your brand with one of the largest free software events in Northeast Brazil. Reach professionals, developers, and tech community leaders.'
                : 'Associe sua marca a um dos maiores eventos de software livre do Nordeste. Alcance profissionais, desenvolvedores e líderes da comunidade tech.'}
            </p>
            <a
              href="mailto:contato@debiandayjp.org?subject=Patrocínio%20Debian%20Day%202026"
              className="inline-block px-10 py-3 bg-white text-red-600 dark:text-red-750 font-bold rounded-xl hover:bg-gray-100 transition-all duration-200 hover:scale-[1.02] shadow-md shadow-black/10 cursor-pointer"
            >
              {language === 'en-US' ? 'Get In Touch' : 'Entre em Contato'}
            </a>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
