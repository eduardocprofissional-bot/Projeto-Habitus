#!/bin/bash

# Habitus - Quick Setup Script
# Este script configura o ambiente do projeto Habitus

echo "╔════════════════════════════════════════════════════╗"
echo "║     Habitus - Inteligência Financeira na Prática   ║"
echo "║                  Setup Rápido                      ║"
echo "╚════════════════════════════════════════════════════╝"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}Verificando arquivos...${NC}"
echo ""

# Check required files
files=(
  "index.html"
  "login.html"
  "styles.css"
  "script.js"
  "auth.js"
  "supabase-config.js"
  "data-manager.js"
  ".env"
  ".env.example"
  ".gitignore"
)

missing_files=()

for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    echo -e "${GREEN}✓${NC} $file"
  else
    echo -e "${YELLOW}✗${NC} $file (ausente)"
    missing_files+=("$file")
  fi
done

echo ""

if [ ${#missing_files[@]} -gt 0 ]; then
  echo -e "${YELLOW}⚠ Arquivos ausentes:${NC}"
  for file in "${missing_files[@]}"; do
    echo "  - $file"
  done
  echo ""
fi

echo -e "${BLUE}Instruções de Uso:${NC}"
echo ""
echo "1. Para desenvolvimento local (autenticação demo):"
echo "   - Abra login.html no navegador"
echo "   - Usuário: admin"
echo "   - Senha: 123"
echo ""
echo "2. Para produção com Supabase:"
echo "   a) Crie um projeto em https://app.supabase.com"
echo "   b) Copie suas chaves de API"
echo "   c) Edite o arquivo .env com suas chaves"
echo "   d) Siga as instruções em AUTENTICACAO.md"
echo ""
echo "3. Estrutura de Arquivos:"
echo "   - index.html        → Dashboard (protegido)"
echo "   - login.html        → Página de login"
echo "   - styles.css        → Estilos"
echo "   - script.js         → Lógica do dashboard"
echo "   - auth.js           → Autenticação"
echo "   - data-manager.js   → Gerenciador de dados"
echo "   - supabase-config.js → Configuração"
echo ""
echo -e "${GREEN}Setup concluído!${NC}"
echo ""
echo "Documentação: Veja o arquivo AUTENTICACAO.md"
