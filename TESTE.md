// ════════════════════════════════════════════════════════
//  AMBIENTE DE TESTE - MODO DESENVOLVIMENTO
// ════════════════════════════════════════════════════════

/**
 * GUIA DE TESTE DO SISTEMA DE AUTENTICAÇÃO
 * 
 * Este arquivo contém exemplos de como testar o sistema
 * de autenticação e integração com Supabase.
 */

// ─── TESTE 1: AUTENTICAÇÃO LOCAL ───
/*
1. Abra o arquivo login.html no navegador
2. Deixe os campos com os valores padrão:
   - Usuário: admin
   - Senha: 123
3. Clique em "Entrar"
4. Você será redirecionado para o dashboard (index.html)
5. Seu nome de usuário aparecerá no header
*/

// ─── TESTE 2: VERIFICAR SE NÃO ESTÁ AUTENTICADO ───
/*
1. Abra o DevTools (F12)
2. Execute no console:
   authManager.logout();
3. Atualize a página (F5)
4. Você será redirecionado para login.html
*/

// ─── TESTE 3: VERIFICAR DADOS NO LOCALSTORAGE ───
/*
1. Faça login com admin/123
2. Abra o DevTools (F12)
3. Vá para Application → Storage → Local Storage
4. Procure por:
   - habitus_auth_token
   - habitus_user_data
5. Estes dados são apagados ao fazer logout
*/

// ─── TESTE 4: SIMULAR ERRO DE LOGIN ───
/*
1. Abra login.html
2. Teste com credenciais incorretas:
   - Usuário: admin, Senha: errada
   - Usuário: outro, Senha: 123
3. Você verá mensagem de erro
*/

// ─── TESTE 5: ADICIONAR NOVO USUÁRIO LOCAL ───
/*
Edite o arquivo auth.js, na seção LOCAL_USERS:

const LOCAL_USERS = {
  'admin': {
    id: '1',
    username: 'admin',
    password: '123',
    email: 'admin@habitus.local',
    created_at: new Date().toISOString()
  },
  'seu_usuario': {
    id: '2',
    username: 'seu_usuario',
    password: 'sua_senha',
    email: 'seu_usuario@habitus.local',
    created_at: new Date().toISOString()
  }
};

Agora você pode fazer login com o novo usuário.
*/

// ─── TESTE 6: VERIFICAR STATUS NO CONSOLE ───
/*
Abra o console (F12) e execute:

// Verificar se está autenticado
console.log(authManager.isLoggedIn());

// Obter usuário atual
console.log(authManager.getCurrentUser());

// Obter informações do usuário
console.log(authManager.getUserInfo());

// Verificar token
console.log(localStorage.getItem('habitus_auth_token'));

// Verificar dados do usuário
console.log(JSON.parse(localStorage.getItem('habitus_user_data')));

// Verificar fonte de dados
console.log(dataManager.getDataSource());

// Fazer logout
authManager.logout();
*/

// ─── TESTE 7: PREPARAR PARA SUPABASE ───
/*
1. Crie um projeto em https://app.supabase.com
2. Vá para Settings → API
3. Copie Project URL e anon public key
4. Edite o arquivo .env:
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-aqui
5. Edite supabase-config.js e atualize SUPABASE_CONFIG
6. Adicione no index.html antes de supabase-config.js:
   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
7. O sistema automaticamente usará Supabase em vez de local
*/

// ─── ESTRUTURA DE SEGURANÇA ───
/*
┌─────────────────────────────────────┐
│        FLUXO DE AUTENTICAÇÃO        │
├─────────────────────────────────────┤
│                                     │
│  1. Usuário acessa login.html       │
│         ↓                           │
│  2. Insere credenciais              │
│         ↓                           │
│  3. authManager.login()             │
│         ↓                           │
│  4. Valida (local ou Supabase)      │
│         ↓                           │
│  5. Gera token JWT                  │
│         ↓                           │
│  6. Salva em localStorage           │
│         ↓                           │
│  7. Redireciona para index.html     │
│         ↓                           │
│  8. checkAuthentication() verifica   │
│         ↓                           │
│  9. displayUserInfo() mostra nome    │
│         ↓                           │
│  10. Dashboard carrega              │
│                                     │
└─────────────────────────────────────┘
*/

// ─── MENSAGENS DE LOG ───
/*
Observe o console para estas mensagens:

✓ User session restored: admin
✓ Local authentication successful: admin
✓ Supabase initialized successfully
✗ Error initializing Supabase: ...
✓ Data saved to localStorage
✓ Data saved to Supabase
✓ Data loaded from Supabase
✓ User logged out
*/

// ─── DEPURAÇÃO ───
/*
Para ativar modo debug completo, adicione no console:

// Ver todas as ações
window.DEBUG = true;

// Ver dados do usuário atual
authManager.getUserInfo();

// Ver configuração do Supabase
window.supabaseConfig.SUPABASE_CONFIG;

// Verificar se Supabase está configurado
window.supabaseConfig.isSupabaseConfigured();

// Exportar todos os dados
dataManager.exportAllData().then(result => console.log(result));
*/
