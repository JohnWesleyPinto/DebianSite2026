import { BarChart3, TrendingUp, Users, Eye, Share2, Award, ArrowLeft, AlertCircle, Building2, MessageCircle, Check, Minus, Mail, Send } from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { trpc } from '@/lib/trpc';

interface Sponsor {
  id: number;
  name: string;
  category: 'gold' | 'silver' | 'bronze' | 'apoio';
  description: string;
  logo: string;
}

interface Metric {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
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

const metrics: Metric[] = [
  {
    label: 'Visitantes Esperados',
    value: '300',
    icon: <Users className="w-8 h-8" />,
    color: 'text-blue-600 dark:text-blue-400',
  },
  {
    label: 'Impressões Online',
    value: '16K+',
    icon: <Eye className="w-8 h-8" />,
    color: 'text-green-600 dark:text-green-400',
  },
  {
    label: 'Alcance em Redes',
    value: '2K+',
    icon: <Share2 className="w-8 h-8" />,
    color: 'text-purple-600 dark:text-purple-400',
  },
  {
    label: 'Cobertura de Mídia',
    value: '8+',
    icon: <BarChart3 className="w-8 h-8" />,
    color: 'text-orange-600 dark:text-orange-400',
  },
];

const categoryConfig = {
  gold: {
    label: 'Patrocinador Ouro',
    color: 'from-amber-400 to-amber-600',
    textColor: 'text-amber-600 dark:text-amber-550',
    borderColor: 'border-t-amber-500 dark:border-t-amber-500',
    value: 'R$ 2.200',
    benefits: [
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
    label: 'Patrocinador Prata',
    color: 'from-gray-400 to-gray-600',
    textColor: 'text-gray-500 dark:text-gray-400',
    borderColor: 'border-t-gray-500 dark:border-t-gray-500',
    value: 'R$ 1.600',
    benefits: [
      'Logomarca no site do evento',
      'Logomarca nos banners de identificação visual',
      'Logomarca no crachá (voluntários, palestrantes e convidados)',
      'Logomarca na camisa (se houver produção)',
      'Divulgação nas redes sociais do evento',
    ],
  },
  bronze: {
    label: 'Patrocinador Bronze',
    color: 'from-orange-400 to-orange-600',
    textColor: 'text-orange-600 dark:text-orange-450',
    borderColor: 'border-t-orange-500 dark:border-t-orange-500',
    value: 'R$ 1.000',
    benefits: [
      'Logomarca no site do evento',
      'Logomarca nos banners de identificação visual',
      'Logomarca no crachá (voluntários, palestrantes e convidados)',
    ],
  },
  apoio: {
    label: 'Apoio',
    color: 'from-blue-400 to-blue-600',
    textColor: 'text-blue-600 dark:text-blue-400',
    borderColor: 'border-t-blue-500 dark:border-t-blue-500',
    benefits: [
      'Apoio institucional/logístico ao evento',
    ],
  },
};

export default function Sponsors() {
  const { data: pageActiveSetting } = trpc.publicSettings.get.useQuery(
    { key: 'page_sponsors_active' },
    { retry: false }
  );
  const isPageActive = pageActiveSetting !== 'false';

  const apoioSponsors = sponsors.filter((s) => s.category === 'apoio');

  const SponsorPlaceholder = ({ tier, price, colorClass }: { tier: string; price: string; colorClass: string }) => (
    <div className="border-2 border-dashed border-gray-350 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 rounded-2xl p-6 text-center w-full max-w-[300px] flex flex-col justify-between hover:border-red-650 dark:hover:border-red-500 hover:scale-[1.02] hover:shadow-lg dark:hover:shadow-black/30 transition-all duration-300">
      <div>
        <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/20 flex items-center justify-center mx-auto mb-4 text-red-650 dark:text-red-400">
          <Building2 className="w-6 h-6" />
        </div>
        <span className={`text-[10px] font-black tracking-widest uppercase px-2.5 py-0.5 rounded-full border border-current ${colorClass} mb-3 inline-block`}>
          Nível {tier}
        </span>
        <h4 className="text-base font-extrabold mb-1 text-gray-900 dark:text-white">Seja um Patrocinador</h4>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-4 leading-relaxed">Apoie o Debian Day JP e promova sua marca para centenas de profissionais.</p>
      </div>
      <div>
        <p className="text-[10px] text-gray-450 dark:text-slate-500 font-semibold mb-1">Cota: {price}</p>
        <a
          href="mailto:faelcavalcanti@gmail.com;halencarjunior@gmail.com?subject=Patrocínio%20Debian%20Day%202026"
          className="inline-block w-full py-2 bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
        >
          Patrocinar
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

            <div className="p-4 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50 rounded-2xl w-fit mx-auto mb-6">
              <AlertCircle className="w-10 h-10 animate-bounce" />
            </div>

            <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Página em Manutenção</h1>
            <p className="text-gray-600 dark:text-slate-350 text-sm mb-6">
              A página de <strong className="text-red-600 dark:text-red-400">Patrocinadores</strong> está temporariamente desativada pela organização.
            </p>

            <a
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-100 dark:bg-slate-850 hover:bg-gray-200 dark:hover:bg-slate-750 text-gray-700 dark:text-slate-200 text-sm font-bold rounded-xl transition-all cursor-pointer"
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
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-slate-100 transition-colors duration-300">
      <Navigation />
      <div className="pt-20 md:pt-24 pb-16">
        <div className="container">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
              Nossos Patrocinadores
            </h1>
            <p className="text-lg text-gray-600 dark:text-slate-350 max-w-2xl leading-relaxed">
              Conheça as empresas e organizações que tornam o Debian Day João Pessoa possível.
            </p>
          </div>

          {/* Metrics Dashboard */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-red-600 dark:text-red-400" />
              Métricas do Evento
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
              <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950/20 flex items-center justify-center mb-4 text-blue-600 dark:text-blue-400">
                <Eye className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Engajamento Digital</h3>
              <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                O site do evento registrou mais de <strong className="text-gray-900 dark:text-white">2.000 visitantes únicos</strong> e mais de <strong className="text-gray-900 dark:text-white">16 mil acessos</strong> durante o período do evento.
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-gray-200/50 dark:border-slate-800 rounded-2xl p-6 shadow-md">
              <div className="w-12 h-12 rounded-full bg-green-50 dark:bg-green-950/20 flex items-center justify-center mb-4 text-green-600 dark:text-green-400">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Inscrições Anteriores</h3>
              <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                Foram <strong className="text-gray-900 dark:text-white">324 pessoas inscritas</strong> na edição anterior (2025), consolidando um público altamente engajado.
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-gray-200/50 dark:border-slate-800 rounded-2xl p-6 shadow-md">
              <div className="w-12 h-12 rounded-full bg-purple-50 dark:bg-purple-950/20 flex items-center justify-center mb-4 text-purple-600 dark:text-purple-400">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Impacto Social</h3>
              <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                O evento reverteu <strong className="text-gray-900 dark:text-white">50% de todo o patrocínio captado</strong> em doação direta para uma ONG de caridade local.
              </p>
            </div>
          </div>

          {/* Tabela de Contrapartidas */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
              Tabela de Contrapartidas por Cota
            </h2>
            <div className="overflow-x-auto bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-md">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-gray-50 dark:bg-slate-850 border-b border-gray-250 dark:border-slate-800 text-gray-955 dark:text-white text-xs font-bold uppercase tracking-wider">
                    <th className="p-4 md:p-5">Contrapartida</th>
                    <th className="p-4 md:p-5 text-center text-amber-600 dark:text-amber-500 w-[120px]">Ouro</th>
                    <th className="p-4 md:p-5 text-center text-gray-500 dark:text-gray-400 w-[120px]">Prata</th>
                    <th className="p-4 md:p-5 text-center text-orange-655 dark:text-orange-400 w-[120px]">Bronze</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-800 text-xs text-gray-755 dark:text-slate-300">
                  <tr>
                    <td className="p-4 md:p-5 font-semibold">1. Logomarca no site do evento</td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 md:p-5 font-semibold">2. Logomarca nos banners de identificação visual</td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 md:p-5 font-semibold">3. Logomarca no crachá (voluntários, palestrantes e convidados)</td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 md:p-5 font-semibold">4. Logomarca na camisa (se houver produção)</td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Minus size={16} className="text-gray-300 dark:text-slate-700 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 md:p-5 font-semibold">5. Divulgação nas redes sociais do evento</td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Minus size={16} className="text-gray-300 dark:text-slate-700 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 md:p-5 font-semibold">6. Banner no palco e ao lado do credenciamento</td>
                    <td className="p-4 md:p-5 text-center"><Check size={18} className="text-green-600 dark:text-green-400 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Minus size={16} className="text-gray-300 dark:text-slate-700 mx-auto" /></td>
                    <td className="p-4 md:p-5 text-center"><Minus size={16} className="text-gray-300 dark:text-slate-700 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="p-4 md:p-5 font-semibold">7. Distribuição de materiais informativos da empresa</td>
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
            <h2 className="text-2xl font-bold mb-8 text-gray-900 dark:text-white">Níveis de Patrocínio e Valores</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Gold */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg dark:shadow-black/20 overflow-hidden border border-gray-200 dark:border-slate-800 border-t-4 border-t-amber-500 dark:border-t-amber-500 transition-colors duration-300">
                <div className={`bg-gradient-to-r ${categoryConfig.gold.color} p-6 text-white`}>
                  <h3 className="text-2xl font-bold font-display">Ouro</h3>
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
                    <p className="text-[10px] text-gray-500 dark:text-slate-400 mb-0.5">Investimento:</p>
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{categoryConfig.gold.value}</p>
                      <a
                        href="https://wa.me/5583996046104?text=Olá%20Rafael,%20gostaria%20de%20conversar%20sobre%20o%20patrocínio%20do%20Debian%20Day%202026%20no%20nível%20Ouro."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <MessageCircle size={14} />
                        Patrocinar
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Silver */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg dark:shadow-black/20 overflow-hidden border border-gray-200 dark:border-slate-800 border-t-4 border-t-gray-500 dark:border-t-gray-500 transition-colors duration-300">
                <div className={`bg-gradient-to-r ${categoryConfig.silver.color} p-6 text-white`}>
                  <h3 className="text-2xl font-bold font-display">Prata</h3>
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
                    <p className="text-[10px] text-gray-500 dark:text-slate-400 mb-0.5">Investimento:</p>
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{categoryConfig.silver.value}</p>
                      <a
                        href="https://wa.me/5583996046104?text=Olá%20Rafael,%20gostaria%20de%20conversar%20sobre%20o%20patrocínio%20do%20Debian%20Day%202026%20no%20nível%20Prata."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <MessageCircle size={14} />
                        Patrocinar
                      </a>
                    </div>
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
                    <p className="text-[10px] text-gray-500 dark:text-slate-400 mb-0.5">Investimento:</p>
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{categoryConfig.bronze.value}</p>
                      <a
                        href="https://wa.me/5583996046104?text=Olá%20Rafael,%20gostaria%20de%20conversar%20sobre%20o%20patrocínio%20do%20Debian%20Day%202026%20no%20nível%20Bronze."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <MessageCircle size={14} />
                        Patrocinar
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>



          {/* Contato para Patrocínio */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
              Contato para Patrocínio
            </h2>
            <p className="text-gray-650 dark:text-slate-350 mb-6 text-sm leading-relaxed">
              Para fechar uma cota de patrocínio ou tirar dúvidas sobre o evento, entre em contato diretamente com a equipe organizadora:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Rafael Rocha */}
              <div className="bg-white dark:bg-slate-900 border border-gray-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-md hover:shadow-lg dark:hover:shadow-black/20 transition-all duration-300 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Rafael Rocha</h3>
                  <ul className="space-y-3 text-sm text-gray-600 dark:text-slate-405">
                    <li className="flex items-center gap-3">
                      <Mail size={16} className="text-red-500" />
                      <a href="mailto:faelcavalcanti@gmail.com" className="hover:text-red-650 dark:hover:text-red-400 transition-colors">
                        faelcavalcanti@gmail.com
                      </a>
                    </li>
                    <li className="flex items-center gap-3">
                      <Send size={16} className="text-red-500" />
                      <a href="https://t.me/faelcavalcanti" target="_blank" rel="noopener noreferrer" className="hover:text-red-650 dark:hover:text-red-400 transition-colors">
                        @faelcavalcanti (Telegram)
                      </a>
                    </li>
                  </ul>
                </div>
                <div className="mt-6 border-t border-gray-100 dark:border-slate-800/80 pt-4">
                  <a
                    href="https://wa.me/5583996046104?text=Olá%20Rafael,%20gostaria%20de%20conversar%20sobre%20o%20patrocínio%20do%20Debian%20Day%202026."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer w-full justify-center"
                  >
                    <MessageCircle size={14} />
                    Falar no WhatsApp (83) 99604-6104
                  </a>
                </div>
              </div>

              {/* Humberto Júnior */}
              <div className="bg-white dark:bg-slate-900 border border-gray-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-md hover:shadow-lg dark:hover:shadow-black/20 transition-all duration-300 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Humberto Júnior</h3>
                  <ul className="space-y-3 text-sm text-gray-600 dark:text-slate-405">
                    <li className="flex items-center gap-3">
                      <Mail size={16} className="text-red-500" />
                      <a href="mailto:halencarjunior@gmail.com" className="hover:text-red-650 dark:hover:text-red-400 transition-colors">
                        halencarjunior@gmail.com
                      </a>
                    </li>
                    <li className="flex items-center gap-3">
                      <Send size={16} className="text-red-500" />
                      <a href="https://t.me/humbertojunio" target="_blank" rel="noopener noreferrer" className="hover:text-red-650 dark:hover:text-red-400 transition-colors">
                        @humbertojunio (Telegram)
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Current Sponsors */}
          <div className="mb-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">Patrocinadores & Apoio Confirmados</h2>
              <p className="text-gray-500 dark:text-slate-400 text-sm max-w-xl mx-auto">
                Confira as organizações parceiras e as oportunidades de patrocínio abertas para o evento.
              </p>
            </div>

            {/* Opportunities (Sponsor tiers placeholders) */}
            <div className="mb-16">
              <h3 className="text-xl font-bold mb-6 text-center text-gray-900 dark:text-white">Patrocinadores</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto justify-items-center">
                <SponsorPlaceholder tier="Ouro" price={categoryConfig.gold.value} colorClass="text-amber-600 border-amber-600/20 bg-amber-50/10" />
                <SponsorPlaceholder tier="Prata" price={categoryConfig.silver.value} colorClass="text-slate-500 border-slate-500/20 bg-slate-50/10" />
                <SponsorPlaceholder tier="Bronze" price={categoryConfig.bronze.value} colorClass="text-orange-600 border-orange-600/20 bg-orange-50/10" />
              </div>
            </div>

            {/* Apoio */}
            {apoioSponsors.length > 0 && (
              <div>
                <h3 className="text-xl font-bold mb-6 text-center text-blue-600 dark:text-blue-400">Apoio</h3>
                <div className="flex flex-wrap justify-center gap-8">
                  {apoioSponsors.map((sponsor) => (
                    <div
                      key={sponsor.id}
                      className="bg-white dark:bg-slate-900 border border-gray-200/60 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-md dark:shadow-black/20 hover:scale-[1.01] transition-all duration-300 overflow-hidden w-full sm:w-[280px] md:w-[240px] shrink-0 flex flex-col justify-between"
                    >
                      <div className="h-24 bg-white dark:bg-slate-950 flex items-center justify-center border-b border-gray-100 dark:border-slate-800/80 p-3">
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
          </div>

          {/* CTA */}
          <div className="bg-gradient-to-r from-red-600 to-red-700 dark:from-red-700 dark:to-red-800 rounded-3xl p-8 md:p-12 text-center text-white shadow-lg transition-colors duration-300">
            <h3 className="text-2xl md:text-3xl font-bold mb-4">
              Quer Patrocinar o Debian Day JP 2026?
            </h3>
            <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto leading-relaxed text-sm">
              Associe sua marca a um dos maiores eventos de software livre do Nordeste. Alcance profissionais, desenvolvedores e líderes da comunidade tech.
            </p>
            <a
              href="mailto:faelcavalcanti@gmail.com;halencarjunior@gmail.com?subject=Patrocínio%20Debian%20Day%202026"
              className="inline-block px-10 py-3 bg-white text-red-600 dark:text-red-750 font-bold rounded-xl hover:bg-gray-100 transition-all duration-200 hover:scale-[1.02] shadow-md shadow-black/10 cursor-pointer"
            >
              Entre em Contato
            </a>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
