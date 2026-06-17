# Requisitos Funcionais e Nao Funcionais

---

## Requisitos Funcionais (RF)

1. **RF01 - Cadastro e Autenticacao de Usuarios:** O sistema deve permitir o cadastro de usuarios com perfis definidos (Administrador, Organizador, Suporte, Credenciador, Participante) e autenticacao segura por meio de senha criptografada.
2. **RF02 - Gerenciamento de Eventos:** O sistema deve permitir que organizadores e administradores criem, editem, consultem e cancelem eventos, registrando titulo, descricao, localidade, data/hora de inicio e termino, e capacidade maxima de pessoas.
3. **RF03 - Gerenciamento de Categorias de Ingressos:** O sistema deve permitir a definicao de categorias de ingressos (VIP, Pista, Meia-entrada) com limites de capacidade e precos especificos para cada lote.
4. **RF04 - Processamento de Compra de Ingressos:** O sistema deve processar a compra de ingressos para eventos ativos, vinculando o ingresso ao participante e registrando a transacao financeira e data de compra.
5. **RF05 - Geracao de Ingresso em PDF e/ou QR Code:** O sistema deve gerar automaticamente um arquivo PDF para o ingresso comprado, contendo os dados do participante e/ou um QR Code baseado em payload com assinatura digital de seguranca.
6. **RF06 - Notificacao por E-mail:** O sistema deve enviar um e-mail de confirmacao ao participante apos a confirmacao da compra, anexando o ingresso em formato PDF.
7. **RF07 - Cancelamento e Reembolso de Ingresso:** O sistema deve permitir o cancelamento do ingresso com o consequente estorno financeiro do valor pago, seja por acao do participante dentro do limite de prazo, ou manualmente por um administrador.
8. **RF08 - Consulta e Busca de Participantes:** O sistema deve disponibilizar um mecanismo de busca na base de participantes por nome, e-mail ou codigo do ingresso, listando os registros e o status atual dos ingressos.
9. **RF09 - Registro de Check-In:** O sistema deve registrar o check-in do participante na portaria, alterando o status do ingresso para utilizado (USED), salvando a data/hora da entrada e registrando o operador que realizou a validacao.
10. **RF10 - Validacao de QR Code:** O sistema deve decodificar e validar a assinatura digital contida no QR Code lido, garantindo que o ingresso pertence ao evento correto, nao esta cancelado e nao foi utilizado previamente.
11. **RF11 - Registro de Check-Out:** O sistema deve permitir o check-out do participante (saida do evento), quando o status do ingresso for utilizado (USED) (já feito check-in) e registrar o check-out alterando status para (USED_OUT).
12. **RF12 - Exportacao de Dados:** O sistema deve permitir a exportacao da listagem de participantes e o status de comparecimento em arquivos no formato CSV ou Excel.
13. **RF13 - Gerenciamento de Permissoes de Operadores:** O administrador deve ser capaz de criar, suspender ou excluir contas de credenciadores, organizadores e equipe de suporte.
14. **RF14 - Logs de Auditoria:** O sistema deve registrar de forma imutavel todas as operacoes de check-in, check-out e cancelamento de ingressos, mapeando o codigo do ingresso, operador responsavel, data/hora e resultado (sucesso ou falha com motivo).
15. **RF15 - Retificacao de Cadastro:** O suporte ou administrador deve ser capaz de alterar o nome e o e-mail atrelados a um ingresso ja emitido para correcoes cadastrais.
16. **RF16 - Gerenciamento de Agenda e Atividades:** O sistema deve permitir que organizadores e administradores gerenciem a grade de programação do evento, criando, editando e excluindo atividades (como palestras, workshops, painéis), informando título, descrição, palestrante, data/hora de início/término, sala/local específico e capacidade máxima (opcional).
17. **RF17 - Inscricao em Atividades Limitadas:** O sistema deve permitir que um participante com ingresso ativo se inscreva em uma ou mais atividades do evento que possuam vagas limitadas, garantindo que a ocupação respeite a capacidade máxima da sala.
18. **RF18 - Controle de Acesso e Check-In em Atividades:** O sistema deve permitir que credenciadores e equipe de suporte realizem check-in e check-out de participantes em atividades específicas com controle de capacidade, registrando a presença e gerando logs de auditoria correspondentes.

---

## Requisitos Nao Funcionais (RNF)

1. **RNF01 - Seguranca do QR Code (Integridade):** A assinatura digital incorporada ao payload do QR Code deve ser gerada por algoritmo de criptografia seguro (como HMAC-SHA256 ou chaves assimetricas), impedindo a adulteracao ou criacao de ingressos falsos de forma externa.
2. **RNF02 - Tempo de Resposta da Portaria:** A validacao de check-in em ambiente online nao deve ultrapassar o tempo limite de 500 milissegundos por requisicao sob condicoes normais de rede.
3. **RNF03 - Alta Disponibilidade:** O servico de check-in da API deve manter disponibilidade minima de 99.9% de uptime, garantindo a operabilidade durante a realizacao dos eventos.
4. **RNF04 - Tolerancia a Falhas e Operacao Offline:** O aplicativo ou interface de credenciamento deve possuir um mecanismo de armazenamento em cache local para permitir a validacao offline dos ingressos em locais sem internet, sincronizando os dados gravados assim que a conexao for reestabelecida.
5. **RNF05 - Seguranca da Informacao e Privacidade:** O armazenamento de senhas dos usuarios deve utilizar hashes criptograficos fortes (ex: BCrypt), e a transmissao de dados deve ser encriptada ponta a ponta via HTTPS.
6. **RNF06 - Compatibilidade e Responsividade:** A interface do sistema de leitura e busca deve ser responsiva, operando em dispositivos moveis (celulares e tablets Android e iOS) com suporte de camera integrada para a digitalizacao do QR Code.
7. **RNF07 - Integridade Concorrente (Prevecao de Duplicidade):** O banco de dados deve utilizar controle de concorrencia e transacoes ACID para impedir que o mesmo ingresso seja validado mais de uma vez simultaneamente em portarias distintas.
8. **RNF08 - Escalabilidade:** O banco de dados e a arquitetura do sistema devem ser dimensionados para suportar picos de requisicoes simultaneas nas janelas de inicio dos eventos (alta concentracao de acessos).

--- 

## Priorização

### RFs essenciais

1. RF01
2. RF02
3. RF04
4. RF05
5. RF06
6. RF07
7. RF08
8. RF09
9. RF10
10. RF11
11. RF16
12. RF17

### RFs desejáveis

1. RF03
2. RF12
3. RF13
4. RF14
5. RF15
6. RF18