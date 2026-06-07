// ════════════════════════════════════════════════════════
//  SUPABASE CONFIGURATION
// ════════════════════════════════════════════════════════

const SUPABASE_CONFIG = {
  url: 'https://xohaswtvoituavuxhfvi.supabase.co',
  anonKey: 'sb_publishable_4me_sjKihX1Yv4jRZK8A3A_h6_5XZbG',
  appName: 'Dashboard Financeiro',
  environment: 'production'
};

// Variável interna renomeada para evitar conflito com o global window.supabase do CDN
let _supabaseClient = null;

function initializeSupabase() {
  if (typeof supabase === 'undefined') {
    console.warn('Supabase CDN não carregado.');
    return false;
  }
  try {
    _supabaseClient = supabase.createClient(
      SUPABASE_CONFIG.url,
      SUPABASE_CONFIG.anonKey
    );
    console.log('✓ Supabase inicializado');
    return true;
  } catch (error) {
    console.error('✗ Erro ao inicializar Supabase:', error);
    return false;
  }
}

function isSupabaseConfigured() {
  return SUPABASE_CONFIG.url !== 'https://your-project.supabase.co' &&
         SUPABASE_CONFIG.anonKey !== 'your-anon-key-here';
}

function getEnvVar(key, defaultValue = null) {
  return SUPABASE_CONFIG[key] || defaultValue;
}

// Lazy init: inicializa o cliente na primeira chamada
window.supabaseConfig = {
  SUPABASE_CONFIG,
  initializeSupabase,
  getEnvVar,
  isSupabaseConfigured,
  supabase: () => {
    if (!_supabaseClient && isSupabaseConfigured()) initializeSupabase();
    return _supabaseClient;
  }
};
