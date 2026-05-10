// ════════════════════════════════════════════════════════
//  SUPABASE DATA INTEGRATION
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

  // Save monthly data
  async saveMonthData(year, month, incomeValue, categoryData) {
    try {
      if (this.useSupabase) {
        return await this.saveToSupabase(year, month, incomeValue, categoryData);
      } else {
        return await this.saveToLocal(year, month, incomeValue, categoryData);
      }
    } catch (error) {
      console.error('Error saving data:', error);
      return { success: false, error: error.message };
    }
  }

  // Load monthly data
  async loadMonthData(year, month) {
    try {
      if (this.useSupabase) {
        return await this.loadFromSupabase(year, month);
      } else {
        return await this.loadFromLocal(year, month);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      return { success: false, error: error.message };
    }
  }

  // ─── Supabase Methods ───

  async saveToSupabase(year, month, incomeValue, categoryData) {
    const supabase = window.supabaseConfig.supabase();
    if (!supabase) {
      return { success: false, error: 'Supabase not initialized' };
    }

    const user = authManager.getCurrentUser();
    if (!user) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const { data, error } = await supabase
        .from('monthly_data')
        .upsert({
          user_id: user.id,
          year: year,
          month: month,
          income: incomeValue,
          data: categoryData,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id,year,month'
        })
        .select();

      if (error) {
        console.error('Supabase save error:', error);
        return { success: false, error: error.message };
      }

      console.log('✓ Data saved to Supabase');
      return { success: true, data };
    } catch (error) {
      console.error('Supabase save exception:', error);
      return { success: false, error: error.message };
    }
  }

  async loadFromSupabase(year, month) {
    const supabase = window.supabaseConfig.supabase();
    if (!supabase) {
      return { success: false, error: 'Supabase not initialized', data: null };
    }

    const user = authManager.getCurrentUser();
    if (!user) {
      return { success: false, error: 'User not authenticated', data: null };
    }

    try {
      const { data, error } = await supabase
        .from('monthly_data')
        .select('*')
        .eq('user_id', user.id)
        .eq('year', year)
        .eq('month', month)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Supabase load error:', error);
        return { success: false, error: error.message, data: null };
      }

      console.log('✓ Data loaded from Supabase');
      return { success: true, data: data || null };
    } catch (error) {
      console.error('Supabase load exception:', error);
      return { success: false, error: error.message, data: null };
    }
  }

  async loadAllMonthsData(year) {
    const supabase = window.supabaseConfig.supabase();
    if (!supabase) {
      return { success: false, error: 'Supabase not initialized', data: [] };
    }

    const user = authManager.getCurrentUser();
    if (!user) {
      return { success: false, error: 'User not authenticated', data: [] };
    }

    try {
      const { data, error } = await supabase
        .from('monthly_data')
        .select('*')
        .eq('user_id', user.id)
        .eq('year', year)
        .order('month', { ascending: true });

      if (error) {
        console.error('Supabase load error:', error);
        return { success: false, error: error.message, data: [] };
      }

      console.log('✓ All months data loaded from Supabase');
      return { success: true, data: data || [] };
    } catch (error) {
      console.error('Supabase load exception:', error);
      return { success: false, error: error.message, data: [] };
    }
  }

  // ─── Local Methods ───

  async saveToLocal(year, month, incomeValue, categoryData) {
    try {
      const key = `habitus_data_${year}_${month}`;
      const data = {
        year,
        month,
        income: incomeValue,
        categories: categoryData,
        saved_at: new Date().toISOString()
      };
      localStorage.setItem(key, JSON.stringify(data));
      console.log('✓ Data saved to localStorage');
      return { success: true, data };
    } catch (error) {
      console.error('Local save error:', error);
      return { success: false, error: error.message };
    }
  }

  async loadFromLocal(year, month) {
    try {
      const key = `habitus_data_${year}_${month}`;
      const data = localStorage.getItem(key);
      if (!data) {
        return { success: true, data: null };
      }
      console.log('✓ Data loaded from localStorage');
      return { success: true, data: JSON.parse(data) };
    } catch (error) {
      console.error('Local load error:', error);
      return { success: false, error: error.message, data: null };
    }
  }

  // Export data
  async exportAllData() {
    try {
      if (this.useSupabase) {
        const user = authManager.getCurrentUser();
        const supabase = window.supabaseConfig.supabase();
        
        const { data, error } = await supabase
          .from('monthly_data')
          .select('*')
          .eq('user_id', user.id)
          .order('year', { ascending: true })
          .order('month', { ascending: true });

        if (error) throw error;
        return { success: true, data };
      } else {
        // Collect all local data
        const data = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('habitus_data_')) {
            data.push(JSON.parse(localStorage.getItem(key)));
          }
        }
        return { success: true, data };
      }
    } catch (error) {
      console.error('Export error:', error);
      return { success: false, error: error.message, data: [] };
    }
  }

  // Get data source info
  getDataSource() {
    if (this.useSupabase) {
      return { type: 'supabase', label: 'Supabase Cloud' };
    } else {
      return { type: 'local', label: 'Local Storage' };
    }
  }
}

// Initialize data manager globally
const dataManager = new DataManager();

// Export for use
window.DataManager = DataManager;
window.dataManager = dataManager;
