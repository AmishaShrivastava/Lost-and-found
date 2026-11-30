/**
 * CampusFind – Supabase Client & Resilient Cloud/Local Bridge
 * 
 * Supports both:
 * 1. Live Cloud Supabase (PostgreSQL, Auth, Realtime, Storage)
 * 2. Browser storage for local-first use
 */

class CampusSupabaseClient {
  constructor() {
    this.client = null;
    this.isCloudActive = false;
    this.storageKey = 'campusfind_database_v2';
    this.init();
  }

  init() {
    const url = window.CAMPUS_CONFIG.SUPABASE_URL;
    const key = window.CAMPUS_CONFIG.SUPABASE_ANON_KEY;

    if (url && key && window.supabase && typeof window.supabase.createClient === 'function') {
      try {
        this.client = window.supabase.createClient(url, key);
        this.isCloudActive = true;
        console.log("CampusFind: Successfully initialized Supabase Cloud client.");
      } catch (err) {
        console.warn("CampusFind: Cloud connection failed; using browser storage.", err);
        this.isCloudActive = false;
      }
    } else {
      this.isCloudActive = false;
      console.log("CampusFind: Running with browser storage.");
    }

    this.ensureLocalStoreSeed();
  }

  isCloud() {
    return this.isCloudActive && this.client !== null;
  }

  updateCredentials(url, key) {
    if (url && key) {
      window.localStorage.setItem('campusfind_supabase_url', url.trim());
      window.localStorage.setItem('campusfind_supabase_anon_key', key.trim());
      window.CAMPUS_CONFIG.SUPABASE_URL = url.trim();
      window.CAMPUS_CONFIG.SUPABASE_ANON_KEY = key.trim();
      this.init();
      return true;
    } else {
      window.localStorage.removeItem('campusfind_supabase_url');
      window.localStorage.removeItem('campusfind_supabase_anon_key');
      window.CAMPUS_CONFIG.SUPABASE_URL = "";
      window.CAMPUS_CONFIG.SUPABASE_ANON_KEY = "";
      this.client = null;
      this.isCloudActive = false;
      return false;
    }
  }

  /**
   * Ensures sample items, claims, and users exist locally
   */
  ensureLocalStoreSeed() {
    const existing = window.localStorage.getItem(this.storageKey);
    if (!existing) {
      const initialDatabase = {
        users: [
          {
            id: 'u-admin-1',
            email: 'admin@example.com',
            full_name: 'Campus Staff',
            roll_number: 'EMP-9021',
            role: 'admin',
            department: 'Campus staff'
          },
          {
            id: 'u-student-1',
            email: 'rahul.kumar@example.com',
            full_name: 'Rahul Kumar',
            roll_number: '12104921',
            role: 'student',
            department: 'Computer Science & Engineering'
          },
          {
            id: 'u-student-2',
            email: 'ananya.verma@example.com',
            full_name: 'Ananya Verma',
            roll_number: '12215890',
            role: 'student',
            department: 'Electronics & Communication'
          }
        ],
        items: [
          {
            id: 'item-lost-01',
            user_id: 'u-student-1',
            reporter_name: 'Rahul Kumar',
            reporter_email: 'rahul.kumar@example.com',
            reporter_phone: '+91 9812345678',
            item_type: 'lost',
            title: 'HP Pavilion Laptop 15-inch Silver',
            category: 'Electronics & Gadgets',
            brand: 'HP',
            primary_color: 'Silver / Grey',
            campus_location: 'Block 34 (Computer Labs & IT)',
            specific_spot: '3rd Floor Lab 304, Corner Desk near projector',
            date_incident: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0],
            time_incident: '14:30',
            description: 'Silver HP Pavilion laptop with Intel Core i7 sticker and GitHub Octocat sticker on lid. Left near charger point.',
            unique_identifiers: 'Serial ending in 4921X, GitHub Octocat sticker, small scratch near hinge',
            image_url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
            status: 'open',
            created_at: new Date(Date.now() - 2 * 86400000).toISOString()
          },
          {
            id: 'item-found-01',
            user_id: 'u-admin-1',
            reporter_name: 'Gurpreet Singh (Staff)',
            reporter_email: 'gurpreet.singh@example.com',
            reporter_phone: '+91 9834567890',
            item_type: 'found',
            title: 'HP Silver Laptop Found near Block 33/34',
            category: 'Electronics & Gadgets',
            brand: 'HP',
            primary_color: 'Silver / Grey',
            campus_location: 'Block 34 (Computer Labs & IT)',
            specific_spot: 'On the student study bench between Block 33 and 34',
            date_incident: new Date(Date.now() - 1 * 86400000).toISOString().split('T')[0],
            time_incident: '17:15',
            description: 'Silver HP notebook with multiple programming stickers including Octocat. Kept safely at central security desk.',
            unique_identifiers: 'Black charging cable attached, Octocat sticker present',
            image_url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&auto=format&fit=crop&q=80',
            status: 'open',
            created_at: new Date(Date.now() - 1 * 86400000).toISOString()
          },
          {
            id: 'item-lost-02',
            user_id: 'u-student-2',
            reporter_name: 'Ananya Verma',
            reporter_email: 'ananya.verma@example.com',
            reporter_phone: '+91 9823456789',
            item_type: 'lost',
            title: 'Blue Campus Student ID Card and Lanyard',
            category: 'ID Cards & Documents',
            brand: 'Campus Store',
            primary_color: 'Blue',
            campus_location: 'Central University Library',
            specific_spot: 'Reference section, 2nd floor reading table 12',
            date_incident: new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0],
            time_incident: '11:00',
            description: 'Blue Campus neck lanyard with student ID card of Ananya Verma, CSE department, 3rd year.',
            unique_identifiers: 'Roll number 12215890 printed clearly, blue lanyard with university crest',
            image_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
            status: 'open',
            created_at: new Date(Date.now() - 3 * 86400000).toISOString()
          },
          {
            id: 'item-found-02',
            user_id: 'u-admin-1',
            reporter_name: 'Security Officer Harbhajan',
            reporter_email: 'admin@example.com',
            reporter_phone: '+91 9876543210',
            item_type: 'found',
            title: 'Found Student ID Card with Blue Lanyard',
            category: 'ID Cards & Documents',
            brand: 'Campus Official',
            primary_color: 'Blue',
            campus_location: 'Central University Library',
            specific_spot: 'Circulation desk handover by cleaning staff',
            date_incident: new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0],
            time_incident: '13:00',
            description: 'University student smart card found in reading hall with blue lanyard strap.',
            unique_identifiers: 'Student card bearing registration starting with 1221',
            image_url: 'https://images.unsplash.com/photo-1589330694653-dad6ef019918?w=600&auto=format&fit=crop&q=80',
            status: 'open',
            created_at: new Date(Date.now() - 3 * 86400000).toISOString()
          },
          {
            id: 'item-lost-03',
            user_id: 'u-student-1',
            reporter_name: 'Rahul Kumar',
            reporter_email: 'rahul.kumar@example.com',
            reporter_phone: '+91 9812345678',
            item_type: 'lost',
            title: 'Noise ColorFit Pro 4 Smartwatch Black',
            category: 'Clothing & Wearables',
            brand: 'Noise',
            primary_color: 'Black',
            campus_location: 'UniMall (Shopping & Food Court)',
            specific_spot: 'Near Food Court 2nd floor seating area',
            date_incident: new Date(Date.now() - 4 * 86400000).toISOString().split('T')[0],
            time_incident: '19:45',
            description: 'Black smartwatch with magnetic silicone strap and small scratch on top left bezel.',
            unique_identifiers: 'Screen protector slightly peeled at top edge',
            image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
            status: 'open',
            created_at: new Date(Date.now() - 4 * 86400000).toISOString()
          },
          {
            id: 'item-found-03',
            user_id: 'u-student-2',
            reporter_name: 'Ananya Verma',
            reporter_email: 'ananya.verma@example.com',
            reporter_phone: '+91 9823456789',
            item_type: 'found',
            title: 'Casio Scientific Calculator FX-991CW',
            category: 'Books & Stationery',
            brand: 'Casio',
            primary_color: 'Black',
            campus_location: 'Block 38 (Applied Sciences)',
            specific_spot: 'Room 208 under the front row bench',
            date_incident: new Date(Date.now() - 1 * 86400000).toISOString().split('T')[0],
            time_incident: '16:00',
            description: 'Casio ClassWiz FX-991CW calculator in good working condition with hard cover.',
            unique_identifiers: 'Name initial "P.S." scratched faintly on back battery cover',
            image_url: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=600&auto=format&fit=crop&q=80',
            status: 'open',
            created_at: new Date(Date.now() - 1 * 86400000).toISOString()
          }
        ],
        claims: [
          {
            id: 'claim-01',
            item_id: 'item-found-01',
            claimant_name: 'Rahul Kumar',
            claimant_email: 'rahul.kumar@example.com',
            claimant_phone: '+91 9812345678',
            claimant_roll_number: '12104921',
            proof_description: 'I lost my silver HP laptop in Lab 304. It has a custom GitHub sticker and Linux wallpaper.',
            secret_identifiers: 'MAC Address ends in 4A:9C, sticker on spacebar has slight wear',
            status: 'pending',
            admin_remarks: 'Under review by campus staff',
            created_at: new Date(Date.now() - 12 * 3600000).toISOString()
          }
        ],
        notifications: [
        ]
      };
      window.localStorage.setItem(this.storageKey, JSON.stringify(initialDatabase));
    }
  }

  getLocalDB() {
    this.ensureLocalStoreSeed();
    try {
      return JSON.parse(window.localStorage.getItem(this.storageKey));
    } catch (e) {
      this.ensureLocalStoreSeed();
      return JSON.parse(window.localStorage.getItem(this.storageKey));
    }
  }

  saveLocalDB(data) {
    window.localStorage.setItem(this.storageKey, JSON.stringify(data));
  }

  // ==========================================
  // ITEMS API (Cloud + Local Fallback)
  // ==========================================
  async fetchItems() {
    if (this.isCloud()) {
      try {
        const { data, error } = await this.client
          .from('items')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && data) return data;
        console.warn("Supabase fetchItems returned error, falling back to local:", error);
      } catch (err) {
        console.warn("Supabase cloud error:", err);
      }
    }
    const db = this.getLocalDB();
    return db.items || [];
  }

  async insertItem(itemData) {
    const newItem = {
      id: itemData.id || `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      created_at: new Date().toISOString(),
      status: 'open',
      ...itemData
    };

    if (this.isCloud()) {
      try {
        const { data, error } = await this.client
          .from('items')
          .insert([newItem])
          .select();
        if (!error && data && data.length > 0) return data[0];
        console.warn("Supabase insert error, persisting locally:", error);
      } catch (err) {
        console.warn("Supabase insert error:", err);
      }
    }

    const db = this.getLocalDB();
    db.items.unshift(newItem);
    this.saveLocalDB(db);
    return newItem;
  }

  async updateItemStatus(itemId, newStatus) {
    if (this.isCloud()) {
      try {
        const { data, error } = await this.client
          .from('items')
          .update({ status: newStatus, updated_at: new Date().toISOString() })
          .eq('id', itemId)
          .select();
        if (!error && data) return data[0];
      } catch (err) {
        console.warn("Supabase updateItemStatus error:", err);
      }
    }

    const db = this.getLocalDB();
    const item = db.items.find(i => i.id === itemId);
    if (item) {
      item.status = newStatus;
      item.updated_at = new Date().toISOString();
      this.saveLocalDB(db);
      return item;
    }
    return null;
  }

  // ==========================================
  // CLAIMS API
  // ==========================================
  async fetchClaims() {
    if (this.isCloud()) {
      try {
        const { data, error } = await this.client
          .from('claims')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && data) return data;
      } catch (err) {
        console.warn("Supabase fetchClaims error:", err);
      }
    }
    const db = this.getLocalDB();
    return db.claims || [];
  }

  async insertClaim(claimData) {
    const newClaim = {
      id: claimData.id || `claim-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      created_at: new Date().toISOString(),
      status: 'pending',
      ...claimData
    };

    if (this.isCloud()) {
      try {
        const { data, error } = await this.client
          .from('claims')
          .insert([newClaim])
          .select();
        if (!error && data && data.length > 0) return data[0];
      } catch (err) {
        console.warn("Supabase insertClaim error:", err);
      }
    }

    const db = this.getLocalDB();
    db.claims.unshift(newClaim);
    // Mark item as claim_pending
    const item = db.items.find(i => i.id === newClaim.item_id);
    if (item && item.status === 'open') {
      item.status = 'claim_pending';
    }
    this.saveLocalDB(db);
    return newClaim;
  }

  async updateClaimStatus(claimId, status, adminRemarks = '') {
    if (this.isCloud()) {
      try {
        const { data, error } = await this.client
          .from('claims')
          .update({ status, admin_remarks: adminRemarks, resolved_at: new Date().toISOString() })
          .eq('id', claimId)
          .select();
        if (!error && data) return data[0];
      } catch (err) {
        console.warn("Supabase updateClaimStatus error:", err);
      }
    }

    const db = this.getLocalDB();
    const claim = db.claims.find(c => c.id === claimId);
    if (claim) {
      claim.status = status;
      claim.admin_remarks = adminRemarks;
      claim.resolved_at = new Date().toISOString();

      // If approved, update associated item status to 'resolved'
      if (status === 'approved') {
        const item = db.items.find(i => i.id === claim.item_id);
        if (item) item.status = 'resolved';
      } else if (status === 'rejected') {
        const item = db.items.find(i => i.id === claim.item_id);
        if (item) item.status = 'open';
      }

      this.saveLocalDB(db);
      return claim;
    }
    return null;
  }

  // ==========================================
  // NOTIFICATIONS API
  // ==========================================
  async fetchNotifications(userEmail) {
    if (this.isCloud() && userEmail) {
      try {
        const { data, error } = await this.client
          .from('notifications')
          .select('*')
          .eq('user_email', userEmail)
          .order('created_at', { ascending: false });
        if (!error && data) return data;
      } catch (err) {
        console.warn("Supabase fetchNotifications error:", err);
      }
    }
    const db = this.getLocalDB();
    if (!userEmail) return db.notifications || [];
    return (db.notifications || []).filter(n => n.user_email === userEmail);
  }

  async insertNotification(notifData) {
    const newNotif = {
      id: notifData.id || `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      created_at: new Date().toISOString(),
      is_read: false,
      ...notifData
    };

    if (this.isCloud()) {
      try {
        await this.client.from('notifications').insert([newNotif]);
      } catch (err) {
        console.warn("Supabase insertNotification error:", err);
      }
    }

    const db = this.getLocalDB();
    db.notifications.unshift(newNotif);
    this.saveLocalDB(db);
    return newNotif;
  }

  async markNotificationRead(notifId) {
    const db = this.getLocalDB();
    const notif = db.notifications.find(n => n.id === notifId);
    if (notif) {
      notif.is_read = true;
      this.saveLocalDB(db);
    }
  }

  // ==========================================
  // IMAGE STORAGE HELPER (Cloud Storage or Base64)
  // ==========================================
  async uploadImageFile(file) {
    if (!file) return null;

    // If Cloud Supabase is active and storage bucket configured:
    if (this.isCloud() && this.client.storage) {
      try {
        const ext = file.name.split('.').pop();
        const filename = `${Date.now()}-${Math.random().toString(36).substring(2)}.${ext}`;
        const { data, error } = await this.client.storage
          .from('item-images')
          .upload(filename, file);

        if (!error && data) {
          const { data: publicUrlData } = this.client.storage
            .from('item-images')
            .getPublicUrl(filename);
          if (publicUrlData && publicUrlData.publicUrl) {
            return publicUrlData.publicUrl;
          }
        }
      } catch (e) {
        console.warn("Storage upload failed, falling back to data URL:", e);
      }
    }

    // High quality client-side Data URL conversion
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  // ==========================================
  // RESTORE SAMPLE DATA
  // ==========================================
  resetToDefaultSeed() {
    window.localStorage.removeItem(this.storageKey);
    this.ensureLocalStoreSeed();
    return true;
  }
}

// Global instance
window.campusSupabase = new CampusSupabaseClient();
