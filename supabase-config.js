// ════════════════════════════════════════════════════════
//  SUPABASE CONFIGURATION
// ════════════════════════════════════════════════════════

// Variables from .env
const SUPABASE_CONFIG = {
  url: 'https://your-project.supabase.co',
  anonKey: 'your-anon-key-here',
  appName: 'Habitus',
  environment: 'development'
};

// Initialize Supabase Client (when .env is properly configured)
let supabase = null;

function initializeSupabase() {
  // Check if Supabase library is available
  if (typeof window.supabase === 'undefined') {
    console.warn('Supabase library not loaded. Using local authentication.');
    return false;
  }

  try {
    supabase = window.supabase.createClient(
      SUPABASE_CONFIG.url,
      SUPABASE_CONFIG.anonKey
    );
    console.log('✓ Supabase initialized successfully');
    return true;
  } catch (error) {
    console.error('✗ Error initializing Supabase:', error);
    return false;
  }
}

// Database Tables Schema (for reference)
const DB_SCHEMA = {
  users: {
    id: 'uuid primary key',
    email: 'text unique',
    username: 'text',
    password_hash: 'text (use auth.users)',
    created_at: 'timestamp',
    updated_at: 'timestamp'
  },
  monthly_data: {
    id: 'uuid primary key',
    user_id: 'uuid foreign key',
    year: 'integer',
    month: 'integer',
    income: 'decimal',
    data: 'jsonb',
    created_at: 'timestamp',
    updated_at: 'timestamp'
  }
};

// Utility to get environment variables
function getEnvVar(key, defaultValue = null) {
  // In a real app, this would come from .env
  if (SUPABASE_CONFIG[key]) {
    return SUPABASE_CONFIG[key];
  }
  return defaultValue;
}

// Check if Supabase is configured
function isSupabaseConfigured() {
  return SUPABASE_CONFIG.url !== 'https://your-project.supabase.co' &&
         SUPABASE_CONFIG.anonKey !== 'your-anon-key-here';
}

// Export for use in other files
window.supabaseConfig = {
  SUPABASE_CONFIG,
  initializeSupabase,
  getEnvVar,
  isSupabaseConfigured,
  supabase: () => supabase
};
