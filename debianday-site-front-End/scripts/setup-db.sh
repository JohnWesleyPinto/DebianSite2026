#!/bin/bash

# Script para configurar o banco de dados e rodar a migração
# Execute: bash scripts/setup-db.sh
# Requer: sudo com senha do usuário john

set -e

echo "=== Configurando banco de dados para Debian Day JP ==="
echo ""

DB_USER="debiandayjp"
DB_NAME="debiandayjp_db"
DB_PASS="debiandayjp2025"
DB_URL="postgresql://${DB_USER}:${DB_PASS}@localhost:5432/${DB_NAME}"

echo "[1/4] Criando usuário e banco de dados PostgreSQL..."
sudo -u postgres psql <<SQL
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '${DB_USER}') THEN
    CREATE USER ${DB_USER} WITH PASSWORD '${DB_PASS}';
  END IF;
END
\$\$;

SELECT 'CREATE DATABASE ${DB_NAME}' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '${DB_NAME}')\gexec

GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER};
SQL

echo "[2/4] Criando arquivo .env..."
cat > /home/john/Desktop/debiandayjp-site./.env <<ENV
# Banco de dados
DATABASE_URL=${DB_URL}

# JWT Secret
JWT_SECRET=$(openssl rand -hex 32)

# Ambiente
NODE_ENV=development
PORT=3000

# OAuth (configure com seus valores reais)
VITE_APP_ID=
OAUTH_SERVER_URL=
VITE_OAUTH_PORTAL_URL=

# Owner info (configure com seu openId)
OWNER_NAME=Admin
OWNER_OPEN_ID=

# Built-in API (opcional — para envio de email)
BUILT_IN_FORGE_API_URL=
BUILT_IN_FORGE_API_KEY=
VITE_FRONTEND_FORGE_API_KEY=
VITE_FRONTEND_FORGE_API_URL=
ENV

echo "[3/4] Rodando migrações Drizzle..."
cd /home/john/Desktop/debiandayjp-site.
DATABASE_URL="${DB_URL}" ./node_modules/.bin/drizzle-kit generate
DATABASE_URL="${DB_URL}" ./node_modules/.bin/drizzle-kit migrate

echo ""
echo "=== ✅ Banco de dados configurado com sucesso! ==="
echo ""
echo "Credenciais:"
echo "  Usuário:  ${DB_USER}"
echo "  Banco:    ${DB_NAME}"
echo "  Senha:    ${DB_PASS}"
echo "  URL:      ${DB_URL}"
echo ""
echo "Próximo passo: npm run dev"
