# ✉️ Guia de Configuração de E-mail (SMTP) — Debian Day JP 2026

Para que o envio automático de e-mails (como **Recuperação de Senha** e **Confirmação de Inscrição**) funcione no sistema em produção ou desenvolvimento, basta configurar as variáveis de ambiente abaixo no arquivo `.env` na raiz do backend **Java API** (`sistema-checkin-debianday-api/.env`) e/ou no ambiente da hospedagem.

---

## 🔑 Variáveis de Ambiente Necessárias no `.env`

Adicione ou atualize as seguintes linhas no seu arquivo `.env`:

```env
# URL do Frontend que receberá os links nos e-mails
FRONTEND_URL=http://localhost:3000

# Configurações do Servidor SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=seu-email@gmail.com
SMTP_PASS=xxxx-xxxx-xxxx-xxxx
SMTP_FROM_NAME="Debian Day JP"
```

---

## 📝 Detalhamento dos Campos

| Variável | Exemplo de Valor | Descrição |
| :--- | :--- | :--- |
| `FRONTEND_URL` | `https://debiandayjp.org` | URL base utilizada para gerar o link único de redefinição de senha (`/reset-password?token=...`). |
| `SMTP_HOST` | `smtp.gmail.com` | Endereço do servidor SMTP do provedor de e-mail. |
| `SMTP_PORT` | `465` ou `587` | Porta do servidor SMTP (`465` para SSL ou `587` para TLS). |
| `SMTP_USER` | `contato@debiandayjp.org` | Endereço de e-mail remetente cadastrado no provedor. |
| `SMTP_PASS` | `abcd efgh ijkl mnop` | **Senha de Aplicativo** (App Password) gerada nas configurações de segurança da conta. |
| `SMTP_FROM_NAME` | `Debian Day JP` | Nome que aparecerá no campo "De:" da caixa de entrada do destinatário. |

---

## 🛡️ Instruções para Obter a Senha de Aplicativo (Gmail / Google Workspace)

Se for utilizar o **Gmail** ou **Google Workspace**:

1. Acesse as configurações da Conta Google em [myaccount.google.com](https://myaccount.google.com/).
2. Ative a **Verificação em duas etapas** (se ainda não estiver ativa).
3. Pesquise por **"Senhas de app"** (App Passwords) na barra de busca superior.
4. Crie uma nova senha de app com o nome `Debian Day API`.
5. Copie a senha de 16 caracteres gerada sem espaços e cole no campo `SMTP_PASS` do arquivo `.env`.

---

## 🧪 Como Testar o Envio

1. Após inserir os dados no `.env`, reinicie a API Java.
2. Acesse a tela de login na porta 3000 (`http://localhost:3000/login`) e clique em **"Esqueceu a senha?"**.
3. Digite um e-mail válido cadastrado no sistema e confirme.
4. O e-mail de recuperação será entregue instantaneamente na caixa de entrada com o link válido por 15 minutos!
