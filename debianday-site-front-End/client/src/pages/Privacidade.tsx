import React from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { ShieldCheck, Eye, Database, HelpCircle, Lock } from 'lucide-react';

export default function Privacidade() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 flex flex-col">
      <Navigation />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12 pt-24 md:pt-28">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-bold tracking-wider uppercase border border-red-100 mb-4 shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5" /> Segurança da Informação
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight mb-3">
            Política de <span className="bg-clip-text text-transparent bg-gradient-to-r from-red-600 via-pink-600 to-purple-600">Privacidade & LGPD</span>
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Entenda de forma transparente quais dados coletamos, a finalidade do tratamento e como garantimos a proteção das suas informações pessoais no Debian Day JP 2026.
          </p>
        </div>

        {/* Content Card */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-10 shadow-sm space-y-8">
          
          {/* Section 1: Intro */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2.5">
              <span className="p-1.5 bg-red-50 text-red-600 border border-red-100 rounded-lg"><Eye className="w-4 h-4" /></span>
              1. Visão Geral e Compromisso
            </h2>
            <p className="text-gray-600 leading-relaxed text-sm">
              O comitê organizador do **Debian Day João Pessoa 2026** valoriza a sua privacidade. Esta política foi elaborada em estrita conformidade com a **Lei Geral de Proteção de Dados Pessoais (LGPD) - Lei nº 13.709/2018**, para demonstrar o nosso compromisso em coletar apenas as informações estritamente necessárias para a realização das atividades do evento de Software Livre.
            </p>
          </div>

          {/* Section 2: Data Colected */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2.5">
              <span className="p-1.5 bg-red-50 text-red-600 border border-red-100 rounded-lg"><Database className="w-4 h-4" /></span>
              2. Quais Dados Coletamos e Para Quê?
            </h2>
            <p className="text-gray-600 leading-relaxed text-sm mb-4">
              Ao preencher o nosso formulário de inscrição, coletamos e processamos os seguintes dados com bases legais legítimas (execução de contrato/evento e consentimento):
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 border border-gray-150 rounded-xl">
                <span className="font-bold text-gray-900 text-sm block mb-1">Nome Completo</span>
                <p className="text-gray-500 text-xs leading-normal">
                  Identificação do participante para credenciamento oficial, controle de entrada física e impressão de certificados de participação.
                </p>
              </div>

              <div className="p-4 bg-gray-50 border border-gray-150 rounded-xl">
                <span className="font-bold text-gray-900 text-sm block mb-1">E-mail institucional/pessoal</span>
                <p className="text-gray-500 text-xs leading-normal">
                  Envio do código do Ticket Hash (ingresso), avisos importantes de agenda, alterações de horários, envio de certificado pós-evento e envio de comunicações sobre novas edições e atividades do Debian Day.
                </p>
              </div>

              <div className="p-4 bg-gray-50 border border-gray-150 rounded-xl">
                <span className="font-bold text-gray-900 text-sm block mb-1">CPF (Cadastro de Pessoas Físicas)</span>
                <p className="text-gray-500 text-xs leading-normal">
                  Chave obrigatória para validação de segurança no credenciamento, evitando fraudes ou duplicidade de ingressos, além de exigência de acesso à instituição de ensino parceira.
                </p>
              </div>

              <div className="p-4 bg-gray-50 border border-gray-150 rounded-xl">
                <span className="font-bold text-gray-900 text-sm block mb-1">Número de Celular</span>
                <p className="text-gray-500 text-xs leading-normal">
                  Canal alternativo de contato emergencial no dia do evento e suporte de credenciamento em caso de perda do e-mail de confirmação.
                </p>
              </div>

              <div className="p-4 bg-gray-50 border border-gray-150 rounded-xl">
                <span className="font-bold text-gray-900 text-sm block mb-1">Empresa / Instituição</span>
                <p className="text-gray-500 text-xs leading-normal">
                  Métrica estatística anônima do público do evento para fins de transparência de fomento tecnológico local junto aos patrocinadores.
                </p>
              </div>

              <div className="p-4 bg-gray-50 border border-gray-150 rounded-xl">
                <span className="font-bold text-gray-900 text-sm block mb-1">Nível de Linux</span>
                <p className="text-gray-500 text-xs leading-normal">
                  Informação usada de forma agregada para adequação de conteúdo pedagógico nas palestras e oficinas programadas.
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Data Security */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2.5">
              <span className="p-1.5 bg-red-50 text-red-600 border border-red-100 rounded-lg"><Lock className="w-4 h-4" /></span>
              3. Como Protegemos Seus Dados?
            </h2>
            <p className="text-gray-600 leading-relaxed text-sm">
              Adotamos medidas rígidas de segurança para garantir a confidencialidade das informações recolhidas.
            </p>
            <ul className="list-disc list-inside text-gray-500 text-xs space-y-2 mt-3 pl-2">
              <li>Todos os dados trafegam por conexões seguras e encriptadas (HTTPS).</li>
              <li>A lista pública de inscritos destinada a networking **oculta e-mails, telefones, CPFs e os Ticket Hashes de segurança**.</li>
              <li>Apenas administradores de papel elevado (`sysadmin`) possuem acesso aos dados dos Ticket Hashes para controle contra fraude de ingressos.</li>
              <li>Não comercializamos, alugamos ou compartilhamos dados pessoais com marcas patrocinadoras ou parceiros externos.</li>
            </ul>
          </div>

          {/* Section 4: Data Rights */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2.5">
              <span className="p-1.5 bg-red-50 text-red-600 border border-red-100 rounded-lg"><HelpCircle className="w-4 h-4" /></span>
              4. Direitos do Titular (Seus Direitos)
            </h2>
            <p className="text-gray-600 leading-relaxed text-sm mb-3">
              Como titular dos dados sob a LGPD, você possui plenos direitos assegurados, incluindo:
            </p>
            <ul className="list-disc list-inside text-gray-500 text-xs space-y-2 pl-2">
              <li>Confirmar a existência de tratamento de dados.</li>
              <li>Solicitar o acesso, correção de dados incompletos, inexatos ou desatualizados.</li>
              <li>Solicitar a **exclusão completa** dos seus dados da nossa base de inscrições (o que cancelará automaticamente o seu ingresso no evento).</li>
            </ul>
            <p className="text-gray-600 leading-relaxed text-sm mt-4">
              Para exercer qualquer um destes direitos, basta enviar uma mensagem de e-mail ao nosso Encarregado de Proteção de Dados (DPO) através do endereço: <a href="mailto:contato@debiandayjp.org" className="text-red-600 font-semibold hover:underline">contato@debiandayjp.org</a>.
            </p>
          </div>

          {/* Footer note */}
          <div className="pt-6 border-t border-gray-100 text-xs text-gray-400 text-center">
            Última atualização deste documento: 28 de maio de 2026.
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
