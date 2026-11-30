/**
 * CampusFind – Central Reactive State Store
 */

class CampusStore {
  constructor() {
    this.currentUser = null;
    this.items = [];
    this.claims = [];
    this.notifications = [];
    this.listeners = [];

    // Filter & Search states
    this.activeFilter = {
      type: 'all',          // 'all', 'lost', 'found'
      category: 'all',
      location: 'all',
      status: 'all',
      searchQuery: '',
      sortBy: 'newest'      // 'newest', 'oldest', 'date_incident'
    };

    // Load initial user session from localStorage or default to student
    this.loadUserSession();
  }

  loadUserSession() {
    const savedUser = window.localStorage.getItem('campusfind_current_user');
    if (savedUser) {
      try {
        this.currentUser = JSON.parse(savedUser);
      } catch (e) {
        this.currentUser = this.getDefaultStudentUser();
      }
    } else {
      this.currentUser = this.getDefaultStudentUser();
    }
  }

  getDefaultStudentUser() {
    return {
      id: 'u-student-1',
      full_name: 'Rahul Kumar',
      email: 'rahul.kumar@example.com',
      roll_number: '12104921',
      role: 'student',
      department: 'Computer Science & Engineering'
    };
  }

  setCurrentUser(user) {
    this.currentUser = user;
    if (user) {
      window.localStorage.setItem('campusfind_current_user', JSON.stringify(user));
    } else {
      window.localStorage.removeItem('campusfind_current_user');
    }
    this.notify();
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    for (const listener of this.listeners) {
      listener(this);
    }
  }

  async loadAllData() {
    try {
      this.items = await window.campusSupabase.fetchItems();
      this.claims = await window.campusSupabase.fetchClaims();
      if (this.currentUser) {
        this.notifications = await window.campusSupabase.fetchNotifications(this.currentUser.email);
      } else {
        this.notifications = [];
      }
      this.notify();
    } catch (err) {
      console.error("Failed to load store data:", err);
    }
  }

  // Add a new report
  async addItem(itemData) {
    const reporter = this.currentUser || {
      full_name: 'Campus Member',
      email: 'member@example.com',
      roll_number: 'N/A'
    };

    const payload = {
      ...itemData,
      reporter_name: itemData.reporter_name || reporter.full_name,
      reporter_email: itemData.reporter_email || reporter.email,
      reporter_phone: itemData.reporter_phone || '+91 9812345678',
      user_id: reporter.id
    };

    const saved = await window.campusSupabase.insertItem(payload);
    await this.loadAllData();
    return saved;
  }


  async submitClaim(claimData) {
    const claimant = this.currentUser || {
      full_name: 'Student Claimant',
      email: 'member@example.com',
      roll_number: 'N/A'
    };

    const payload = {
      ...claimData,
      claimant_name: claimData.claimant_name || claimant.full_name,
      claimant_email: claimData.claimant_email || claimant.email,
      claimant_roll_number: claimData.claimant_roll_number || claimant.roll_number
    };

    const saved = await window.campusSupabase.insertClaim(payload);

    // Send notification to item reporter and claimant
    await window.campusSupabase.insertNotification({
      user_email: payload.claimant_email,
      title: 'Ownership Claim Submitted',
      message: `Your verification claim for item #${payload.item_id.slice(-6)} has been registered and is under review.`,
      type: 'claim',
      related_item_id: payload.item_id
    });

    await this.loadAllData();
    return saved;
  }

  async resolveClaim(claimId, status, remarks) {
    const updated = await window.campusSupabase.updateClaimStatus(claimId, status, remarks);
    if (updated) {
      // Notify claimant
      await window.campusSupabase.insertNotification({
        user_email: updated.claimant_email,
        title: `Claim ${status.toUpperCase()}`,
        message: `Your ownership claim has been ${status}. Remarks: ${remarks || 'Verified by staff.'}`,
        type: 'status_update',
        related_item_id: updated.item_id
      });
    }
    await this.loadAllData();
    return updated;
  }

  // Advanced Filtering & Search
  getFilteredItems() {
    return this.items.filter(item => {
      // Type filter
      if (this.activeFilter.type !== 'all' && item.item_type !== this.activeFilter.type) {
        return false;
      }
      // Category filter
      if (this.activeFilter.category !== 'all' && item.category !== this.activeFilter.category) {
        return false;
      }
      // Location filter
      if (this.activeFilter.location !== 'all' && item.campus_location !== this.activeFilter.location) {
        return false;
      }
      // Status filter
      if (this.activeFilter.status !== 'all' && item.status !== this.activeFilter.status) {
        return false;
      }
      // Search query
      if (this.activeFilter.searchQuery) {
        const query = this.activeFilter.searchQuery.toLowerCase().trim();
        const searchable = `${item.title} ${item.description} ${item.brand || ''} ${item.campus_location || ''} ${item.unique_identifiers || ''} ${item.primary_color || ''}`.toLowerCase();
        if (!searchable.includes(query)) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      if (this.activeFilter.sortBy === 'newest') {
        return new Date(b.created_at || b.date_incident) - new Date(a.created_at || a.date_incident);
      } else if (this.activeFilter.sortBy === 'oldest') {
        return new Date(a.created_at || a.date_incident) - new Date(b.created_at || b.date_incident);
      } else if (this.activeFilter.sortBy === 'date_incident') {
        return new Date(b.date_incident) - new Date(a.date_incident);
      }
      return 0;
    });
  }

  // Analytics & Statistics for Admin and Student Dashboards
  getAnalytics() {
    const totalItems = this.items.length;
    const lostCount = this.items.filter(i => i.item_type === 'lost').length;
    const foundCount = this.items.filter(i => i.item_type === 'found').length;
    const resolvedCount = this.items.filter(i => i.status === 'resolved').length;
    const pendingClaims = this.claims.filter(c => c.status === 'pending').length;

    const recoveryRate = totalItems > 0 ? +((resolvedCount / Math.max(1, lostCount)) * 100).toFixed(1) : 0;

    // Distribution by Category
    const categoryCounts = {};
    for (const cat of window.CAMPUS_CONFIG.CATEGORIES) {
      categoryCounts[cat] = 0;
    }
    this.items.forEach(i => {
      if (categoryCounts[i.category] !== undefined) {
        categoryCounts[i.category]++;
      }
    });

    // Top locations
    const locationCounts = {};
    this.items.forEach(i => {
      const loc = i.campus_location || 'Unknown';
      locationCounts[loc] = (locationCounts[loc] || 0) + 1;
    });

    const topLocations = Object.entries(locationCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalItems,
      lostCount,
      foundCount,
      resolvedCount,
      pendingClaims,
      recoveryRate,
      categoryCounts,
      topLocations
    };
  }
}

// Global instance
window.campusStore = new CampusStore();
