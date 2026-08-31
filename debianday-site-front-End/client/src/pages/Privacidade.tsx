import React from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { ShieldCheck, Eye, Database, HelpCircle, Lock, Scale } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Privacidade() {
  const { t, language } = useLanguage();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-800 dark:text-slate-200 flex flex-col transition-colors duration-300">
      <Navigation />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12 pt-24 md:pt-28">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 dark:bg-red-955/20 text-red-655 dark:text-red-400 text-xs font-bold tracking-wider uppercase border border-red-100 dark:border-red-900/35 mb-4 shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5" /> {language === 'en-US' ? 'Information Security' : 'Segurança da Informação'}
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tight mb-3">
            {language === 'en-US' ? (
              <>
                Privacy Policy & <span className="bg-clip-text text-transparent bg-gradient-to-r from-red-600 via-pink-600 to-purple-600">LGPD Compliance</span>
              </>
            ) : (
              <>
                Política de <span className="bg-clip-text text-transparent bg-gradient-to-r from-red-600 via-pink-600 to-purple-600">Privacidade & LGPD</span>
              </>
            )}
          </h1>
          <p className="text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
            {language === 'en-US'
              ? 'Understand transparently what data we collect, the purpose of processing, and how we protect your personal information at Debian Day JP 2026.'
              : 'Entenda de forma transparente quais dados coletamos, a finalidade do tratamento e como garantimos a proteção das suas informações pessoais no Debian Day JP 2026.'}
          </p>
        </div>

        {/* Content Card */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 md:p-10 shadow-sm space-y-8">
          
          {/* Section 1: Intro */}
          {language === 'en-US' ? (
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2.5">
                <span className="p-1.5 bg-red-50 dark:bg-red-955/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/35 rounded-lg"><Eye className="w-4 h-4" /></span>
                1. Overview and Commitment
              </h2>
              <p className="text-gray-650 dark:text-slate-400 leading-relaxed text-sm">
                The organizing committee of <strong>Debian Day João Pessoa 2026</strong> values your privacy. This policy has been drafted in strict compliance with the <strong>Brazilian General Data Protection Regulation (LGPD) - Law No. 13.709/2018</strong>, to demonstrate our commitment to collecting only the information strictly necessary to hold this Free Software community event.
              </p>
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2.5">
                <span className="p-1.5 bg-red-50 dark:bg-red-955/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/35 rounded-lg"><Eye className="w-4 h-4" /></span>
                1. Visão Geral e Compromisso
              </h2>
              <p className="text-gray-600 dark:text-slate-400 leading-relaxed text-sm">
                O comitê organizador do <strong>Debian Day João Pessoa 2026</strong> valoriza a sua privacidade. Esta política foi elaborada em estrita conformidade com a <strong>Lei Geral de Proteção de Dados Pessoais (LGPD) - Lei nº 13.709/2018</strong>, para demonstrar o nosso compromisso em coletar apenas as informações estritamente necessárias para a realização das atividades do evento de Software Livre.
              </p>
            </div>
          )}

          {/* Section 2: Data Collected */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2.5">
              <span className="p-1.5 bg-red-50 dark:bg-red-955/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/35 rounded-lg"><Database className="w-4 h-4" /></span>
              {language === 'en-US' ? '2. What Data We Collect and Why?' : '2. Quais Dados Coletamos e Para Quê?'}
            </h2>
            <p className="text-gray-600 dark:text-slate-400 leading-relaxed text-sm mb-4">
              {language === 'en-US'
                ? 'When filling out our registration form, we collect and process the following data based on legitimate legal grounds (contract/event execution and consent):'
                : 'Ao preencher o nosso formulário de inscrição, coletamos e processamos os seguintes dados com bases legais legítimas (execução de contrato/evento e consentimento):'}
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-slate-950 border border-gray-150 dark:border-slate-850 rounded-xl">
                <span className="font-bold text-gray-900 dark:text-white text-sm block mb-1">
                  {language === 'en-US' ? 'Full Name' : 'Nome Completo'}
                </span>
                <p className="text-gray-500 dark:text-slate-450 text-xs leading-normal">
                  {language === 'en-US'
                    ? 'Participant identification for official check-in, physical entrance control, and printing participation certificates.'
                    : 'Identificação do participante para credenciamento oficial, controle de entrada física e impressão de certificados de participação.'}
                </p>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-slate-950 border border-gray-150 dark:border-slate-855 rounded-xl">
                <span className="font-bold text-gray-900 dark:text-white text-sm block mb-1">
                  {language === 'en-US' ? 'Personal/Institutional Email' : 'E-mail institucional/pessoal'}
                </span>
                <p className="text-gray-500 dark:text-slate-450 text-xs leading-normal">
                  {language === 'en-US'
                    ? 'Sending the Ticket Hash code, important schedule notices, timing changes, post-event certificate delivery, and communications about future editions and Debian Day activities.'
                    : 'Envio do código do Ticket Hash (ingresso), avisos importantes de agenda, alterações de horários, envio de certificado pós-evento e envio de comunicações sobre novas edições e atividades do Debian Day.'}
                </p>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-slate-950 border border-gray-150 dark:border-slate-855 rounded-xl">
                <span className="font-bold text-gray-900 dark:text-white text-sm block mb-1">
                  {language === 'en-US' ? 'CPF (National Tax Registry)' : 'CPF (Cadastro de Pessoas Físicas)'}
                </span>
                <p className="text-gray-500 dark:text-slate-450 text-xs leading-normal">
                  {language === 'en-US'
                    ? 'Mandatory key for security validation at check-in, preventing fraud or duplicate tickets, and a requirement for access to the partner educational institution.'
                    : 'Chave obrigatória para validação de segurança no credenciamento, evitando fraudes ou duplicidade de ingressos, além de exigência de acesso à instituição de ensino parceira.'}
                </p>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-slate-950 border border-gray-150 dark:border-slate-855 rounded-xl">
                <span className="font-bold text-gray-900 dark:text-white text-sm block mb-1">
                  {language === 'en-US' ? 'Cell Phone Number' : 'Número de Celular'}
                </span>
                <p className="text-gray-500 dark:text-slate-455 text-xs leading-normal">
                  {language === 'en-US'
                    ? 'Alternative channel for emergency contact on the event day and check-in support if the confirmation email is lost.'
                    : 'Canal alternativo de contato emergencial no dia do evento e suporte de credenciamento em caso de perda do e-mail de confirmação.'}
                </p>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-slate-950 border border-gray-150 dark:border-slate-855 rounded-xl">
                <span className="font-bold text-gray-900 dark:text-white text-sm block mb-1">
                  {language === 'en-US' ? 'Company / Institution' : 'Empresa / Instituição'}
                </span>
                <p className="text-gray-500 dark:text-slate-455 text-xs leading-normal">
                  {language === 'en-US'
                    ? 'Information about Company and Linux Level will be used in reports in a strictly aggregated and anonymized way for technological development metrics.'
                    : 'A informação sobre Empresa e Nível de Linux será utilizada em relatórios de forma estritamente agregada e anonimizada para fins de métricas de fomento tecnológico.'}
                </p>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-slate-950 border border-gray-150 dark:border-slate-855 rounded-xl">
                <span className="font-bold text-gray-900 dark:text-white text-sm block mb-1">
                  {language === 'en-US' ? 'Linux Knowledge Level' : 'Nível de Linux'}
                </span>
                <p className="text-gray-500 dark:text-slate-455 text-xs leading-normal">
                  {language === 'en-US'
                    ? 'Information about Company and Linux Level will be used in reports in a strictly aggregated and anonymized way to adapt the pedagogical content of the event.'
                    : 'A informação sobre Empresa e Nível de Linux será utilizada em relatórios de forma estritamente agregada e anonimizada para adequação de conteúdo pedagógico do evento.'}
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Data Security */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2.5">
              <span className="p-1.5 bg-red-50 dark:bg-red-955/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/35 rounded-lg"><Lock className="w-4 h-4" /></span>
              {language === 'en-US' ? '3. How Do We Protect Your Data?' : '3. Como Protegemos Seus Dados?'}
            </h2>
            <p className="text-gray-650 dark:text-slate-400 leading-relaxed text-sm">
              {language === 'en-US'
                ? 'We adopt strict security measures to ensure the confidentiality of the collected information:'
                : 'Adotamos medidas rígidas de segurança para garantir a confidencialidade das informações recolhidas:'}
            </p>
            <ul className="list-disc list-inside text-gray-500 dark:text-slate-400 text-xs space-y-2 mt-3 pl-2">
              {language === 'en-US' ? (
                <>
                  <li>All data travels over secure and encrypted connections (HTTPS).</li>
                  <li>The public attendee list for networking <strong>hides emails, phone numbers, CPFs, and security Ticket Hashes</strong>.</li>
                  <li>Only high-level administrators (<code>sysadmin</code>) have access to Ticket Hash data for ticket fraud control.</li>
                  <li>We do not sell data. Data sharing may occur with institutional partners exclusively for operational, access control, and certification purposes, in compliance with LGPD.</li>
                </>
              ) : (
                <>
                  <li>Todos os dados trafegam por conexões seguras e encriptadas (HTTPS).</li>
                  <li>A lista pública de inscritos destinada a networking <strong>oculta e-mails, telefones, CPFs e os Ticket Hashes de segurança</strong>.</li>
                  <li>Apenas administradores de papel elevado (<code>sysadmin</code>) possuem acesso aos dados dos Ticket Hashes para controle contra fraude de ingressos.</li>
                  <li>Não comercializamos dados. O compartilhamento de informações pode ocorrer com parceiros institucionais exclusivamente para fins operacionais, controle de acesso e emissão de certificados, em conformidade com a LGPD.</li>
                </>
              )}
            </ul>

            <p className="text-gray-650 dark:text-slate-400 leading-relaxed text-xs mt-3 bg-gray-50 dark:bg-slate-950 border border-gray-150 dark:border-slate-850 p-3 rounded-xl">
              {language === 'en-US' ? (
                <>
                  <strong>Use of Cookies:</strong> Our site only uses essential technical cookies for system operation (like session control and login). We do not use tracking cookies or third-party telemetry services.
                </>
              ) : (
                <>
                  <strong>Uso de Cookies:</strong> Nosso site utiliza apenas cookies técnicos essenciais para o funcionamento do sistema (como controle de sessão e login). Não usamos cookies de rastreamento ou serviços de telemetria de terceiros.
                </>
              )}
            </p>
          </div>

          {/* Section 4: Data Rights */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2.5">
              <span className="p-1.5 bg-red-50 dark:bg-red-955/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/35 rounded-lg"><HelpCircle className="w-4 h-4" /></span>
              {language === 'en-US' ? '4. Data Subject Rights (Your Rights)' : '4. Direitos do Titular (Seus Direitos)'}
            </h2>
            <p className="text-gray-650 dark:text-slate-400 leading-relaxed text-sm mb-3">
              {language === 'en-US'
                ? 'As a data subject under LGPD, you have full rights assured, including:'
                : 'Como titular dos dados sob a LGPD, você possui plenos direitos assegurados, incluindo:'}
            </p>
            <ul className="list-disc list-inside text-gray-500 dark:text-slate-400 text-xs space-y-2 pl-2">
              {language === 'en-US' ? (
                <>
                  <li>Confirm the existence of data processing.</li>
                  <li>Request access, correction of incomplete, inaccurate or outdated data.</li>
                  <li>Request data portability to another service provider.</li>
                  <li>Get information about public and private entities with which we share data.</li>
                  <li>Request revocation of previously given consent.</li>
                  <li>Request the <strong>complete erasure</strong> of your data from our registration database (which will automatically cancel your event ticket).</li>
                </>
              ) : (
                <>
                  <li>Confirmar a existência de tratamento de dados.</li>
                  <li>Solicitar o acesso, correção de dados incompletos, inexatos ou desatualizados.</li>
                  <li>Solicitar a portabilidade dos dados a outro fornecedor de serviço.</li>
                  <li>Obter informações sobre as entidades públicas e privadas com as quais realizamos o compartilhamento de dados.</li>
                  <li>Solicitar a revogação do consentimento anteriormente fornecido para o tratamento de dados.</li>
                  <li>Solicitar a <strong>exclusão completa</strong> dos seus dados da nossa base de inscrições (o que cancelará automaticamente o seu ingresso no evento).</li>
                </>
              )}
            </ul>
            <p className="text-gray-650 dark:text-slate-450 leading-relaxed text-sm mt-4">
              {language === 'en-US' ? (
                <>
                  To exercise any of these rights, send an email to our Data Protection Officer (DPO) at:{' '}
                  <a href="mailto:contato@debiandayjp.org" className="text-red-655 font-semibold hover:underline">
                    contato@debiandayjp.org
                  </a>.
                </>
              ) : (
                <>
                  Para exercer qualquer um destes direitos, basta enviar uma mensagem de e-mail ao nosso Encarregado de Proteção de Dados (DPO) através do endereço:{' '}
                  <a href="mailto:contato@debiandayjp.org" className="text-red-655 font-semibold hover:underline">
                    contato@debiandayjp.org
                  </a>.
                </>
              )}
            </p>
          </div>

          {/* Section 5: Terms of Use */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2.5">
              <span className="p-1.5 bg-red-50 dark:bg-red-955/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/35 rounded-lg"><Scale className="w-4 h-4" /></span>
              {language === 'en-US' ? '5. System Terms of Use' : '5. Termos de Uso do Sistema'}
            </h2>
            <p className="text-gray-655 dark:text-slate-400 leading-relaxed text-sm mb-4">
              {language === 'en-US'
                ? 'By using our systems and registering for Debian Day JP 2026, you agree to the following conditions of use:'
                : 'Ao utilizar os nossos sistemas e se inscrever no Debian Day JP 2026, você concorda com as seguintes condições de uso:'}
            </p>
            <div className="space-y-4 text-gray-500 dark:text-slate-400 text-xs pl-2">
              {language === 'en-US' ? (
                <>
                  <p>
                    <strong>Registration & Access:</strong> Registration is personal, non-transferable, and free. Physical access to the event requires presenting an official photo ID containing the CPF provided at registration.
                  </p>
                  <p>
                    <strong>Code of Conduct:</strong> Debian Day is a safe and welcoming space for everyone. All participants are expected to maintain a respectful, collaborative, and harassment-free attitude. The organizing committee reserves the right to warn or remove participants who violate these rules.
                  </p>
                  <p>
                    <strong>Use of Image:</strong> The event will be recorded by official photographers and videographers. By registering, you grant free authorization to use your image and voice in photos, videos, and promotional materials of Debian Day and the Debian Paraíba community, without commercial purposes.
                  </p>
                  <p>
                    <strong>Schedule Changes:</strong> The event agenda (speakers, rooms, and times) is subject to changes due to logistical issues or force majeure. We will do our best to communicate substantial modifications through official channels.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>Inscrição e Acesso:</strong> A inscrição é pessoal, intransferível e gratuita. O acesso físico ao evento está condicionado à apresentação de documento de identificação oficial com foto contendo o CPF informado no momento da inscrição.
                  </p>
                  <p>
                    <strong>Código de Conduta:</strong> O Debian Day é um espaço seguro e acolhedor para todas as pessoas. Espera-se que todos os participantes mantenham postura respeitosa, colaborativa e livre de assédio. A comissão organizadora reserva-se o direito de advertir ou remover participantes cujo comportamento viole estas regras.
                  </p>
                  <p>
                    <strong>Uso de Imagem:</strong> O evento será registrado por fotógrafos e cinegrafistas oficiais. Ao se inscrever, você autoriza gratuitamente o uso da sua imagem e voz em fotos, vídeos e materiais de divulgação institucional do Debian Day e da comunidade Debian Paraíba, sem fins lucrativos.
                  </p>
                  <p>
                    <strong>Alterações na Programação:</strong> A agenda do evento (palestrantes, salas e horários) está sujeita a alterações em razão de imprevistos logísticos ou de força maior. Faremos o possível para comunicar modificações substanciais pelos canais oficiais de comunicação.
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Footer note */}
          <div className="pt-6 border-t border-gray-100 dark:border-slate-800 text-xs text-gray-400 dark:text-slate-500 text-center">
            {language === 'en-US' ? 'Last updated: July 5, 2026.' : 'Última atualização deste documento: 5 de julho de 2026.'}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
