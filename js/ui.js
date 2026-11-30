/**
 * CampusFind – UI Rendering & Component Controller
 */

const CampusUI = {
  // Toast notifications
  showToast(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'danger') icon = '⚠️';
    if (type === 'warning') icon = '🔔';

    toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(12px)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  // Modal helpers
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
  },

  // Render Items Grid
  renderItemsGrid(items) {
    const container = document.getElementById('items-grid');
    if (!container) return;

    if (!items || items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🔍</div>
          <h3 class="empty-title">No items found</h3>
          <p class="empty-subtitle">Try adjusting your category, campus location, or search keywords to find what you are looking for.</p>
          <button class="btn btn-secondary btn-sm" onclick="CampusApp.resetFilters()">Reset All Filters</button>
        </div>
      `;
      return;
    }

    container.innerHTML = items.map(item => {
      const isLost = item.item_type === 'lost';
      const badgeClass = isLost ? 'badge-lost' : 'badge-found';
      const typeLabel = isLost ? 'LOST' : 'FOUND';

      let statusLabel = 'Available';
      if (item.status === 'claim_pending') statusLabel = 'Claim Under Review';
      if (item.status === 'resolved') statusLabel = 'Claim Resolved & Returned';

      const dateStr = item.date_incident ? new Date(item.date_incident).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric'
      }) : 'Recent';

      const placeholderImg = isLost 
        ? 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80';

      const displayImg = item.image_url || placeholderImg;

      return `
        <div class="item-card" data-id="${item.id}">
          <div class="card-media">
            <span class="card-type-badge ${badgeClass}">${typeLabel}</span>
            <span class="card-status-badge">${statusLabel}</span>
            <img src="${displayImg}" alt="${this.escapeHtml(item.title)}" loading="lazy" onerror="this.src='${placeholderImg}'">
          </div>
          <div class="card-body">
            <div class="card-meta">
              <span class="category-tag">${this.escapeHtml(item.category)}</span>
              <span>📅 ${dateStr}</span>
            </div>
            <h3 class="card-title">${this.escapeHtml(item.title)}</h3>
            <p class="card-description">${this.escapeHtml(item.description)}</p>
            <div class="card-specs">
              <div class="spec-item">📍 <strong>${this.escapeHtml(item.campus_location)}</strong></div>
              <div class="spec-item">🏷️ Brand: <strong>${this.escapeHtml(item.brand || 'N/A')}</strong></div>
              <div class="spec-item">🎨 Color: <strong>${this.escapeHtml(item.primary_color || 'N/A')}</strong></div>
              <div class="spec-item">⏰ Spot: <strong>${this.escapeHtml(item.specific_spot ? item.specific_spot.substring(0, 16) + '...' : 'Campus')}</strong></div>
            </div>
            <div class="card-footer">
              <div class="reporter-avatar">
                <span>👤 ${this.escapeHtml(item.reporter_name || 'Campus Student')}</span>
              </div>
              <div style="display:flex; gap:6px;">
                <button class="btn btn-secondary btn-sm" onclick="CampusApp.viewItemDetails('${item.id}')">View Details</button>
                ${item.item_type === 'found' && item.status !== 'resolved' ? `
                  <button class="btn btn-primary btn-sm" onclick="CampusApp.initiateClaim('${item.id}')">Claim Item</button>
                ` : ''}
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  // Render Detailed Item Modal
  renderItemModalContent(item) {
    const isLost = item.item_type === 'lost';
    const typeLabel = isLost ? 'LOST ITEM REPORT' : 'FOUND ITEM REPORT';
    const badgeColor = isLost ? 'var(--danger)' : 'var(--success)';

    const dateStr = item.date_incident ? new Date(item.date_incident).toLocaleDateString('en-IN', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    }) : 'Recorded Recently';

    return `
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        <div>
          <img src="${item.image_url || 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&auto=format&fit=crop&q=80'}" 
               alt="${this.escapeHtml(item.title)}" 
               style="width: 100%; height: 260px; object-fit: cover; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
          <div style="margin-top: 14px; background: var(--bg-main); padding: 12px; border-radius: var(--radius-md);">
            <div style="font-size: 0.78rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">Reporter & Contact</div>
            <div style="font-weight: 700; color: var(--dark-navy); margin-top: 2px;">${this.escapeHtml(item.reporter_name)}</div>
            <div style="font-size: 0.85rem; color: var(--navy-700);">📧 ${this.escapeHtml(item.reporter_email)}</div>
            <div style="font-size: 0.85rem; color: var(--navy-700);">📞 ${this.escapeHtml(item.reporter_phone || '+91 9812345678')}</div>
          </div>
        </div>

        <div>
          <span style="background: ${badgeColor}; color: white; padding: 3px 10px; border-radius: var(--radius-full); font-size: 0.72rem; font-weight: 800; letter-spacing: 0.5px;">
            ${typeLabel}
          </span>
          <h2 style="font-size: 1.4rem; font-weight: 800; margin: 10px 0 8px; color: var(--dark-navy);">
            ${this.escapeHtml(item.title)}
          </h2>
          <div style="color: var(--primary); font-weight: 700; font-size: 0.85rem; margin-bottom: 12px;">
            Category: ${this.escapeHtml(item.category)}
          </div>
          <p style="font-size: 0.9rem; color: var(--navy-700); line-height: 1.5; margin-bottom: 16px;">
            ${this.escapeHtml(item.description)}
          </p>

          <div style="background: var(--bg-main); padding: 14px; border-radius: var(--radius-md); font-size: 0.82rem; display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <div>📍 <strong>Location:</strong><br>${this.escapeHtml(item.campus_location)}</div>
            <div>🏢 <strong>Specific Spot:</strong><br>${this.escapeHtml(item.specific_spot || 'Campus grounds')}</div>
            <div>🏷️ <strong>Brand:</strong><br>${this.escapeHtml(item.brand || 'Unbranded / Custom')}</div>
            <div>🎨 <strong>Primary Color:</strong><br>${this.escapeHtml(item.primary_color || 'Standard')}</div>
            <div>📅 <strong>Date:</strong><br>${dateStr}</div>
            <div>⏰ <strong>Time:</strong><br>${item.time_incident || 'Daytime'}</div>
          </div>

          ${item.unique_identifiers ? `
            <div style="margin-top: 14px; padding: 10px 14px; background: #fffbeb; border: 1px solid #fde68a; border-radius: var(--radius-sm); font-size: 0.82rem; color: #92400e;">
              <strong>🔍 Distinctive Marks:</strong> ${this.escapeHtml(item.unique_identifiers)}
            </div>
          ` : ''}

          <div style="margin-top: 20px; display: flex; gap: 10px;">
            ${item.item_type === 'found' && item.status !== 'resolved' ? `
              <button class="btn btn-primary" onclick="CampusApp.initiateClaim('${item.id}')">Submit Ownership Claim</button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  },

  renderAdminPortal(analytics, claims, items) {
    // 1. Metrics
    const totalEl = document.getElementById('admin-stat-total');
    const lostEl = document.getElementById('admin-stat-lost');
    const foundEl = document.getElementById('admin-stat-found');
    const recoveryEl = document.getElementById('admin-stat-recovery');
    const claimsEl = document.getElementById('admin-stat-claims');

    if (totalEl) totalEl.textContent = analytics.totalItems;
    if (lostEl) lostEl.textContent = analytics.lostCount;
    if (foundEl) foundEl.textContent = analytics.foundCount;
    if (recoveryEl) recoveryEl.textContent = `${analytics.recoveryRate}%`;
    if (claimsEl) claimsEl.textContent = analytics.pendingClaims;

    // 2. Claims Moderation Table
    const tableBody = document.getElementById('admin-claims-tbody');
    if (tableBody) {
      if (claims.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:24px; color:var(--text-muted);">No claims registered yet.</td></tr>`;
      } else {
        tableBody.innerHTML = claims.map(c => {
          const relatedItem = items.find(i => i.id === c.item_id) || { title: 'Item #' + c.item_id.slice(-6) };
          let badgeColor = 'background: #fef3c7; color: #92400e;';
          if (c.status === 'approved') badgeColor = 'background: #d1fae5; color: #065f46;';
          if (c.status === 'rejected') badgeColor = 'background: #fee2e2; color: #991b1b;';

          return `
            <tr>
              <td><code>#${c.id.slice(-6)}</code></td>
              <td><strong>${this.escapeHtml(relatedItem.title)}</strong></td>
              <td>
                <div><strong>${this.escapeHtml(c.claimant_name)}</strong></div>
                <div style="font-size:0.75rem; color:var(--text-muted);">${this.escapeHtml(c.claimant_email)} | Roll: ${this.escapeHtml(c.claimant_roll_number || 'N/A')}</div>
              </td>
              <td style="max-width: 200px;">
                <div style="font-size:0.8rem; line-height:1.3;">${this.escapeHtml(c.proof_description)}</div>
                <div style="font-size:0.72rem; color:var(--primary); margin-top:3px;"><strong>Secret Proof:</strong> ${this.escapeHtml(c.secret_identifiers)}</div>
              </td>
              <td>
                <span style="${badgeColor} padding:3px 8px; border-radius:var(--radius-full); font-size:0.72rem; font-weight:700; text-transform:uppercase;">
                  ${c.status}
                </span>
              </td>
              <td style="font-size:0.75rem; color:var(--text-muted);">
                ${new Date(c.created_at).toLocaleDateString('en-IN')}
              </td>
              <td>
                ${c.status === 'pending' ? `
                  <div style="display:flex; gap:6px;">
                    <button class="btn btn-success btn-sm" onclick="CampusApp.resolveClaimAction('${c.id}', 'approved')">Approve</button>
                    <button class="btn btn-danger btn-sm" onclick="CampusApp.resolveClaimAction('${c.id}', 'rejected')">Reject</button>
                  </div>
                ` : `
                  <span style="font-size:0.78rem; color:var(--text-muted);">Resolved</span>
                `}
              </td>
            </tr>
          `;
        }).join('');
      }
    }

    // 3. Location and Category Charts / Distribution bars
    const locationChartContainer = document.getElementById('admin-location-distribution');
    if (locationChartContainer) {
      locationChartContainer.innerHTML = analytics.topLocations.map(loc => {
        const pct = analytics.totalItems > 0 ? Math.round((loc.count / analytics.totalItems) * 100) : 0;
        return `
          <div style="margin-bottom: 10px;">
            <div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-bottom:4px;">
              <span>📍 ${this.escapeHtml(loc.name)}</span>
              <strong>${loc.count} reports (${pct}%)</strong>
            </div>
            <div style="height:6px; background:#e2e8f0; border-radius:99px; overflow:hidden;">
              <div style="height:100%; width:${pct}%; background:var(--primary); border-radius:99px;"></div>
            </div>
          </div>
        `;
      }).join('');
    }
  },

  // Render Student Hub / Activity Tab
  renderStudentActivity(currentUser, items, claims, notifications) {
    if (!currentUser) return;

    // Fill user info card
    const nameEl = document.getElementById('profile-name');
    const emailEl = document.getElementById('profile-email');
    const rollEl = document.getElementById('profile-roll');
    const deptEl = document.getElementById('profile-dept');
    const roleBadge = document.getElementById('profile-role-badge');

    if (nameEl) nameEl.textContent = currentUser.full_name;
    if (emailEl) emailEl.textContent = currentUser.email;
    if (rollEl) rollEl.textContent = currentUser.roll_number || '12104921';
    if (deptEl) deptEl.textContent = currentUser.department || 'Computer Science & Engineering';
    if (roleBadge) {
      roleBadge.textContent = currentUser.role.toUpperCase();
      roleBadge.className = currentUser.role === 'admin' ? 'badge-pill admin' : 'badge-pill';
    }

    // My Reported Items
    const myItems = items.filter(i => i.reporter_email === currentUser.email);
    const myItemsContainer = document.getElementById('profile-my-items');
    if (myItemsContainer) {
      if (myItems.length === 0) {
        myItemsContainer.innerHTML = `<div style="color:var(--text-muted); font-size:0.85rem; padding:12px;">You have not reported any items yet.</div>`;
      } else {
        myItemsContainer.innerHTML = myItems.map(item => `
          <div style="display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:var(--bg-main); border-radius:var(--radius-md); margin-bottom:8px;">
            <div>
              <span class="card-type-badge ${item.item_type === 'lost' ? 'badge-lost' : 'badge-found'}" style="position:static; margin-right:6px; font-size:0.65rem;">
                ${item.item_type.toUpperCase()}
              </span>
              <strong style="font-size:0.9rem; color:var(--dark-navy);">${this.escapeHtml(item.title)}</strong>
              <div style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">📍 ${this.escapeHtml(item.campus_location)} | 📅 ${item.date_incident}</div>
            </div>
            <div style="display:flex; gap:6px; align-items:center;">
              <span style="font-size:0.75rem; font-weight:700; color:var(--primary);">${item.status}</span>
              <button class="btn btn-secondary btn-sm" onclick="CampusApp.viewItemDetails('${item.id}')">View</button>
            </div>
          </div>
        `).join('');
      }
    }

    // My Claims
    const myClaims = claims.filter(c => c.claimant_email === currentUser.email);
    const myClaimsContainer = document.getElementById('profile-my-claims');
    if (myClaimsContainer) {
      if (myClaims.length === 0) {
        myClaimsContainer.innerHTML = `<div style="color:var(--text-muted); font-size:0.85rem; padding:12px;">You have no active ownership claims.</div>`;
      } else {
        myClaimsContainer.innerHTML = myClaims.map(c => `
          <div style="padding:12px; background:var(--bg-main); border-radius:var(--radius-md); margin-bottom:8px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong>Claim #${c.id.slice(-6)}</strong>
              <span style="padding:2px 8px; border-radius:var(--radius-full); font-size:0.72rem; font-weight:700; text-transform:uppercase; background:#e2e8f0;">
                ${c.status}
              </span>
            </div>
            <p style="font-size:0.8rem; color:var(--navy-700); margin:6px 0;">${this.escapeHtml(c.proof_description)}</p>
            ${c.admin_remarks ? `<div style="font-size:0.75rem; color:var(--primary);"><strong>Proctor Remarks:</strong> ${this.escapeHtml(c.admin_remarks)}</div>` : ''}
          </div>
        `).join('');
      }
    }

    // Notifications
    const notifsContainer = document.getElementById('profile-notifications-list');
    if (notifsContainer) {
      if (notifications.length === 0) {
        notifsContainer.innerHTML = `<div style="color:var(--text-muted); font-size:0.85rem; padding:12px;">No unread notifications.</div>`;
      } else {
        notifsContainer.innerHTML = notifications.map(n => `
          <div style="padding:12px; background:#eff6ff; border-left:3px solid var(--primary); border-radius:0 var(--radius-sm) var(--radius-sm) 0; margin-bottom:8px;">
            <div style="font-weight:700; font-size:0.85rem; color:var(--dark-navy);">${this.escapeHtml(n.title)}</div>
            <div style="font-size:0.8rem; color:var(--navy-700); margin-top:2px;">${this.escapeHtml(n.message)}</div>
            <div style="font-size:0.7rem; color:var(--text-muted); margin-top:4px;">${new Date(n.created_at).toLocaleTimeString('en-IN')}</div>
          </div>
        `).join('');
      }
    }
  },

  // Helper to prevent XSS
  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
};

window.CampusUI = CampusUI;
