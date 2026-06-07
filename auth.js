// ════════════════════════════════════════════════════════
//  AUTHENTICATION MODULE
// ════════════════════════════════════════════════════════

// Default credentials (local fallback)
const DEFAULT_CREDENTIALS = {
  username: 'Eduardomilhonario',
  password: 'edumilhão2026'
};

// Local users database (fallback sem Supabase)
const LOCAL_USERS = {
  'Eduardomilhonario': {
    id: '1',
    username: 'Eduardomilhonario',
    password: 'edumilhão2026',
    email: 'eduardomilhonario@habitus.local',
    created_at: new Date().toISOString()
  }
};

class AuthManager {
  constructor() {
    this.currentUser = null;
    this.isAuthenticated = false;
    this.storageKey = 'habitus_auth_token';
    this.userStorageKey = 'habitus_user_data';
    this.loadFromStorage();
  }

  // Load user from localStorage
  loadFromStorage() {
    try {
      const token = localStorage.getItem(this.storageKey);
      const userData = localStorage.getItem(this.userStorageKey);
      
      if (token && userData) {
        this.currentUser = JSON.parse(userData);
        this.isAuthenticated = true;
        console.log('✓ User session restored:', this.currentUser.username);
      }
    } catch (error) {
      console.warn('Could not restore session:', error);
      this.logout();
    }
  }

  // Save user to localStorage
  saveToStorage(token, userData) {
    try {
      localStorage.setItem(this.storageKey, token);
      localStorage.setItem(this.userStorageKey, JSON.stringify(userData));
    } catch (error) {
      console.error('Could not save session:', error);
    }
  }

  // Local authentication (development mode)
  async authenticateLocal(username, password) {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (LOCAL_USERS[username] && LOCAL_USERS[username].password === password) {
          const user = {
            id: LOCAL_USERS[username].id,
            username: LOCAL_USERS[username].username,
            email: LOCAL_USERS[username].email,
            provider: 'local'
          };
          
          const token = this.generateToken(user);
          this.currentUser = user;
          this.isAuthenticated = true;
          this.saveToStorage(token, user);
          
          console.log('✓ Local authentication successful:', username);
          resolve({ success: true, user, error: null });
        } else {
          resolve({ 
            success: false, 
            user: null, 
            error: 'Usuário ou senha incorretos' 
          });
        }
      }, 500); // Simulate network delay
    });
  }

  // Supabase authentication (when configured)
  async authenticateSupabase(email, password) {
    try {
      const supabase = window.supabaseConfig.supabase();
      
      if (!supabase) {
        throw new Error('Supabase not initialized');
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        console.error('Supabase auth error:', error);
        return { success: false, user: null, error: error.message };
      }

      const user = {
        id: data.user.id,
        email: data.user.email,
        username: data.user.user_metadata?.username || data.user.email,
        provider: 'supabase'
      };

      this.currentUser = user;
      this.isAuthenticated = true;
      this.saveToStorage(data.session.access_token, user);

      console.log('✓ Supabase authentication successful:', user.email);
      return { success: true, user, error: null };
    } catch (error) {
      console.error('Supabase authentication error:', error);
      return { success: false, user: null, error: error.message };
    }
  }

  // Main login function - tries Supabase first, falls back to local
  async login(username, password) {
    try {
      // If Supabase is configured, use it
      if (window.supabaseConfig && window.supabaseConfig.isSupabaseConfigured()) {
        return await this.authenticateSupabase(username, password);
      }

      // Otherwise, use local authentication
      return await this.authenticateLocal(username, password);
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, user: null, error: error.message };
    }
  }

  // Logout
  logout() {
    try {
      localStorage.removeItem(this.storageKey);
      localStorage.removeItem(this.userStorageKey);
      
      this.currentUser = null;
      this.isAuthenticated = false;
      
      console.log('✓ User logged out');
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  // Generate simple JWT token (for local auth)
  generateToken(user) {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
      ...user,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
    }));
    const signature = btoa('local-token-signature');
    
    return `${header}.${payload}.${signature}`;
  }

  // Verify token expiration
  isTokenValid() {
    if (!this.currentUser) return false;
    
    try {
      const token = localStorage.getItem(this.storageKey);
      if (!token) return false;
      
      // For local tokens, check if user exists
      // In production, verify JWT signature and expiration
      return this.isAuthenticated;
    } catch (error) {
      return false;
    }
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser;
  }

  // Check if user is authenticated
  isLoggedIn() {
    return this.isAuthenticated && this.isTokenValid();
  }

  // Get user info
  getUserInfo() {
    if (!this.isLoggedIn()) {
      return null;
    }
    
    return {
      id: this.currentUser.id,
      username: this.currentUser.username,
      email: this.currentUser.email,
      provider: this.currentUser.provider || 'local'
    };
  }
}

// Initialize auth manager globally
const authManager = new AuthManager();

// Export for use
window.AuthManager = AuthManager;
window.authManager = authManager;
