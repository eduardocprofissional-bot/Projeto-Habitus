// ════════════════════════════════════════════════════════
//  DATA MANAGER — localStorage + Supabase (dual write)
//
//  Todos os saves escrevem em ambos: localStorage (cache local)
//  e Supabase (fonte de verdade na nuvem).
//  Loads preferem Supabase quando conectado.
// ════════════════════════════════════════════════════════

class DataManager {
  constructor() {
    this.useSupabase = false;
    this.checkSupabaseAvailability();
  }

  checkSupabaseAvailability() {
    if (window.supabaseConfig && window.supabaseConfig.isSupabaseConfigured()) {
      this.useSupabase = window.supabaseConfig.initializeSupabase();
    }
  }

  _client() { return window.supabaseConfig.supabase(); }
  _user()   { return authManager.getCurrentUser(); }

  // ── Dashboard mensal ───────────────────────────────────
  // Formato: { inc: number, cats: { [catKey]: [{ds,v,sub,pg,dt,pc,pn,obs,status,id}] } }

  async saveMonthData(year, month, rawData) {
    // Sempre salva localmente
    try { localStorage.setItem(`habitus_data_${year}_${month}`, JSON.stringify(rawData)); } catch(e) {}

    if (!this.useSupabase) return { success: true };
    const sb = this._client(), user = this._user();
    if (!sb || !user) return { success: false };
    try {
      const { error } = await sb.from('monthly_data').upsert({
        user_id: user.id, year, month,
        income: rawData.inc || 0,
        data: rawData,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,year,month' });
      return error ? { success: false, error: error.message } : { success: true };
    } catch(e) { return { success: false, error: e.message }; }
  }

  async loadMonthData(year, month) {
    try {
      if (this.useSupabase) return await this._loadMonthSupabase(year, month);
      return this._loadMonthLocal(year, month);
    } catch(e) { return { success: false, data: null }; }
  }

  async _loadMonthSupabase(year, month) {
    const sb = this._client(), user = this._user();
    if (!sb || !user) return this._loadMonthLocal(year, month);
    const { data, error } = await sb.from('monthly_data').select('*')
      .eq('user_id', user.id).eq('year', year).eq('month', month).single();
    if (error && error.code !== 'PGRST116') return this._loadMonthLocal(year, month);
    // Retorna o campo 'data' aninhado (formato {inc, cats}) — fallback para local
    if (data?.data?.inc !== undefined) return { success: true, data: data.data };
    return this._loadMonthLocal(year, month);
  }

  _loadMonthLocal(year, month) {
    const raw = localStorage.getItem(`habitus_data_${year}_${month}`);
    return { success: true, data: raw ? JSON.parse(raw) : null };
  }

  // ── Previsão de Custos Anual ───────────────────────────

  async saveCustos(year, rawData) {
    try { localStorage.setItem(`habitus_custos_cat_${year}`, JSON.stringify(rawData)); } catch(e) {}

    if (!this.useSupabase) return { success: true };
    const sb = this._client(), user = this._user();
    if (!sb || !user) return { success: false };
    try {
      const { error } = await sb.from('custos_anuais').upsert({
        user_id: user.id, year, data: rawData,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,year' });
      return error ? { success: false, error: error.message } : { success: true };
    } catch(e) { return { success: false, error: e.message }; }
  }

  async loadCustos(year) {
    if (this.useSupabase) {
      const sb = this._client(), user = this._user();
      if (sb && user) {
        try {
          const { data, error } = await sb.from('custos_anuais').select('*')
            .eq('user_id', user.id).eq('year', year).single();
          if (!error && data?.data) return { success: true, data: data.data };
        } catch(e) {}
      }
    }
    const raw = localStorage.getItem(`habitus_custos_cat_${year}`);
    return { success: true, data: raw ? JSON.parse(raw) : null };
  }

  // ── Patrimônio ─────────────────────────────────────────

  async savePatrimonio(year, month, data) {
    try { localStorage.setItem(`habitus_patrimonio_${year}_${month}`, JSON.stringify(data)); } catch(e) {}

    if (!this.useSupabase) return { success: true };
    const sb = this._client(), user = this._user();
    if (!sb || !user) return { success: false };
    try {
      const { error } = await sb.from('patrimonio').upsert(
        { user_id: user.id, year, month, data, updated_at: new Date().toISOString() },
        { onConflict: 'user_id,year,month' }
      );
      return error ? { success: false, error: error.message } : { success: true };
    } catch(e) { return { success: false, error: e.message }; }
  }

  async loadPatrimonio(year, month) {
    if (this.useSupabase) {
      const sb = this._client(), user = this._user();
      if (sb && user) {
        try {
          const { data, error } = await sb.from('patrimonio').select('*')
            .eq('user_id', user.id).eq('year', year).eq('month', month).single();
          if (!error && data?.data) return { success: true, data: data.data };
        } catch(e) {}
      }
    }
    const raw = localStorage.getItem(`habitus_patrimonio_${year}_${month}`);
    return { success: true, data: raw ? JSON.parse(raw) : null };
  }

  // ── Administração de Entradas Anual ───────────────────────

  async saveEntradas(year, rawData) {
    try { localStorage.setItem(`habitus_entradas_${year}`, JSON.stringify(rawData)); } catch(e) {}

    if (!this.useSupabase) return { success: true };
    const sb = this._client(), user = this._user();
    if (!sb || !user) return { success: false };
    try {
      const { error } = await sb.from('entradas_planejadas').upsert({
        user_id: user.id, year, data: rawData,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,year' });
      return error ? { success: false, error: error.message } : { success: true };
    } catch(e) { return { success: false, error: e.message }; }
  }

  async loadEntradas(year) {
    if (this.useSupabase) {
      const sb = this._client(), user = this._user();
      if (sb && user) {
        try {
          const { data, error } = await sb.from('entradas_planejadas').select('*')
            .eq('user_id', user.id).eq('year', year).single();
          if (!error && data?.data) return { success: true, data: data.data };
        } catch(e) {}
      }
    }
    const raw = localStorage.getItem(`habitus_entradas_${year}`);
    return { success: true, data: raw ? JSON.parse(raw) : null };
  }

  async loadAllPatrimonio() {
    if (this.useSupabase) {
      const sb = this._client(), user = this._user();
      if (sb && user) {
        try {
          const { data, error } = await sb.from('patrimonio').select('*')
            .eq('user_id', user.id).order('year').order('month');
          if (!error && data) return { success: true, data: data };
        } catch(e) {}
      }
    }
    const results = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k?.startsWith('habitus_patrimonio_')) continue;
      const parts = k.replace('habitus_patrimonio_', '').split('_');
      results.push({ year: +parts[0], month: +parts[1], data: JSON.parse(localStorage.getItem(k)) });
    }
    results.sort((a, b) => a.year !== b.year ? a.year - b.year : a.month - b.month);
    return { success: true, data: results };
  }
}

const dataManager = new DataManager();
window.DataManager = DataManager;
window.dataManager = dataManager;
