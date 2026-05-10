# Habitus - Inteligência Financeira na Prática

## Configuração de Autenticação

### 🔐 Autenticação Local (Desenvolvimento)

Por padrão, o projeto usa autenticação local com as seguintes credenciais:

- **Usuário**: `admin`
- **Senha**: `123`

Essas credenciais estão definidas em `auth.js` e são usadas apenas para desenvolvimento.

### 🚀 Integração com Supabase (Produção)

Para integrar com Supabase, siga estes passos:

#### 1. Criar Projeto no Supabase

1. Acesse [https://app.supabase.com](https://app.supabase.com)
2. Crie uma nova organização e projeto
3. Aguarde a inicialização

#### 2. Obter Credenciais

1. No painel do Supabase, vá para **Settings** → **API**
2. Copie:
   - `Project URL`
   - `anon public key`

#### 3. Configurar Variáveis de Ambiente

1. Abra o arquivo `.env` na raiz do projeto
2. Preencha as variáveis:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-publica-aqui
VITE_APP_ENVIRONMENT=production
```

#### 4. Configurar Autenticação no Supabase

1. No painel Supabase, vá para **Authentication** → **Providers**
2. Habilite **Email/Password**
3. Configure as opções conforme necessário

#### 5. Criar Tabelas no Banco de Dados

Execute as seguintes queries no SQL Editor do Supabase:

```sql
-- Tabela de dados mensais
CREATE TABLE monthly_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL,
  income DECIMAL(12, 2),
  data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, year, month)
);

-- Políticas de Segurança (RLS)
ALTER TABLE monthly_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own data"
  ON monthly_data FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own data"
  ON monthly_data FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own data"
  ON monthly_data FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own data"
  ON monthly_data FOR DELETE
  USING (auth.uid() = user_id);
```

#### 6. Carregar Biblioteca do Supabase

Adicione ao `index.html` antes de `supabase-config.js`:

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```

#### 7. Atualizar Configuração

Modifique `supabase-config.js` para carregar variáveis de ambiente:

```javascript
const SUPABASE_CONFIG = {
  url: process.env.VITE_SUPABASE_URL,
  anonKey: process.env.VITE_SUPABASE_ANON_KEY,
  appName: 'Habitus',
  environment: process.env.VITE_APP_ENVIRONMENT
};
```

### 📁 Estrutura de Arquivos

```
/Projeto Habitus
├── index.html              # Dashboard (requer autenticação)
├── login.html              # Página de login
├── styles.css              # Estilos globais
├── script.js               # Lógica do dashboard
├── auth.js                 # Sistema de autenticação
├── supabase-config.js      # Configuração do Supabase
├── .env                    # Variáveis de ambiente (não commitr)
├── .env.example            # Template de variáveis
└── .gitignore              # Arquivos ignorados
```

### 🔄 Fluxo de Autenticação

1. **Login**: Usuário acessa `login.html`
2. **Validação**: Credenciais são verificadas (local ou Supabase)
3. **Token**: Se válido, token é salvo em `localStorage`
4. **Dashboard**: Usuário é redirecionado para `index.html`
5. **Proteção**: Cada página verifica se há token válido
6. **Logout**: Token é removido do localStorage

### 🛡️ Segurança

- ✅ Tokens salvos em localStorage
- ✅ Verificação de autenticação em cada página
- ✅ Row Level Security (RLS) no Supabase
- ✅ Senhas não são armazenadas no localStorage
- ⚠️ Use HTTPS em produção
- ⚠️ Não exponha chaves em código público

### 🔧 Funções Disponíveis

#### `authManager.login(username, password)`
Realiza login do usuário. Retorna `{ success, user, error }`.

#### `authManager.logout()`
Faz logout do usuário.

#### `authManager.isLoggedIn()`
Verifica se usuário está autenticado.

#### `authManager.getUserInfo()`
Retorna informações do usuário autenticado.

#### `authManager.getCurrentUser()`
Retorna objeto completo do usuário.

### 📞 Suporte

Para dúvidas sobre Supabase:
- Documentação: [https://supabase.com/docs](https://supabase.com/docs)
- Discord: [https://discord.supabase.com](https://discord.supabase.com)

---

**Desenvolvido com ❤️ para Habitus**
