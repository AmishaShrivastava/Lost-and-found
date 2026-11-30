/**
 * CampusFind – Main Application Coordinator
 */

const CampusApp = {
  currentView: 'browse-view',
  activeClaimItemId: null,

  async init() {
    console.log("Initializing CampusFind Application...");

    // 1. Populate dropdowns from config
    this.populateSelectElements();

    // 2. Setup event listeners
    this.bindEvents();

    // 3. Subscribe store to UI updates
    window.campusStore.subscribe((store) => this.renderCurrentState(store));

    // 4. Initial data load
    await window.campusStore.loadAllData();

    // 5. Update the current profile display
    this.updateAuthDisplay();


    console.log("CampusFind initialized successfully.");
  },

  populateSelectElements() {
    const categories = window.CAMPUS_CONFIG.CATEGORIES;
    const locations = window.CAMPUS_CONFIG.CAMPUS_LOCATIONS;
    const colors = window.CAMPUS_CONFIG.COLORS;
    const brands = window.CAMPUS_CONFIG.POPULAR_BRANDS;

    // Filter dropdowns
    const filterCat = document.getElementById('filter-category');
    if (filterCat) {
      filterCat.innerHTML = `<option value="all">All Item Categories</option>` +
        categories.map(c => `<option value="${c}">${c}</option>`).join('');
    }

    const filterLoc = document.getElementById('filter-location');
    if (filterLoc) {
      filterLoc.innerHTML = `<option value="all">All Campus Locations</option>` +
        locations.map(l => `<option value="${l.name}">${l.name}</option>`).join('');
    }

    // Report Item Form dropdowns
    const reportCat = document.getElementById('report-category');
    if (reportCat) {
      reportCat.innerHTML = `<option value="" disabled selected>Select Category</option>` +
        categories.map(c => `<option value="${c}">${c}</option>`).join('');
    }

    const reportLoc = document.getElementById('report-location');
    if (reportLoc) {
      reportLoc.innerHTML = `<option value="" disabled selected>Select Campus Location</option>` +
        locations.map(l => `<option value="${l.name}">${l.name}</option>`).join('');
    }

    const reportColor = document.getElementById('report-color');
    if (reportColor) {
      reportColor.innerHTML = `<option value="" disabled selected>Select Primary Color</option>` +
        colors.map(col => `<option value="${col}">${col}</option>`).join('');
    }

    const reportBrand = document.getElementById('report-brand');
    if (reportBrand) {
      reportBrand.innerHTML = `<option value="">Unbranded / Custom</option>` +
        brands.map(b => `<option value="${b}">${b}</option>`).join('');
    }
},

  bindEvents() {
    // Nav view switching
    document.querySelectorAll('[data-view-target]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetView = link.getAttribute('data-view-target');
        this.switchView(targetView);
      });
    });

    // Type pills in filter bar
    document.querySelectorAll('.type-toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.type-toggle-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        window.campusStore.activeFilter.type = btn.getAttribute('data-type');
        this.renderCurrentState(window.campusStore);
      });
    });

    // Search bar input
    const searchInput = document.getElementById('main-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        window.campusStore.activeFilter.searchQuery = e.target.value;
        this.renderCurrentState(window.campusStore);
      });
    }

    // Filter selects
    const filterCat = document.getElementById('filter-category');
    if (filterCat) {
      filterCat.addEventListener('change', (e) => {
        window.campusStore.activeFilter.category = e.target.value;
        this.renderCurrentState(window.campusStore);
      });
    }

    const filterLoc = document.getElementById('filter-location');
    if (filterLoc) {
      filterLoc.addEventListener('change', (e) => {
        window.campusStore.activeFilter.location = e.target.value;
        this.renderCurrentState(window.campusStore);
      });
    }

    const filterStatus = document.getElementById('filter-status');
    if (filterStatus) {
      filterStatus.addEventListener('change', (e) => {
        window.campusStore.activeFilter.status = e.target.value;
        this.renderCurrentState(window.campusStore);
      });
    }

    const sortSelect = document.getElementById('filter-sort');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        window.campusStore.activeFilter.sortBy = e.target.value;
        this.renderCurrentState(window.campusStore);
      });
    }

    // Image file upload preview
    const imageInput = document.getElementById('report-image-file');
    const imagePreviewBox = document.getElementById('image-preview-container');
    const imagePreviewImg = document.getElementById('report-image-preview');

    if (imageInput && imagePreviewBox && imagePreviewImg) {
      imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (re) => {
            imagePreviewImg.src = re.target.result;
            imagePreviewBox.style.display = 'block';
          };
          reader.readAsDataURL(file);
        }
      });
    }

    // Report Item Form Submit
    const reportForm = document.getElementById('report-item-form');
    if (reportForm) {
      reportForm.addEventListener('submit', (e) => this.handleReportSubmit(e));
    }

    // Claim Form Submit
    const claimForm = document.getElementById('claim-submission-form');
    if (claimForm) {
      claimForm.addEventListener('submit', (e) => this.handleClaimSubmit(e));
    }
  },

  switchView(viewId) {
    this.currentView = viewId;

    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
      if (link.getAttribute('data-view-target') === viewId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Show active section
    document.querySelectorAll('.view-section').forEach(sec => {
      sec.classList.remove('active');
    });

    const activeSec = document.getElementById(viewId);
    if (activeSec) {
      activeSec.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (viewId === 'admin-view') {
      this.checkAdminAccess();
    }
  },

  renderCurrentState(store) {
    // 1. Hero KPI stats
    const analytics = store.getAnalytics();
    const heroTotal = document.getElementById('hero-stat-total');
    const heroRecovered = document.getElementById('hero-stat-recovered');
    const heroRate = document.getElementById('hero-stat-rate');
    const heroPending = document.getElementById('hero-stat-pending');

    if (heroTotal) heroTotal.textContent = analytics.totalItems;
    if (heroRecovered) heroRecovered.textContent = analytics.resolvedCount;
    if (heroRate) heroRate.textContent = `${analytics.recoveryRate}%`;
    if (heroPending) heroPending.textContent = analytics.pendingClaims;

    // 2. Render Items Grid
    const filteredItems = store.getFilteredItems();
    const resultsSummary = document.getElementById('results-summary');
    if (resultsSummary) resultsSummary.textContent = `Showing ${filteredItems.length} ${filteredItems.length === 1 ? 'report' : 'reports'}`;
    CampusUI.renderItemsGrid(filteredItems);

    // 3. Render Admin Portal
    CampusUI.renderAdminPortal(analytics, store.claims, store.items);

    // 4. Render Student Hub
    CampusUI.renderStudentActivity(store.currentUser, store.items, store.claims, store.notifications);

    // 5. Update notification bell counter
    const notifCountEl = document.getElementById('nav-notif-count');
    if (notifCountEl) {
      const unreadCount = store.notifications.filter(n => !n.is_read).length;
      notifCountEl.textContent = unreadCount;
      notifCountEl.style.display = unreadCount > 0 ? 'inline-block' : 'none';
    }

  },

  // Reset Filters
  resetFilters() {
    window.campusStore.activeFilter = {
      type: 'all',
      category: 'all',
      location: 'all',
      status: 'all',
      searchQuery: '',
      sortBy: 'newest'
    };

    const s = document.getElementById('main-search-input');
    if (s) s.value = '';
    const c = document.getElementById('filter-category');
    if (c) c.value = 'all';
    const l = document.getElementById('filter-location');
    if (l) l.value = 'all';
    const st = document.getElementById('filter-status');
    if (st) st.value = 'all';
    const sort = document.getElementById('filter-sort');
    if (sort) sort.value = 'newest';

    document.querySelectorAll('.type-toggle-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-type') === 'all');
    });

    this.renderCurrentState(window.campusStore);
    CampusUI.showToast('Filters reset to default view.', 'info');
  },

  // Open Report Item Modal with preselected type
  openReportModal(defaultType = 'lost') {
    const typeSelect = document.getElementById('report-type');
    if (typeSelect) typeSelect.value = defaultType;

    const modalTitle = document.getElementById('report-modal-title');
    if (modalTitle) {
      modalTitle.textContent = defaultType === 'lost' ? 'Report a Lost Belonging' : 'Register a Found Belonging';
    }

    // Set today as default date
    const dateInput = document.getElementById('report-date');
    if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];

    CampusUI.openModal('report-item-modal');
  },

  async handleReportSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('report-submit-btn');
    if (btn) btn.disabled = true;

    try {
      const itemType = document.getElementById('report-type').value;
      const title = document.getElementById('report-title').value.trim();
      const category = document.getElementById('report-category').value;
      const campusLocation = document.getElementById('report-location').value;
      const specificSpot = document.getElementById('report-spot').value.trim();
      const dateIncident = document.getElementById('report-date').value;
      const timeIncident = document.getElementById('report-time').value;
      const brand = document.getElementById('report-brand').value.trim();
      const color = document.getElementById('report-color').value;
      const description = document.getElementById('report-desc').value.trim();
      const uniqueMarks = document.getElementById('report-marks').value.trim();
      const fileInput = document.getElementById('report-image-file');

      let imageUrl = null;
      if (fileInput && fileInput.files && fileInput.files[0]) {
        imageUrl = await window.campusSupabase.uploadImageFile(fileInput.files[0]);
      }

      await window.campusStore.addItem({
        item_type: itemType,
        title,
        category,
        campus_location: campusLocation,
        specific_spot: specificSpot,
        date_incident: dateIncident,
        time_incident: timeIncident,
        brand,
        primary_color: color,
        description,
        unique_identifiers: uniqueMarks,
        image_url: imageUrl
      });

      CampusUI.closeModal('report-item-modal');
      document.getElementById('report-item-form').reset();
      const imgPreview = document.getElementById('image-preview-container');
      if (imgPreview) imgPreview.style.display = 'none';

      CampusUI.showToast(`Your ${itemType.toUpperCase()} report is now live.`, 'success');
      this.switchView('browse-view');
    } catch (err) {
      console.error("Error submitting report:", err);
      CampusUI.showToast('Failed to submit item report. Please check required fields.', 'danger');
    } finally {
      if (btn) btn.disabled = false;
    }
  },

  // View Item Details Modal
  viewItemDetails(itemId) {
    const item = window.campusStore.items.find(i => i.id === itemId);
    if (!item) return;

    const modalBody = document.getElementById('item-detail-modal-body');
    if (modalBody) {
      modalBody.innerHTML = CampusUI.renderItemModalContent(item);
    }
    CampusUI.openModal('item-detail-modal');
  },

  // Initiate Claim
  initiateClaim(itemId) {
    CampusUI.closeModal('item-detail-modal');
    this.activeClaimItemId = itemId;
    const item = window.campusStore.items.find(i => i.id === itemId);

    const titleEl = document.getElementById('claim-target-title');
    if (titleEl && item) {
      titleEl.textContent = `Claiming: ${item.title} (${item.campus_location})`;
    }

    const currentUser = window.campusStore.currentUser;
    if (currentUser) {
      const nameInput = document.getElementById('claim-name');
      const emailInput = document.getElementById('claim-email');
      const rollInput = document.getElementById('claim-roll');
      if (nameInput) nameInput.value = currentUser.full_name;
      if (emailInput) emailInput.value = currentUser.email;
      if (rollInput) rollInput.value = currentUser.roll_number || '12104921';
    }

    CampusUI.openModal('claim-modal');
  },

  async handleClaimSubmit(e) {
    e.preventDefault();
    if (!this.activeClaimItemId) return;

    const proof = document.getElementById('claim-proof').value.trim();
    const secrets = document.getElementById('claim-secrets').value.trim();
    const phone = document.getElementById('claim-phone').value.trim();
    const name = document.getElementById('claim-name').value.trim();
    const email = document.getElementById('claim-email').value.trim();
    const roll = document.getElementById('claim-roll').value.trim();

    try {
      await window.campusStore.submitClaim({
        item_id: this.activeClaimItemId,
        claimant_name: name,
        claimant_email: email,
        claimant_phone: phone,
        claimant_roll_number: roll,
        proof_description: proof,
        secret_identifiers: secrets
      });

      CampusUI.closeModal('claim-modal');
      document.getElementById('claim-submission-form').reset();
      CampusUI.showToast('Ownership claim submitted! Sent to staff for verification.', 'success');
    } catch (err) {
      console.error("Failed to submit claim:", err);
      CampusUI.showToast('Could not register claim. Please try again.', 'danger');
    }
  },

  // Admin resolves claim (Approve or Reject)
  async resolveClaimAction(claimId, status) {
    const remarks = prompt(`Enter Staff notes for ${status.toUpperCase()} action:`, status === 'approved' ? 'Ownership verified via serial number & physical inspection.' : 'Insufficient proof provided.');
    if (remarks === null) return; // user cancelled

    try {
      await window.campusStore.resolveClaim(claimId, status, remarks);
      CampusUI.showToast(`Claim #${claimId.slice(-6)} has been ${status.toUpperCase()}!`, 'success');
    } catch (err) {
      CampusUI.showToast('Error updating claim status.', 'danger');
    }
  },
  // Switch between the sample member and staff profiles
  switchUserRole(roleProfile) {
    let newUser;
    if (roleProfile === 'admin') {
      newUser = {
        id: 'u-admin-1',
        full_name: 'Campus Staff',
        email: 'staff@example.com',
        roll_number: 'EMP-9021',
        role: 'admin',
        department: 'Campus staff'
      };
    // } else if (roleProfile === 'student-ananya') {
    //   newUser = {
    //     id: 'u-student-2',
    //     full_name: 'Ananya Verma',
    //     email: 'ananya.verma@example.com',
    //     roll_number: '12215890',
    //     role: 'student',
    //     department: 'Electronics & Communication'
    //   };
    } else {
      // Default Amisha Shrivastava

      newUser = {
        id: 'u-student-1',
        full_name: 'Amisha Shrivastava',
        email: 'amisha.shrivastava950@gmail.com',
        roll_number: '12407867',
        role: 'student',
        department: 'Computer Science & Engineering'
      };
    }

    window.campusStore.setCurrentUser(newUser);
    this.updateAuthDisplay();
    CampusUI.showToast(`Switched active session to: ${newUser.full_name} (${newUser.role.toUpperCase()})`, 'info');
  },

  updateAuthDisplay() {
    const user = window.campusStore.currentUser;
    const roleIndicator = document.getElementById('header-role-indicator');
    const roleText = document.getElementById('header-role-text');

    if (user && roleText) {
      const roleSwitcher = document.getElementById('header-role-switcher');
      if (roleSwitcher) roleSwitcher.value = user.role === 'admin' ? 'admin' : (user.id === 'u-student-2' ? 'student-ananya' : 'student-amisha');
      roleText.textContent = `${user.full_name.split(' ')[0]} (${user.role.toUpperCase()})`;
      if (roleIndicator) {
        roleIndicator.className = user.role === 'admin' ? 'role-indicator admin' : 'role-indicator';
      }
    }
  },

  checkAdminAccess() {
    const user = window.campusStore.currentUser;
    const notice = document.getElementById('admin-access-notice');
    if (user && user.role !== 'admin') {
      if (notice) notice.style.display = 'block';
    } else {
      if (notice) notice.style.display = 'none';
    }
  },

  resetDatabaseToSeed() {
    if (confirm("Restore the original sample reports?")) {
      window.campusSupabase.resetToDefaultSeed();
      window.campusStore.loadAllData();
      CampusUI.showToast("Sample reports restored.", "success");
    }
  }
};

// Global expose
window.CampusApp = CampusApp;

// Auto-run when DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  window.CampusApp.init();
});
