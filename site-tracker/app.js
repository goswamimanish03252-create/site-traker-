/**
 * Site Tracker - Application Controller & Reactive UI Logic
 * Tagline: "Har Site Ka Poora Hisab"
 * Production-grade offline PWA for Indian Civil Engineers & Contractors
 * Full CRUD for Projects, Kharcha (Expenses), Labour, Inventory, Machinery & Snags
 */

class SiteTrackerApp {
  constructor() {
    this.currentScreen = 'dashboard';
    this.financeViewMode = 'cards';
    this.manpowerSubTab = 'labour';
    this.tasksSubTab = 'milestones';
    this.tempCompressedPhoto = null;
    this.currentTheme = localStorage.getItem('site_tracker_theme_v1') || 'midnight';

    this.init();
  }

  init() {
    this.initTheme();
    this.initHeader();
    this.initNetworkStatus();
    this.renderCurrentScreen();
  }

  // =========================================================================
  // MULTI-THEME ENGINE & SUNLIGHT CONTRAST MODE
  // =========================================================================
  initTheme() {
    this.setTheme(this.currentTheme, false);

    // Close theme popover when clicking anywhere outside
    document.addEventListener('click', (e) => {
      const popover = document.getElementById('theme-popover');
      const toggleBtn = document.getElementById('btn-theme-toggle');
      if (popover && popover.classList.contains('active')) {
        if (!popover.contains(e.target) && (!toggleBtn || !toggleBtn.contains(e.target))) {
          popover.classList.remove('active');
        }
      }
    });

    // Close theme popover on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const popover = document.getElementById('theme-popover');
        if (popover) popover.classList.remove('active');
      }
    });
  }

  toggleThemePopover(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const popover = document.getElementById('theme-popover');
    if (popover) {
      popover.classList.toggle('active');
    }
  }

  setTheme(themeName, save = true) {
    const validThemes = ['midnight', 'daylight', 'blueprint', 'concrete'];
    if (!validThemes.includes(themeName)) themeName = 'midnight';

    this.currentTheme = themeName;
    document.documentElement.setAttribute('data-theme', themeName);

    // Update active checkmarks in Header Popover
    document.querySelectorAll('.theme-option-btn').forEach(btn => {
      if (btn.getAttribute('data-theme-val') === themeName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update active indicator in Settings Drawer
    document.querySelectorAll('.theme-setting-tile').forEach(tile => {
      if (tile.getAttribute('data-theme-val') === themeName) {
        tile.classList.add('active');
      } else {
        tile.classList.remove('active');
      }
    });

    // Update theme-color meta tag for mobile browser address bar
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      const colorMap = {
        midnight: '#0B1120',
        daylight: '#F1F5F9',
        blueprint: '#0A192F',
        concrete: '#F4F5F7'
      };
      metaThemeColor.setAttribute('content', colorMap[themeName] || '#0B1120');
    }

    if (save) {
      try {
        localStorage.setItem('site_tracker_theme_v1', themeName);
      } catch (err) {
        console.warn('Could not save theme to LocalStorage', err);
      }
      // Close popover
      const popover = document.getElementById('theme-popover');
      if (popover) popover.classList.remove('active');
    }
  }

  // =========================================================================
  // HEADER, BRAND & IDENTITY
  // =========================================================================
  initHeader() {
    const db = window.SiteDB;
    const projectSelect = document.getElementById('header-site-select');
    if (projectSelect) {
      projectSelect.innerHTML = '';

      // Registered sites list
      db.data.projects.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.code;
        opt.textContent = `${p.code} - ${p.name}`;
        if (p.code === db.currentUser.activeSiteCode) {
          opt.selected = true;
        }
        projectSelect.appendChild(opt);
      });

      // Divider & management options
      const divider = document.createElement('option');
      divider.disabled = true;
      divider.textContent = '──────────';
      projectSelect.appendChild(divider);

      const newSiteOpt = document.createElement('option');
      newSiteOpt.value = '__NEW_SITE__';
      newSiteOpt.textContent = '+ New Project...';
      projectSelect.appendChild(newSiteOpt);

      const manageOpt = document.createElement('option');
      manageOpt.value = '__MANAGE_SITES__';
      manageOpt.textContent = '⚙️ Manage All Sites...';
      projectSelect.appendChild(manageOpt);
    }

    const userNameEl = document.getElementById('header-user-name');
    const userRoleEl = document.getElementById('header-user-role');
    if (userNameEl) userNameEl.textContent = db.currentUser.name;
    if (userRoleEl) userRoleEl.textContent = db.currentUser.role;

    // Avatar initials generator (e.g. "Er. Rajesh Sharma" -> "RS")
    const avatarEl = document.getElementById('header-avatar-initials');
    if (avatarEl && db.currentUser.name) {
      const cleanName = db.currentUser.name.replace(/^(Er\.|Dr\.|Mr\.|Mrs\.|Ms\.)\s*/i, '').trim();
      const parts = cleanName.split(/\s+/);
      const initials = parts.length > 1 
        ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase() 
        : cleanName.slice(0, 2).toUpperCase();
      avatarEl.textContent = initials || 'ST';
    }
  }

  initNetworkStatus() {
    const updateSyncUI = () => {
      const dot = document.getElementById('sync-dot');
      const text = document.getElementById('sync-text');
      if (!dot || !text) return;

      if (navigator.onLine) {
        dot.classList.remove('offline');
        text.textContent = 'Offline Ready (Synced)';
      } else {
        dot.classList.add('offline');
        text.textContent = 'Working Offline (Local DB)';
      }
    };

    window.addEventListener('online', updateSyncUI);
    window.addEventListener('offline', updateSyncUI);
    updateSyncUI();
  }

  handleProjectSelectChange(val) {
    if (val === '__NEW_SITE__') {
      document.getElementById('header-site-select').value = window.SiteDB.currentUser.activeSiteCode;
      this.openCreateProjectModal();
    } else if (val === '__MANAGE_SITES__') {
      document.getElementById('header-site-select').value = window.SiteDB.currentUser.activeSiteCode;
      this.openManageSitesModal();
    } else if (val) {
      this.handleProjectChange(val);
    }
  }

  handleProjectChange(newCode) {
    window.SiteDB.setActiveProject(newCode);
    this.initHeader();
    this.renderCurrentScreen();
  }

  // =========================================================================
  // SCREEN SWITCHING & NAVIGATION
  // =========================================================================
  switchScreen(screenName) {
    this.currentScreen = screenName;

    // Toggle Screen Panels
    document.querySelectorAll('.screen-panel').forEach(el => el.classList.remove('active'));
    const target = document.getElementById(`screen-${screenName}`);
    if (target) target.classList.add('active');

    // Update Desktop Left Nav
    document.querySelectorAll('.nav-menu .nav-item').forEach(el => {
      if (el.getAttribute('data-screen') === screenName) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });

    // Update Mobile Bottom Nav
    document.querySelectorAll('.mobile-nav .mobile-nav-item').forEach(el => {
      if (el.getAttribute('data-screen') === screenName) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.renderCurrentScreen();
  }

  renderCurrentScreen() {
    switch (this.currentScreen) {
      case 'dashboard':
        this.renderDashboard();
        break;
      case 'projects':
        this.renderProjectsScreen();
        break;
      case 'finance':
        this.renderExpenses();
        break;
      case 'dpr':
        this.renderDPR();
        break;
      case 'manpower':
        this.renderManpower();
        break;
      case 'inventory':
        this.renderInventory();
        break;
      case 'machinery':
        this.renderMachineryScreen();
        break;
      case 'tasks':
        this.renderTasks();
        break;
      case 'quality':
        this.renderQualityScreen();
        break;
      case 'reports':
        this.renderReportsScreen();
        break;
    }
    this.updateNavBadges();
  }

  updateNavBadges() {
    const db = window.SiteDB;
    const project = db.getActiveProject();
    if (!project) return;

    // Projects count
    const projBadge = document.getElementById('nav-badge-projects');
    if (projBadge) projBadge.textContent = db.data.projects.length;

    // Pending expenses
    const fin = db.getFinancialMetrics(project.code);
    const pendingBadge = document.getElementById('nav-badge-pending');
    if (pendingBadge) {
      pendingBadge.textContent = fin.pendingCount;
      pendingBadge.style.display = fin.pendingCount > 0 ? 'inline-block' : 'none';
    }

    // Labour headcount
    const workforce = db.getWorkforceMetrics(project.code);
    const labourBadge = document.getElementById('nav-badge-labour');
    if (labourBadge) labourBadge.textContent = workforce.totalHeadcount;

    // Low stock alert badge
    const stockAlerts = db.getMaterialAlerts(project.code);
    const stockBadge = document.getElementById('nav-badge-stock');
    if (stockBadge) {
      stockBadge.style.display = stockAlerts.hasLowStock ? 'inline-block' : 'none';
      stockBadge.textContent = `${stockAlerts.lowStockItems.length} Low`;
    }

    // Machinery fleet count
    const machBadge = document.getElementById('nav-badge-machinery');
    if (machBadge) {
      const siteMachines = db.data.machinery.filter(m => m.siteCode === project.code);
      machBadge.textContent = siteMachines.length;
    }

    // Snags badge
    const snags = db.getSnagMetrics(project.code);
    const snagBadge = document.getElementById('nav-badge-snags');
    if (snagBadge) {
      snagBadge.textContent = snags.openCount;
      snagBadge.className = snags.criticalCount > 0 ? 'nav-badge alert' : 'nav-badge';
    }

    // Header notification bell badge
    const notifCountBadge = document.getElementById('header-notif-count');
    if (notifCountBadge) {
      const totalAlerts = (fin.pendingCount || 0) + (stockAlerts.lowStockItems.length || 0) + (snags.criticalCount || 0);
      notifCountBadge.textContent = totalAlerts;
      notifCountBadge.style.display = totalAlerts > 0 ? 'inline-block' : 'none';
    }
  }

  // =========================================================================
  // SCREEN 1: DASHBOARD
  // =========================================================================
  renderDashboard() {
    const db = window.SiteDB;
    const project = db.getActiveProject();
    if (!project) return;

    // Project Timeline Strip
    const time = db.getTimelineMetrics(project);
    document.getElementById('dash-project-name').textContent = project.name;
    document.getElementById('dash-project-code').textContent = project.code;
    document.getElementById('dash-project-loc').textContent = project.location;
    document.getElementById('dash-start-date').textContent = window.IndianFormat.formatDate(project.startDate);
    document.getElementById('dash-target-date').textContent = window.IndianFormat.formatDate(project.targetDate);
    document.getElementById('dash-days-elapsed').textContent = `Day ${time.elapsedDays} of ${time.totalDays}`;
    document.getElementById('dash-days-left').textContent = `${time.remainingDays} Days Left`;
    
    const schedBadge = document.getElementById('dash-schedule-badge');
    schedBadge.textContent = time.scheduleStatus;
    schedBadge.style.color = time.scheduleDelta >= 0 ? 'var(--accent-emerald)' : 'var(--accent-red)';

    document.getElementById('dash-actual-pct').textContent = `${project.actualPct || 0}%`;
    document.getElementById('dash-planned-pct').textContent = `${project.plannedPct || 0}%`;
    document.getElementById('dash-actual-bar').style.width = `${project.actualPct || 0}%`;
    document.getElementById('dash-planned-marker').style.left = `${project.plannedPct || 0}%`;

    // Financial Overview
    const fin = db.getFinancialMetrics(project.code);
    document.getElementById('dash-budget').textContent = window.IndianFormat.formatINR(fin.sanctionedBudget);
    document.getElementById('dash-spent').textContent = window.IndianFormat.formatINR(fin.totalSpent);
    document.getElementById('dash-spent-pct').textContent = `${fin.spentPct}%`;
    document.getElementById('dash-balance').textContent = window.IndianFormat.formatINR(fin.remainingBalance);
    document.getElementById('dash-today-expense').textContent = window.IndianFormat.formatINRFull(fin.todayExpense);
    document.getElementById('dash-pending-count').textContent = fin.pendingCount;

    // 4-Head Breakdown
    document.getElementById('dash-breakdown-total').textContent = `Total: ${window.IndianFormat.formatINR(fin.totalSpent)}`;
    document.getElementById('bar-seg-material').style.width = `${fin.breakdown.material.pct}%`;
    document.getElementById('bar-seg-labour').style.width = `${fin.breakdown.labour.pct}%`;
    document.getElementById('bar-seg-machinery').style.width = `${fin.breakdown.machinery.pct}%`;
    document.getElementById('bar-seg-misc').style.width = `${fin.breakdown.misc.pct}%`;

    document.getElementById('leg-mat-val').textContent = `${window.IndianFormat.formatINR(fin.breakdown.material.amount)} (${fin.breakdown.material.pct}%)`;
    document.getElementById('leg-lab-val').textContent = `${window.IndianFormat.formatINR(fin.breakdown.labour.amount)} (${fin.breakdown.labour.pct}%)`;
    document.getElementById('leg-mac-val').textContent = `${window.IndianFormat.formatINR(fin.breakdown.machinery.amount)} (${fin.breakdown.machinery.pct}%)`;
    document.getElementById('leg-misc-val').textContent = `${window.IndianFormat.formatINR(fin.breakdown.misc.amount)} (${fin.breakdown.misc.pct}%)`;

    // Live Pulse Grid
    const workforce = db.getWorkforceMetrics(project.code);
    document.getElementById('pulse-workforce-count').textContent = `${workforce.totalHeadcount} Workers`;

    const stock = db.getMaterialAlerts(project.code);
    document.getElementById('pulse-stock-count').textContent = `${stock.lowStockItems.length} Low Stock`;
    const stockDesc = document.getElementById('pulse-stock-desc');
    if (stock.hasLowStock) {
      stockDesc.innerHTML = `<span style="color:var(--accent-red); font-weight:700;">Critical: ${stock.lowStockItems.map(i => i.name.split(' ')[0]).join(', ')} below min</span>`;
    } else {
      stockDesc.innerHTML = `<span class="tag-emerald">All stock levels adequate</span>`;
    }

    const snags = db.getSnagMetrics(project.code);
    document.getElementById('pulse-snag-count').textContent = `${snags.openCount} Active`;
    const snagDesc = document.getElementById('pulse-snag-desc');
    if (snags.criticalCount > 0) {
      snagDesc.innerHTML = `<span style="color:var(--accent-red); font-weight:700;">${snags.criticalCount} Critical issues require hold</span>`;
    } else {
      snagDesc.innerHTML = `<span class="tag-emerald">No critical structural snags</span>`;
    }

    document.getElementById('pulse-qc-rate').textContent = `${project.qcPassRate || 96}% Passed`;

    // Quick Ledger Table (Recent 5 expenses with Edit and Delete actions)
    const recentExpenses = db.data.expenses
      .filter(e => e.siteCode === project.code)
      .slice(0, 5);

    const quickTbody = document.getElementById('dash-quick-ledger-tbody');
    quickTbody.innerHTML = '';
    if (recentExpenses.length === 0) {
      quickTbody.innerHTML = `<tr><td colspan="8" class="text-center" style="padding: 20px; color: var(--text-muted);">No kharcha vouchers logged yet.</td></tr>`;
    } else {
      recentExpenses.forEach(e => {
        const tr = document.createElement('tr');
        const badgeClass = e.status === 'Approved' ? 'badge-approved' : 'badge-pending';
        tr.innerHTML = `
          <td class="tabular">${window.IndianFormat.formatDate(e.date)}</td>
          <td><span class="code-pill">${e.voucherNo || 'VCH-NEW'}</span></td>
          <td><span class="badge badge-mode">${e.category}</span></td>
          <td><strong>${e.item}</strong><br><small style="color:var(--text-muted);">${e.vendor || ''}</small></td>
          <td><span class="badge badge-mode">${e.paymentMode}</span></td>
          <td class="text-right tabular" style="font-weight: 700;">${window.IndianFormat.formatINRFull(e.amount)}</td>
          <td class="text-center"><span class="badge ${badgeClass}">${e.status}</span></td>
          <td class="text-center" style="white-space: nowrap;">
            <button class="btn-icon-action edit" onclick="App.openEditExpenseModal('${e.id}')" title="Edit Voucher">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button class="btn-icon-action delete" onclick="App.handleDeleteExpense('${e.id}')" title="Delete Voucher">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </td>
        `;
        quickTbody.appendChild(tr);
      });
    }
  }

  // =========================================================================
  // SCREEN 2: PROJECTS & SITES PORTFOLIO
  // =========================================================================
  renderProjectsScreen() {
    const db = window.SiteDB;
    const grid = document.getElementById('projects-card-grid');
    if (!grid) return;

    grid.innerHTML = '';
    const activeCode = db.currentUser.activeSiteCode;

    db.data.projects.forEach(p => {
      const isCurrent = p.code === activeCode;
      const time = db.getTimelineMetrics(p);
      const fin = db.getFinancialMetrics(p.code);

      const card = document.createElement('div');
      card.className = `entity-card ${isCurrent ? 'active-border' : ''}`;
      card.innerHTML = `
        <div class="entity-card-header">
          <span class="code-pill">${p.code}</span>
          <span class="badge ${isCurrent ? 'badge-approved' : 'badge-mode'}">${isCurrent ? 'Active Working Site' : 'Site Portfolio'}</span>
        </div>
        <div class="entity-title-block">
          <h3>${p.name}</h3>
          <p>📍 ${p.location}</p>
        </div>
        <div class="inset-metric-row">
          <div class="inset-metric-box">
            <span class="inset-metric-label">Sanctioned Budget</span>
            <span class="inset-metric-val tabular">${window.IndianFormat.formatINR(p.sanctionedBudget)}</span>
            <span class="inset-metric-sub">Spent: ${window.IndianFormat.formatINR(fin.totalSpent)} (${fin.spentPct}%)</span>
          </div>
          <div class="inset-metric-box">
            <span class="inset-metric-label">Timeline Execution</span>
            <span class="inset-metric-val tabular">Day ${time.elapsedDays} of ${time.totalDays}</span>
            <span class="inset-metric-sub" style="color:${time.scheduleDelta >= 0 ? 'var(--accent-emerald)' : 'var(--accent-red)'}; font-weight:700;">${time.remainingDays} Days Left (${time.scheduleStatus})</span>
          </div>
        </div>
        <div class="entity-card-footer">
          <div style="display:flex; align-items:center; gap:8px;">
            ${isCurrent 
              ? `<span class="badge badge-approved" style="font-size:11px;">Current Site</span>` 
              : `<button class="btn btn-secondary btn-sm" onclick="App.handleProjectChange('${p.code}')">Switch to Site</button>`}
          </div>
          <div style="display:flex; align-items:center; gap:6px;">
            <button class="btn-icon-action edit" onclick="App.openEditProjectModal('${p.code}')" title="Edit Site Details">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button class="btn-icon-action delete" onclick="App.handleDeleteProject('${p.code}')" title="Delete Site">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  // =========================================================================
  // SCREEN 3: KHATA & EXPENSES (FINANCE) - FULL CRUD & CARDS/TABLE DUAL VIEW
  // =========================================================================
  toggleFinanceView(mode) {
    this.financeViewMode = mode;
    const cardsContainer = document.getElementById('finance-cards-container');
    const tableContainer = document.getElementById('finance-table-container');
    const btnCards = document.getElementById('btn-view-cards');
    const btnTable = document.getElementById('btn-view-table');

    if (mode === 'table') {
      if (cardsContainer) cardsContainer.style.display = 'none';
      if (tableContainer) tableContainer.style.display = 'block';
      if (btnTable) btnTable.classList.add('active');
      if (btnCards) btnCards.classList.remove('active');
    } else {
      if (cardsContainer) cardsContainer.style.display = 'grid';
      if (tableContainer) tableContainer.style.display = 'none';
      if (btnCards) btnCards.classList.add('active');
      if (btnTable) btnTable.classList.remove('active');
    }
  }

  renderExpenses() {
    const db = window.SiteDB;
    const project = db.getActiveProject();
    if (!project) return;

    const searchTerm = (document.getElementById('expense-search')?.value || '').toLowerCase().trim();
    const filterCat = document.getElementById('expense-filter-cat')?.value || 'ALL';
    const filterMode = document.getElementById('expense-filter-mode')?.value || 'ALL';
    const filterStatus = document.getElementById('expense-filter-status')?.value || 'ALL';

    const canApprove = db.canApproveExpenses();

    let list = db.data.expenses.filter(e => e.siteCode === project.code);

    if (filterCat !== 'ALL') list = list.filter(e => e.category === filterCat);
    if (filterMode !== 'ALL') list = list.filter(e => e.paymentMode === filterMode);
    if (filterStatus !== 'ALL') list = list.filter(e => e.status === filterStatus);
    if (searchTerm) {
      list = list.filter(e => 
        (e.item && e.item.toLowerCase().includes(searchTerm)) ||
        (e.vendor && e.vendor.toLowerCase().includes(searchTerm)) ||
        (e.voucherNo && e.voucherNo.toLowerCase().includes(searchTerm)) ||
        (e.paidBy && e.paidBy.toLowerCase().includes(searchTerm))
      );
    }

    // 1. POPULATE 3-COLUMN CARDS CONTAINER
    const cardsContainer = document.getElementById('finance-cards-container');
    if (cardsContainer) {
      cardsContainer.innerHTML = '';
      if (list.length === 0) {
        cardsContainer.innerHTML = `<div style="grid-column: 1 / -1; padding: 28px; text-align: center; color: var(--text-muted); border: 1px dashed var(--border-medium); border-radius: 8px;">No kharcha vouchers found matching criteria.</div>`;
      } else {
        list.forEach(e => {
          const isApproved = e.status === 'Approved';
          const badgeClass = isApproved ? 'badge-approved' : 'badge-pending';

          const card = document.createElement('div');
          card.className = 'entity-card';
          card.innerHTML = `
            <div class="entity-card-header">
              <span class="code-pill">${e.voucherNo || 'VCH-NEW'}</span>
              <span class="badge ${badgeClass}">${e.status}</span>
            </div>
            <div class="entity-title-block">
              <h3>${e.item}</h3>
              <p>🏢 ${e.vendor || 'Direct Purchase'} &bull; Head: <strong>${e.category}</strong></p>
            </div>
            <div class="inset-metric-row">
              <div class="inset-metric-box">
                <span class="inset-metric-label">Voucher Amount</span>
                <span class="inset-metric-val tabular" style="color:var(--accent-orange); font-size:16px;">${window.IndianFormat.formatINRFull(e.amount)}</span>
                <span class="inset-metric-sub">Paid by: ${e.paidBy || '--'}</span>
              </div>
              <div class="inset-metric-box">
                <span class="inset-metric-label">Payment Mode & Date</span>
                <span class="inset-metric-val">${e.paymentMode}</span>
                <span class="inset-metric-sub tabular">${window.IndianFormat.formatDate(e.date)}</span>
              </div>
            </div>
            <div class="entity-card-footer">
              <div>
                ${!isApproved && canApprove 
                  ? `<button class="btn btn-emerald btn-sm" onclick="App.handleApproveExpense('${e.id}')">Approve</button>` 
                  : `<span style="font-size:11px; color:var(--text-muted);">${e.approvedBy ? 'Approved by ' + e.approvedBy : 'Site Record'}</span>`}
              </div>
              <div style="display:flex; align-items:center; gap:6px;">
                <button class="btn-icon-action edit" onclick="App.openEditExpenseModal('${e.id}')" title="Edit Voucher">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button class="btn-icon-action delete" onclick="App.handleDeleteExpense('${e.id}')" title="Delete Voucher">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
              </div>
            </div>
          `;
          cardsContainer.appendChild(card);
        });
      }
    }

    // 2. POPULATE SPREADSHEET TABLE
    const tbody = document.getElementById('full-expenses-tbody');
    if (tbody) {
      tbody.innerHTML = '';
      if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="text-center" style="padding: 24px; color: var(--text-muted);">No vouchers found matching criteria.</td></tr>`;
      } else {
        list.forEach(e => {
          const tr = document.createElement('tr');
          const isApproved = e.status === 'Approved';
          const badgeClass = isApproved ? 'badge-approved' : 'badge-pending';

          let actionHtml = '';
          if (!isApproved && canApprove) {
            actionHtml += `
              <button class="btn-icon-action approve" onclick="App.handleApproveExpense('${e.id}')" title="Approve Voucher">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </button>
            `;
          }
          actionHtml += `
            <button class="btn-icon-action edit" onclick="App.openEditExpenseModal('${e.id}')" title="Edit Voucher">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button class="btn-icon-action delete" onclick="App.handleDeleteExpense('${e.id}')" title="Delete Voucher">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          `;

          tr.innerHTML = `
            <td class="tabular">${window.IndianFormat.formatDate(e.date)}</td>
            <td><span class="code-pill">${e.voucherNo || '--'}</span></td>
            <td><span class="badge badge-mode">${e.category}</span></td>
            <td>
              <div style="font-weight: 600;">${e.item}</div>
              <div style="font-size: 11px; color: var(--text-muted);">${e.vendor || ''}</div>
            </td>
            <td><span class="badge badge-mode">${e.paymentMode}</span></td>
            <td><span style="font-size:12px;">${e.paidBy || '--'}</span></td>
            <td class="text-right tabular" style="font-weight: 700; font-size: 13.5px;">${window.IndianFormat.formatINRFull(e.amount)}</td>
            <td class="text-center"><span class="badge ${badgeClass}">${e.status}</span></td>
            <td class="text-center" style="white-space: nowrap;">${actionHtml}</td>
          `;
          tbody.appendChild(tr);
        });
      }
    }
  }

  openAddExpenseModal() {
    const db = window.SiteDB;
    document.getElementById('exp-edit-id').value = '';
    document.getElementById('exp-modal-title').innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
      <span>Record Site Kharcha / Voucher</span>
    `;
    document.getElementById('btn-save-expense').textContent = 'Save Kharcha Entry';

    document.getElementById('exp-category').value = 'Material';
    document.getElementById('exp-amount').value = '';
    document.getElementById('exp-item').value = '';
    document.getElementById('exp-voucher').value = `VCH-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    document.getElementById('exp-mode').value = 'UPI';
    document.getElementById('exp-date').value = '2026-11-27';
    document.getElementById('exp-paidby').value = db.currentUser.name;

    this.openModal('modal-add-expense');
  }

  openEditExpenseModal(id) {
    const db = window.SiteDB;
    const exp = db.data.expenses.find(e => e.id === id);
    if (!exp) return;

    document.getElementById('exp-edit-id').value = exp.id;
    document.getElementById('exp-modal-title').innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
      <span>Edit Kharcha Voucher (${exp.voucherNo || exp.id})</span>
    `;
    document.getElementById('btn-save-expense').textContent = 'Update Kharcha Entry';

    document.getElementById('exp-category').value = exp.category;
    document.getElementById('exp-amount').value = exp.amount;
    document.getElementById('exp-item').value = exp.item;
    document.getElementById('exp-voucher').value = exp.voucherNo || '';
    document.getElementById('exp-mode').value = exp.paymentMode || 'Cash';
    document.getElementById('exp-date').value = exp.date || '2026-11-27';
    document.getElementById('exp-paidby').value = exp.paidBy || db.currentUser.name;

    this.openModal('modal-add-expense');
  }

  handleSaveExpense(e) {
    e.preventDefault();
    const db = window.SiteDB;
    const project = db.getActiveProject();

    const editId = document.getElementById('exp-edit-id').value;
    const category = document.getElementById('exp-category').value;
    const amount = Number(document.getElementById('exp-amount').value) || 0;
    const item = document.getElementById('exp-item').value.trim();
    let voucher = document.getElementById('exp-voucher').value.trim();
    const paymentMode = document.getElementById('exp-mode').value;
    const date = document.getElementById('exp-date').value || '2026-11-27';
    const paidBy = document.getElementById('exp-paidby').value.trim() || db.currentUser.name;

    if (!voucher) {
      voucher = `VCH-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    }

    if (editId) {
      const exp = db.data.expenses.find(x => x.id === editId);
      if (exp) {
        exp.category = category;
        exp.amount = amount;
        exp.item = item;
        exp.voucherNo = voucher;
        exp.paymentMode = paymentMode;
        exp.date = date;
        exp.paidBy = paidBy;
        exp.vendor = item.includes('from') ? item.split('from')[1].trim() : (item.includes('-') ? item.split('-')[1].trim() : exp.vendor);
        exp.updatedAt = new Date().toISOString();
      }
    } else {
      const newExpense = {
        id: `EXP-${project.code}-${Date.now()}`,
        siteCode: project.code,
        date,
        voucherNo: voucher,
        category,
        item,
        vendor: item.includes('from') ? item.split('from')[1].trim() : (item.includes('-') ? item.split('-')[1].trim() : ''),
        paymentMode,
        paidBy,
        amount,
        status: 'Approved',
        approvedBy: db.currentUser.name,
        approvedAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
      };
      db.data.expenses.unshift(newExpense);
    }

    db.saveData();
    this.closeModal('modal-add-expense');
    e.target.reset();

    this.renderCurrentScreen();
  }

  handleApproveExpense(id) {
    const db = window.SiteDB;
    const exp = db.data.expenses.find(e => e.id === id);
    if (!exp) return;

    exp.status = 'Approved';
    exp.approvedBy = db.currentUser.name;
    exp.approvedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');

    db.saveData();
    this.renderCurrentScreen();
  }

  handleDeleteExpense(id) {
    const db = window.SiteDB;
    const exp = db.data.expenses.find(e => e.id === id);
    const voucherLabel = exp ? `${exp.voucherNo || 'Voucher'} (₹${Number(exp.amount).toLocaleString('en-IN')})` : 'this expense';

    if (!confirm(`Are you sure you want to delete ${voucherLabel}?\n\nThis will remove the voucher and immediately restore the amount to the remaining budget.`)) {
      return;
    }

    db.data.expenses = db.data.expenses.filter(e => e.id !== id);
    db.saveData();

    this.renderCurrentScreen();
  }

  // =========================================================================
  // PROJECT (SITE) MANAGEMENT - FULL CRUD
  // =========================================================================
  openCreateProjectModal() {
    document.getElementById('site-form-mode').value = 'create';
    document.getElementById('site-original-code').value = '';
    document.getElementById('site-modal-heading').textContent = 'Create / Onboard New Construction Site';
    document.getElementById('btn-save-project').textContent = 'Initialize Site';

    const codeInput = document.getElementById('site-code');
    codeInput.readOnly = false;
    codeInput.value = `ST-10${window.SiteDB.data.projects.length + 1}`;
    document.getElementById('site-name').value = '';
    document.getElementById('site-location').value = '';
    document.getElementById('site-budget').value = '12500000';
    document.getElementById('site-start').value = '2026-11-27';
    document.getElementById('site-target').value = '2027-05-27';
    document.getElementById('site-client').value = '';
    document.getElementById('site-notes').value = '';

    this.updateProjectFormDays();
    this.openModal('modal-project-form');
  }

  openEditProjectModal(code) {
    const db = window.SiteDB;
    const project = db.data.projects.find(p => p.code === code);
    if (!project) return;

    document.getElementById('site-form-mode').value = 'edit';
    document.getElementById('site-original-code').value = project.code;
    document.getElementById('site-modal-heading').textContent = `Edit Project: ${project.code} - ${project.name}`;
    document.getElementById('btn-save-project').textContent = 'Save Changes';

    const codeInput = document.getElementById('site-code');
    codeInput.readOnly = false;
    codeInput.value = project.code;
    document.getElementById('site-name').value = project.name;
    document.getElementById('site-location').value = project.location;
    document.getElementById('site-budget').value = project.sanctionedBudget;
    document.getElementById('site-start').value = project.startDate;
    document.getElementById('site-target').value = project.targetDate;
    document.getElementById('site-client').value = project.client || '';
    document.getElementById('site-notes').value = project.notes || '';

    this.updateProjectFormDays();
    this.openModal('modal-project-form');
  }

  updateProjectFormDays() {
    const startVal = document.getElementById('site-start').value;
    const targetVal = document.getElementById('site-target').value;
    const calcEl = document.getElementById('site-days-calc');
    if (!calcEl) return;

    if (startVal && targetVal) {
      const s = new Date(startVal);
      const t = new Date(targetVal);
      const now = new Date('2026-11-27T12:00:00');
      const oneDay = 24 * 60 * 60 * 1000;
      const totalDays = Math.max(1, Math.round((t - s) / oneDay));
      const elapsedDays = Math.max(0, Math.min(totalDays, Math.round((now - s) / oneDay)));
      const remainingDays = Math.max(0, totalDays - elapsedDays);
      const pct = Math.min(100, Math.round((elapsedDays / totalDays) * 100));

      calcEl.innerHTML = `
        <strong>Timeline Math:</strong> 
        <span>Total Duration: <strong>${totalDays} Days</strong></span> &bull; 
        <span>Elapsed: <strong>Day ${elapsedDays} (${pct}%)</strong></span> &bull; 
        <span style="color:var(--accent-amber); font-weight:700;">Remaining: ${remainingDays} Days Left</span>
      `;
    } else {
      calcEl.textContent = 'Select both Start Date and Target End Date to calculate project duration.';
    }
  }

  handleSaveProject(e) {
    e.preventDefault();
    const db = window.SiteDB;

    const mode = document.getElementById('site-form-mode').value;
    const originalCode = document.getElementById('site-original-code').value;
    const code = document.getElementById('site-code').value.trim().toUpperCase();
    const name = document.getElementById('site-name').value.trim();
    const location = document.getElementById('site-location').value.trim();
    const budget = Number(document.getElementById('site-budget').value) || 5000000;
    const start = document.getElementById('site-start').value;
    const target = document.getElementById('site-target').value;
    const client = document.getElementById('site-client').value.trim();
    const notes = document.getElementById('site-notes').value.trim();

    if (mode === 'create') {
      if (db.data.projects.some(p => p.code === code)) {
        alert(`Site Code "${code}" is already in use. Please enter a unique code.`);
        return;
      }

      const newProject = {
        code,
        name,
        location,
        client,
        consultant: 'Apex Structural Consultants',
        startDate: start,
        targetDate: target,
        sanctionedBudget: budget,
        spentTillDate: 0,
        plannedPct: 10,
        actualPct: 0,
        qcPassRate: 100,
        notes: notes || 'New site onboarded in Site Tracker.'
      };

      db.data.projects.push(newProject);

      // Seed standard materials for new site
      const defaultMats = [
        { id: `MAT-${code}-01`, siteCode: code, name: 'Cement (OPC 53 Bags)', unit: 'Bags', openingStock: 0, receivedToday: 0, consumedToday: 0, minThreshold: 100, standardRate: 370 },
        { id: `MAT-${code}-02`, siteCode: code, name: 'TMT Steel Fe 550D (Rebar)', unit: 'MT', openingStock: 0, receivedToday: 0, consumedToday: 0, minThreshold: 2.0, standardRate: 68000 },
        { id: `MAT-${code}-03`, siteCode: code, name: 'Coarse Sand (Badarpur)', unit: 'Cu.Ft', openingStock: 0, receivedToday: 0, consumedToday: 0, minThreshold: 300, standardRate: 60 },
        { id: `MAT-${code}-04`, siteCode: code, name: 'Aggregate (20mm Gitti)', unit: 'Cu.Ft', openingStock: 0, receivedToday: 0, consumedToday: 0, minThreshold: 350, standardRate: 48 },
        { id: `MAT-${code}-05`, siteCode: code, name: 'Red Clay Kiln Bricks', unit: 'Nos', openingStock: 0, receivedToday: 0, consumedToday: 0, minThreshold: 2500, standardRate: 8.5 }
      ];
      db.data.materials.push(...defaultMats);

      // Seed standard milestones
      const defaultMilestones = [
        { id: `MS-${code}-01`, siteCode: code, phase: 'Site Survey & Mobilization', targetDays: 15, actualPct: 0, status: 'Pending', critical: true },
        { id: `MS-${code}-02`, siteCode: code, phase: 'Excavation & PCC Foundation', targetDays: 25, actualPct: 0, status: 'Pending', critical: true },
        { id: `MS-${code}-03`, siteCode: code, phase: 'Plinth Beam & Ground Level Slab', targetDays: 35, actualPct: 0, status: 'Pending', critical: true },
        { id: `MS-${code}-04`, siteCode: code, phase: 'RCC Columns & Upper Slabs', targetDays: 60, actualPct: 0, status: 'Pending', critical: true },
        { id: `MS-${code}-05`, siteCode: code, phase: 'Brick Masonry & Finishing', targetDays: 50, actualPct: 0, status: 'Pending', critical: false }
      ];
      db.data.milestones.push(...defaultMilestones);

      db.setActiveProject(code);
    } else {
      const project = db.data.projects.find(p => p.code === originalCode);
      if (!project) return;

      if (code !== originalCode) {
        if (db.data.projects.some(p => p.code === code && p.code !== originalCode)) {
          alert(`Site Code "${code}" is already in use by another project.`);
          return;
        }

        project.code = code;
        db.data.expenses.forEach(x => { if (x.siteCode === originalCode) x.siteCode = code; });
        db.data.labour.forEach(x => { if (x.siteCode === originalCode) x.siteCode = code; });
        db.data.machinery.forEach(x => { if (x.siteCode === originalCode) x.siteCode = code; });
        db.data.materials.forEach(x => { if (x.siteCode === originalCode) x.siteCode = code; });
        db.data.transactions.forEach(x => { if (x.siteCode === originalCode) x.siteCode = code; });
        db.data.dpr.forEach(x => { if (x.siteCode === originalCode) x.siteCode = code; });
        db.data.milestones.forEach(x => { if (x.siteCode === originalCode) x.siteCode = code; });
        db.data.snags.forEach(x => { if (x.siteCode === originalCode) x.siteCode = code; });

        if (db.currentUser.activeSiteCode === originalCode) {
          db.currentUser.activeSiteCode = code;
          db.saveUser(db.currentUser);
        }
      }

      project.name = name;
      project.location = location;
      project.sanctionedBudget = budget;
      project.startDate = start;
      project.targetDate = target;
      project.client = client;
      if (notes) project.notes = notes;
    }

    db.saveData();
    this.closeModal('modal-project-form');
    e.target.reset();

    this.initHeader();
    this.renderManageSitesList();
    this.renderCurrentScreen();
  }

  handleDeleteProject(code) {
    const db = window.SiteDB;
    
    if (!db.canDeleteProject()) {
      alert('Only Chief Engineer / Owner can delete construction projects.');
      return;
    }

    if (db.data.projects.length <= 1) {
      alert('At least one project must remain in Site Tracker. You cannot delete the only active project.');
      return;
    }

    const project = db.data.projects.find(p => p.code === code);
    if (!project) return;

    if (!confirm(`Are you sure you want to permanently delete project:\n\n"${project.name} (${project.code})"?\n\nAll associated expenses, labour muster, material inventory, and DPR logs will be removed.`)) {
      return;
    }

    if (db.currentUser.activeSiteCode === code) {
      const remaining = db.data.projects.find(p => p.code !== code);
      if (remaining) {
        db.setActiveProject(remaining.code);
      }
    }

    db.data.projects = db.data.projects.filter(p => p.code !== code);
    db.data.expenses = db.data.expenses.filter(x => x.siteCode !== code);
    db.data.labour = db.data.labour.filter(x => x.siteCode !== code);
    db.data.machinery = db.data.machinery.filter(x => x.siteCode !== code);
    db.data.materials = db.data.materials.filter(x => x.siteCode !== code);
    db.data.transactions = db.data.transactions.filter(x => x.siteCode !== code);
    db.data.dpr = db.data.dpr.filter(x => x.siteCode !== code);
    db.data.milestones = db.data.milestones.filter(x => x.siteCode !== code);
    db.data.snags = db.data.snags.filter(x => x.siteCode !== code);

    db.saveData();

    this.initHeader();
    this.renderManageSitesList();
    this.renderCurrentScreen();
  }

  openManageSitesModal() {
    this.renderManageSitesList();
    this.openModal('modal-manage-sites');
  }

  renderManageSitesList() {
    const db = window.SiteDB;
    const countEl = document.getElementById('manage-sites-count');
    if (countEl) countEl.textContent = db.data.projects.length;

    const container = document.getElementById('manage-sites-list');
    if (!container) return;

    container.innerHTML = '';
    const activeCode = db.currentUser.activeSiteCode;

    db.data.projects.forEach(p => {
      const isCurrent = p.code === activeCode;
      const time = db.getTimelineMetrics(p);
      const fin = db.getFinancialMetrics(p.code);

      const div = document.createElement('div');
      div.className = `manage-site-item ${isCurrent ? 'current-site' : ''}`;

      let switchBtn = '';
      if (!isCurrent) {
        switchBtn = `
          <button class="btn btn-secondary btn-sm" onclick="App.handleProjectChange('${p.code}'); App.renderManageSitesList();" title="Set as Active Site">
            Switch
          </button>
        `;
      } else {
        switchBtn = `<span class="badge badge-approved" style="font-size:10px;">Active</span>`;
      }

      div.innerHTML = `
        <div class="manage-site-details">
          <h4>
            <span class="code-pill">${p.code}</span>
            <span>${p.name}</span>
          </h4>
          <div class="manage-site-meta">
            <span>📍 ${p.location}</span>
            <span>💰 Budget: <strong class="tabular">${window.IndianFormat.formatINR(p.sanctionedBudget)}</strong></span>
            <span>Spent: <strong class="tabular">${window.IndianFormat.formatINR(fin.totalSpent)} (${fin.spentPct}%)</strong></span>
            <span>📅 Day ${time.elapsedDays} of ${time.totalDays}</span>
          </div>
        </div>
        <div class="manage-site-actions">
          ${switchBtn}
          <button class="btn-icon-action edit" onclick="App.openEditProjectModal('${p.code}')" title="Edit Site Details">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
          </button>
          <button class="btn-icon-action delete" onclick="App.handleDeleteProject('${p.code}')" title="Delete Site">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      `;
      container.appendChild(div);
    });
  }

  // =========================================================================
  // SCREEN 4: DAILY PROGRESS REPORT (DPR) & PHOTOS
  // =========================================================================
  renderDPR() {
    const db = window.SiteDB;
    const project = db.getActiveProject();
    if (!project) return;

    const dpr = db.data.dpr.find(d => d.siteCode === project.code) || {
      date: '2026-11-27',
      weather: 'Sunny & Clear (26°C), Dry Ground',
      workExecuted: 'Column and beam reinforcement binding in progress. Brickwork underway.',
      remarks: 'Inspection scheduled tomorrow.',
      photos: []
    };

    document.getElementById('dpr-view-date').textContent = window.IndianFormat.formatDate(dpr.date);
    document.getElementById('dpr-view-weather').textContent = dpr.weather;
    document.getElementById('dpr-view-eng').textContent = dpr.engineer || db.currentUser.name;
    document.getElementById('dpr-view-executed').textContent = dpr.workExecuted;
    document.getElementById('dpr-view-remarks').textContent = dpr.remarks;

    // Photos Gallery
    const photoGrid = document.getElementById('dpr-photo-grid');
    photoGrid.innerHTML = '';

    if (!dpr.photos || dpr.photos.length === 0) {
      photoGrid.innerHTML = `<div style="grid-column: 1 / -1; padding: 30px; text-align: center; color: var(--text-muted); border: 1px dashed var(--border-medium); border-radius: 8px;">No site photos attached to today's report yet. Click "Upload Site Photo" to capture or attach evidence.</div>`;
    } else {
      dpr.photos.forEach(p => {
        const card = document.createElement('div');
        card.className = 'photo-card';
        card.innerHTML = `
          <div class="photo-thumb-container" onclick="App.openLightbox('${p.dataUrl}', '${p.title.replace(/'/g, "\\'")}')">
            <img src="${p.dataUrl}" alt="${p.title}">
          </div>
          <div class="photo-info">
            <span class="photo-title">${p.title}</span>
            <div class="photo-meta">
              <span>${p.category || 'Site Evidence'}</span>
              <span class="tabular">${p.timestamp || '27 Nov 2026'}</span>
            </div>
            <div style="margin-top: 6px; display: flex; justify-content: flex-end;">
              <button class="btn btn-secondary btn-sm" onclick="App.handleDeletePhoto('${p.id}')">Delete</button>
            </div>
          </div>
        `;
        photoGrid.appendChild(card);
      });
    }
  }

  handleSaveDPR(e) {
    e.preventDefault();
    const db = window.SiteDB;
    const project = db.getActiveProject();

    let dpr = db.data.dpr.find(d => d.siteCode === project.code);
    if (!dpr) {
      dpr = {
        id: `DPR-${project.code}-${Date.now()}`,
        siteCode: project.code,
        photos: []
      };
      db.data.dpr.push(dpr);
    }

    dpr.weather = document.getElementById('dpr-input-weather').value.trim();
    dpr.date = document.getElementById('dpr-input-date').value;
    dpr.workExecuted = document.getElementById('dpr-input-executed').value.trim();
    dpr.remarks = document.getElementById('dpr-input-remarks').value.trim();

    db.saveData();
    this.closeModal('modal-edit-dpr');
    this.renderCurrentScreen();
  }

  // HTML5 Canvas Auto-Compression
  handlePhotoSelect(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Watermark with timestamp and site code
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(0, height - 28, width, 28);
        ctx.font = '12px monospace';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(`SITE TRACKER | ${window.SiteDB.currentUser.activeSiteCode} | ${new Date().toLocaleDateString('en-IN')}`, 10, height - 10);

        this.tempCompressedPhoto = canvas.toDataURL('image/jpeg', 0.7);

        const previewImg = document.getElementById('photo-preview-img');
        previewImg.src = this.tempCompressedPhoto;
        document.getElementById('photo-preview-wrap').style.display = 'block';
        document.getElementById('btn-save-photo').disabled = false;
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  }

  handleSavePhoto(e) {
    e.preventDefault();
    if (!this.tempCompressedPhoto) return;

    const db = window.SiteDB;
    const project = db.getActiveProject();

    let dpr = db.data.dpr.find(d => d.siteCode === project.code);
    if (!dpr) {
      dpr = {
        id: `DPR-${project.code}-${Date.now()}`,
        siteCode: project.code,
        weather: 'Clear',
        workExecuted: 'Civil work executed.',
        remarks: '',
        photos: []
      };
      db.data.dpr.push(dpr);
    }

    const title = document.getElementById('photo-title').value.trim();
    const category = document.getElementById('photo-category').value;

    const photoObj = {
      id: `P-${Date.now()}`,
      title,
      category,
      timestamp: `${new Date().toLocaleDateString('en-IN')} ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`,
      dataUrl: this.tempCompressedPhoto
    };

    dpr.photos.unshift(photoObj);
    db.saveData();

    this.tempCompressedPhoto = null;
    document.getElementById('photo-preview-wrap').style.display = 'none';
    document.getElementById('btn-save-photo').disabled = true;
    this.closeModal('modal-upload-photo');
    e.target.reset();
    this.renderCurrentScreen();
  }

  handleDeletePhoto(photoId) {
    const db = window.SiteDB;
    const project = db.getActiveProject();
    const dpr = db.data.dpr.find(d => d.siteCode === project.code);
    if (!dpr || !dpr.photos) return;

    dpr.photos = dpr.photos.filter(p => p.id !== photoId);
    db.saveData();
    this.renderCurrentScreen();
  }

  openLightbox(dataUrl, caption) {
    document.getElementById('lightbox-img').src = dataUrl;
    document.getElementById('lightbox-caption').textContent = caption;
    this.openModal('modal-lightbox');
  }

  // =========================================================================
  // SCREEN 5: SITE ATTENDANCE & LABOUR (MANPOWER)
  // =========================================================================
  renderManpower() {
    const db = window.SiteDB;
    const project = db.getActiveProject();
    if (!project) return;

    const siteLabour = db.data.labour.filter(l => l.siteCode === project.code);

    let totalHead = 0;
    let totalWage = 0;

    // 1. 3-Column Labour Cards
    const cardsContainer = document.getElementById('labour-cards-container');
    if (cardsContainer) {
      cardsContainer.innerHTML = '';
      siteLabour.forEach(l => {
        const count = Number(l.headcount) || 0;
        const rate = Number(l.dailyRate) || 0;
        const otHours = Number(l.overtimeHours) || 0;
        const otRate = Number(l.overtimeRate) || 100;
        const totalPayout = (count * rate) + (otHours * otRate);

        totalHead += count;
        totalWage += totalPayout;

        const card = document.createElement('div');
        card.className = 'entity-card';
        card.innerHTML = `
          <div class="entity-card-header">
            <span class="code-pill">${l.id}</span>
            <span class="badge badge-approved">${count} Deployed</span>
          </div>
          <div class="entity-title-block">
            <h3>${l.role}</h3>
            <p>${l.remarks || 'General Civil Execution'}</p>
          </div>
          <div class="inset-metric-row">
            <div class="inset-metric-box">
              <span class="inset-metric-label">Headcount & Shift</span>
              <span class="inset-metric-val tabular">${count} Workers</span>
              <span class="inset-metric-sub">Overtime: ${otHours} hrs</span>
            </div>
            <div class="inset-metric-box">
              <span class="inset-metric-label">Daily Wage & Payout</span>
              <span class="inset-metric-val tabular">${window.IndianFormat.formatINRFull(rate)}/day</span>
              <span class="inset-metric-sub tabular" style="color:var(--accent-amber); font-weight:700;">Payout: ${window.IndianFormat.formatINRFull(totalPayout)}</span>
            </div>
          </div>
          <div class="entity-card-footer">
            <span style="font-size:12px; color:var(--text-secondary);">Site Attendance Active</span>
            <button class="btn btn-secondary btn-sm" onclick="App.handleDeleteLabour('${l.id}')">Remove</button>
          </div>
        `;
        cardsContainer.appendChild(card);
      });
    }

    document.getElementById('count-total-labour').textContent = totalHead;
    document.getElementById('labour-total-wage').textContent = window.IndianFormat.formatINRFull(totalWage);

    // 2. Tabular Muster
    const labourTbody = document.getElementById('labour-muster-tbody');
    if (labourTbody) {
      labourTbody.innerHTML = '';
      siteLabour.forEach(l => {
        const count = Number(l.headcount) || 0;
        const rate = Number(l.dailyRate) || 0;
        const otHours = Number(l.overtimeHours) || 0;
        const otRate = Number(l.overtimeRate) || 100;
        const totalPayout = (count * rate) + (otHours * otRate);

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td style="font-weight: 600;">${l.role}</td>
          <td class="text-center tabular" style="font-size: 14px; font-weight: 700;">${count}</td>
          <td class="text-right tabular">${window.IndianFormat.formatINRFull(rate)}</td>
          <td class="text-center tabular">${otHours} hrs</td>
          <td class="text-right tabular" style="font-weight: 700; color: var(--accent-amber);">${window.IndianFormat.formatINRFull(totalPayout)}</td>
          <td><span style="font-size: 12px; color: var(--text-secondary);">${l.remarks || '--'}</span></td>
          <td class="text-center">
            <button class="btn btn-secondary btn-sm" onclick="App.handleDeleteLabour('${l.id}')">&times;</button>
          </td>
        `;
        labourTbody.appendChild(tr);
      });
    }
  }

  handleSaveLabour(e) {
    e.preventDefault();
    const db = window.SiteDB;
    const project = db.getActiveProject();

    const role = document.getElementById('lab-role').value;
    const count = Number(document.getElementById('lab-count').value) || 1;
    const rate = Number(document.getElementById('lab-rate').value) || 950;
    const otHours = Number(document.getElementById('lab-ot-hours').value) || 0;
    const remarks = document.getElementById('lab-remarks').value.trim();

    const newLabour = {
      id: `LAB-${project.code}-${Date.now()}`,
      siteCode: project.code,
      date: '2026-11-27',
      role,
      headcount: count,
      dailyRate: rate,
      overtimeHours: otHours,
      overtimeRate: 120,
      remarks
    };

    db.data.labour.push(newLabour);
    db.saveData();

    this.closeModal('modal-log-labour');
    e.target.reset();
    this.renderCurrentScreen();
  }

  handleDeleteLabour(id) {
    const db = window.SiteDB;
    db.data.labour = db.data.labour.filter(l => l.id !== id);
    db.saveData();
    this.renderCurrentScreen();
  }

  // =========================================================================
  // SCREEN 6: MATERIAL INVENTORY (STOCK)
  // =========================================================================
  renderInventory() {
    const db = window.SiteDB;
    const project = db.getActiveProject();
    if (!project) return;

    const materials = db.data.materials.filter(m => m.siteCode === project.code);

    // 1. 3-Column Material Stock Cards
    const matCardsContainer = document.getElementById('material-cards-container');
    if (matCardsContainer) {
      matCardsContainer.innerHTML = '';
      materials.forEach(m => {
        const closing = (m.openingStock + m.receivedToday) - m.consumedToday;
        const isLowStock = closing <= m.minThreshold;

        const card = document.createElement('div');
        card.className = 'entity-card';
        card.innerHTML = `
          <div class="entity-card-header">
            <span class="code-pill">${m.id}</span>
            <span class="badge ${isLowStock ? 'badge-critical' : 'badge-approved'}">${isLowStock ? 'Low Stock Alert' : 'Stock Adequate'}</span>
          </div>
          <div class="entity-title-block">
            <h3>${m.name}</h3>
            <p>Unit: <strong>${m.unit}</strong> &bull; Standard Est: ₹${m.standardRate || '--'}/${m.unit}</p>
          </div>
          <div class="inset-metric-row">
            <div class="inset-metric-box">
              <span class="inset-metric-label">Current Stock Balance</span>
              <span class="inset-metric-val tabular" style="${isLowStock ? 'color:var(--accent-red);' : ''}">${window.IndianFormat.formatQty(closing)} ${m.unit}</span>
              <span class="inset-metric-sub">Min Level: ${window.IndianFormat.formatQty(m.minThreshold)} ${m.unit}</span>
            </div>
            <div class="inset-metric-box">
              <span class="inset-metric-label">Today's In / Out</span>
              <span class="inset-metric-val tabular" style="color:var(--accent-emerald);">+${window.IndianFormat.formatQty(m.receivedToday)}</span>
              <span class="inset-metric-sub tabular" style="color:var(--accent-amber);">-${window.IndianFormat.formatQty(m.consumedToday)} consumed</span>
            </div>
          </div>
          <div class="entity-card-footer">
            <button class="btn btn-secondary btn-sm" onclick="App.openMaterialTxnModal('Inward')">+ Inward</button>
            <button class="btn-orange-cta btn-sm" onclick="App.openMaterialTxnModal('Outward')">- Outward</button>
          </div>
        `;
        matCardsContainer.appendChild(card);
      });
    }

    // 2. Tabular Stock Register
    const stockTbody = document.getElementById('material-stock-tbody');
    if (stockTbody) {
      stockTbody.innerHTML = '';
      materials.forEach(m => {
        const closing = (m.openingStock + m.receivedToday) - m.consumedToday;
        const isLowStock = closing <= m.minThreshold;

        const tr = document.createElement('tr');
        if (isLowStock) tr.className = 'row-alert';

        const statusBadge = isLowStock
          ? `<span class="badge badge-low-stock">LOW STOCK (&le; ${m.minThreshold})</span>`
          : `<span class="badge badge-approved">ADEQUATE</span>`;

        tr.innerHTML = `
          <td style="font-weight: 600;">${m.name}</td>
          <td><span class="code-pill">${m.unit}</span></td>
          <td class="text-right tabular">${window.IndianFormat.formatQty(m.openingStock)}</td>
          <td class="text-right tabular" style="color: var(--accent-emerald); font-weight: 600;">+${window.IndianFormat.formatQty(m.receivedToday)}</td>
          <td class="text-right tabular" style="color: var(--accent-amber); font-weight: 600;">-${window.IndianFormat.formatQty(m.consumedToday)}</td>
          <td class="text-right tabular" style="font-weight: 700; font-size: 14px; ${isLowStock ? 'color: var(--accent-red);' : ''}">${window.IndianFormat.formatQty(closing)}</td>
          <td class="text-right tabular" style="color: var(--text-muted);">${window.IndianFormat.formatQty(m.minThreshold)}</td>
          <td class="text-center">${statusBadge}</td>
        `;
        stockTbody.appendChild(tr);
      });
    }

    // 3. Transactions Register
    const txns = db.data.transactions.filter(t => t.siteCode === project.code);
    const txnTbody = document.getElementById('material-txns-tbody');
    if (txnTbody) {
      txnTbody.innerHTML = '';
      if (txns.length === 0) {
        txnTbody.innerHTML = `<tr><td colspan="8" class="text-center" style="padding: 16px; color: var(--text-muted);">No material gate challans recorded today.</td></tr>`;
      } else {
        txns.forEach(t => {
          const tr = document.createElement('tr');
          const isEntryInward = t.type === 'Inward';
          const typeBadge = isEntryInward ? 'badge-approved' : 'badge-pending';
          tr.innerHTML = `
            <td class="tabular">${window.IndianFormat.formatDate(t.date)}</td>
            <td class="text-center"><span class="badge ${typeBadge}">${t.type}</span></td>
            <td style="font-weight: 600;">${t.materialName}</td>
            <td class="text-right tabular" style="font-weight: 700;">${isEntryInward ? '+' : '-'}${window.IndianFormat.formatQty(t.qty, t.unit)}</td>
            <td><span class="code-pill">${t.challanNo || '--'}</span></td>
            <td><span style="font-size: 12px; font-family: var(--font-mono);">${t.vehicleNo || '--'}</span></td>
            <td><span style="font-size: 12px;">${t.supplier || '--'}</span></td>
            <td><span style="font-size: 12px;">${t.receivedBy || '--'}</span></td>
          `;
          txnTbody.appendChild(tr);
        });
      }
    }
  }

  openMaterialTxnModal(type) {
    const db = window.SiteDB;
    const project = db.getActiveProject();
    const select = document.getElementById('mat-txn-item');
    select.innerHTML = '';

    const materials = db.data.materials.filter(m => m.siteCode === project.code);
    materials.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = `${m.name} (${m.unit})`;
      select.appendChild(opt);
    });

    document.getElementById('mat-txn-type').value = type;
    document.getElementById('mat-modal-title').textContent = type === 'Inward' 
      ? 'Record Material Inward (Supplier Gate Challan)' 
      : 'Record Material Outward (Site Consumption)';

    this.openModal('modal-material-txn');
  }

  handleSaveMaterialTxn(e) {
    e.preventDefault();
    const db = window.SiteDB;
    const project = db.getActiveProject();

    const type = document.getElementById('mat-txn-type').value;
    const matId = document.getElementById('mat-txn-item').value;
    const qty = Number(document.getElementById('mat-txn-qty').value) || 0;
    const challan = document.getElementById('mat-txn-challan').value.trim() || `CH-${Math.floor(1000 + Math.random() * 9000)}`;
    const vehicle = document.getElementById('mat-txn-vehicle').value.trim();
    const supplier = document.getElementById('mat-txn-supplier').value.trim();

    const mat = db.data.materials.find(m => m.id === matId);
    if (!mat) return;

    if (type === 'Inward') {
      mat.receivedToday += qty;
    } else {
      mat.consumedToday += qty;
    }

    const newTxn = {
      id: `TXN-${project.code}-${Date.now()}`,
      siteCode: project.code,
      date: '2026-11-27',
      type,
      materialId: mat.id,
      materialName: mat.name,
      qty,
      unit: mat.unit,
      challanNo: challan,
      vehicleNo: vehicle,
      supplier,
      receivedBy: db.currentUser.name
    };

    db.data.transactions.unshift(newTxn);
    db.saveData();

    this.closeModal('modal-material-txn');
    e.target.reset();
    this.renderCurrentScreen();
  }

  // =========================================================================
  // SCREEN 7: MACHINERY & EQUIPMENT
  // =========================================================================
  renderMachineryScreen() {
    const db = window.SiteDB;
    const project = db.getActiveProject();
    if (!project) return;

    const siteMachinery = db.data.machinery.filter(m => m.siteCode === project.code);

    // 1. 3-Column Fleet Cards
    const cardsContainer = document.getElementById('machinery-cards-container');
    if (cardsContainer) {
      cardsContainer.innerHTML = '';
      if (siteMachinery.length === 0) {
        cardsContainer.innerHTML = `<div style="grid-column: 1 / -1; padding: 24px; text-align: center; color: var(--text-muted); border: 1px dashed var(--border-medium); border-radius: 8px;">No machinery registered for this site yet. Click "+ Log Machinery" to add heavy equipment.</div>`;
      } else {
        siteMachinery.forEach(m => {
          const hours = Number(m.hoursRun) || 0;
          const rate = Number(m.hourlyRate) || 0;
          const totalCost = hours * rate;

          const card = document.createElement('div');
          card.className = 'entity-card';
          card.innerHTML = `
            <div class="entity-card-header">
              <span class="code-pill">${m.id}</span>
              <span class="badge ${m.status === 'Active' ? 'badge-approved' : 'badge-pending'}">${m.status}</span>
            </div>
            <div class="entity-title-block">
              <h3>${m.name}</h3>
              <p>Operator: <strong>${m.operator || 'Dedicated Driver'}</strong> &bull; ${m.purpose || 'Site Earthwork'}</p>
            </div>
            <div class="inset-metric-row">
              <div class="inset-metric-box">
                <span class="inset-metric-label">Hours Run Today</span>
                <span class="inset-metric-val tabular">${hours} hrs</span>
                <span class="inset-metric-sub">Diesel: ${m.fuelLitres || 0} Litres</span>
              </div>
              <div class="inset-metric-box">
                <span class="inset-metric-label">Rental Rate & Cost</span>
                <span class="inset-metric-val tabular">${window.IndianFormat.formatINRFull(rate)}/hr</span>
                <span class="inset-metric-sub tabular" style="color:var(--accent-orange); font-weight:700;">Day: ${window.IndianFormat.formatINRFull(totalCost)}</span>
              </div>
            </div>
            <div class="entity-card-footer">
              <span style="font-size:12px; color:var(--text-secondary);">Date: 27 Nov 2026</span>
              <button class="btn btn-secondary btn-sm" onclick="App.handleDeleteMachinery('${m.id}')">Delete</button>
            </div>
          `;
          cardsContainer.appendChild(card);
        });
      }
    }

    // 2. Tabular Log
    const machTbody = document.getElementById('machinery-log-tbody');
    if (machTbody) {
      machTbody.innerHTML = '';
      siteMachinery.forEach(m => {
        const hours = Number(m.hoursRun) || 0;
        const rate = Number(m.hourlyRate) || 0;
        const totalCost = hours * rate;

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td style="font-weight: 600;">${m.name}</td>
          <td class="text-center tabular">${hours} hrs</td>
          <td class="text-center tabular">${m.fuelLitres || 0} L</td>
          <td class="text-right tabular">${window.IndianFormat.formatINRFull(rate)}/hr</td>
          <td class="text-right tabular" style="font-weight: 700;">${window.IndianFormat.formatINRFull(totalCost)}</td>
          <td>${m.operator || '--'}</td>
          <td class="text-center"><span class="badge ${m.status === 'Active' ? 'badge-approved' : 'badge-pending'}">${m.status}</span></td>
          <td><small style="color:var(--text-muted);">${m.purpose || '--'}</small></td>
        `;
        machTbody.appendChild(tr);
      });
    }
  }

  handleSaveMachinery(e) {
    e.preventDefault();
    const db = window.SiteDB;
    const project = db.getActiveProject();

    const name = document.getElementById('mac-name').value;
    const hours = Number(document.getElementById('mac-hours').value) || 0;
    const fuel = Number(document.getElementById('mac-fuel').value) || 0;
    const rate = Number(document.getElementById('mac-rate').value) || 0;
    const operator = document.getElementById('mac-operator').value.trim();
    const status = document.getElementById('mac-status').value;
    const purpose = document.getElementById('mac-purpose').value.trim();

    const newMachine = {
      id: `MAC-${project.code}-${Date.now()}`,
      siteCode: project.code,
      date: '2026-11-27',
      name,
      hoursRun: hours,
      fuelLitres: fuel,
      hourlyRate: rate,
      operator,
      status,
      purpose
    };

    db.data.machinery.push(newMachine);
    db.saveData();

    this.closeModal('modal-log-machinery');
    e.target.reset();
    this.renderCurrentScreen();
  }

  handleDeleteMachinery(id) {
    const db = window.SiteDB;
    db.data.machinery = db.data.machinery.filter(m => m.id !== id);
    db.saveData();
    this.renderCurrentScreen();
  }

  // =========================================================================
  // SCREEN 8: TASKS & SNAG LIST
  // =========================================================================
  switchTasksSubTab(tabName) {
    this.tasksSubTab = tabName;
    const btnMilestones = document.getElementById('tab-btn-milestones');
    const btnSnags = document.getElementById('tab-btn-snags');
    const subMilestones = document.getElementById('subtab-milestones');
    const subSnags = document.getElementById('subtab-snags');

    if (tabName === 'milestones') {
      btnMilestones.classList.add('active');
      btnSnags.classList.remove('active');
      subMilestones.style.display = 'block';
      subSnags.style.display = 'none';
    } else {
      btnSnags.classList.add('active');
      btnMilestones.classList.remove('active');
      subSnags.style.display = 'block';
      subMilestones.style.display = 'none';
    }
  }

  renderTasks() {
    const db = window.SiteDB;
    const project = db.getActiveProject();
    if (!project) return;

    // Milestones
    const milestones = db.data.milestones.filter(m => m.siteCode === project.code);
    const msTbody = document.getElementById('milestones-tbody');
    if (msTbody) {
      msTbody.innerHTML = '';
      milestones.forEach(m => {
        const tr = document.createElement('tr');
        const isDone = m.actualPct === 100;
        const statusBadge = isDone 
          ? '<span class="badge badge-done">Completed</span>'
          : (m.actualPct > 0 ? '<span class="badge badge-ongoing">In Progress</span>' : '<span class="badge badge-mode">Pending</span>');

        tr.innerHTML = `
          <td style="font-weight: 600;">${m.phase}</td>
          <td class="text-center tabular">${m.targetDays || 30} Days</td>
          <td>
            <div style="display:flex; align-items:center; gap:8px;">
              <div class="progress-track" style="flex:1;">
                <div class="progress-fill-actual" style="width: ${m.actualPct}%;"></div>
              </div>
              <span class="tabular" style="font-size:12px; font-weight:700; width:35px;">${m.actualPct}%</span>
            </div>
          </td>
          <td class="text-center">${statusBadge}</td>
          <td class="text-center">
            ${isDone 
              ? '<button class="btn btn-secondary btn-sm" onclick="App.handleSetMilestonePct(\'' + m.id + '\', 50)">Reopen</button>'
              : '<button class="btn btn-emerald btn-sm" onclick="App.handleSetMilestonePct(\'' + m.id + '\', 100)">Mark Done</button>'}
          </td>
        `;
        msTbody.appendChild(tr);
      });
    }

    // Snags
    const snags = db.data.snags.filter(s => s.siteCode === project.code);
    const openSnagsCount = snags.filter(s => s.status !== 'Done').length;
    const countOpenEl = document.getElementById('count-open-snags');
    if (countOpenEl) countOpenEl.textContent = openSnagsCount;

    // 1. 3-Column Snags Cards
    const snagsCardsContainer = document.getElementById('snags-cards-container');
    if (snagsCardsContainer) {
      snagsCardsContainer.innerHTML = '';
      if (snags.length === 0) {
        snagsCardsContainer.innerHTML = `<div style="grid-column: 1 / -1; padding: 20px; text-align: center; color: var(--text-muted); border: 1px dashed var(--border-medium); border-radius: 8px;">No open site snags recorded. Site quality complies with specs.</div>`;
      } else {
        snags.forEach(s => {
          const isDone = s.status === 'Done';
          const prioBadgeClass = s.priority === 'Critical' ? 'badge-critical' : (s.priority === 'High' ? 'badge-pending' : 'badge-mode');
          const statusBadgeClass = isDone ? 'badge-approved' : (s.status === 'Ongoing' ? 'badge-pending' : 'badge-mode');

          const card = document.createElement('div');
          card.className = 'entity-card';
          card.innerHTML = `
            <div class="entity-card-header">
              <span class="code-pill">${s.id}</span>
              <div style="display:flex; gap:6px;">
                <span class="badge ${prioBadgeClass}">${s.priority}</span>
                <span class="badge ${statusBadgeClass}">${s.status}</span>
              </div>
            </div>
            <div class="entity-title-block">
              <h3>${s.title}</h3>
              <p>📍 Location: <strong>${s.location}</strong></p>
            </div>
            <div class="inset-metric-row">
              <div class="inset-metric-box">
                <span class="inset-metric-label">Assigned Contractor</span>
                <span class="inset-metric-val" style="font-size:13px;">${s.assignedTo}</span>
                <span class="inset-metric-sub">Reported: ${s.reportedAt}</span>
              </div>
              <div class="inset-metric-box">
                <span class="inset-metric-label">Action Plan</span>
                <span style="font-size:12px; color:var(--text-primary); line-height:1.4;">${s.actionPlan ? (s.actionPlan.length > 50 ? s.actionPlan.slice(0, 50) + '...' : s.actionPlan) : 'No plan logged'}</span>
              </div>
            </div>
            <div class="entity-card-footer">
              <span style="font-size:12px; color:var(--text-secondary);">${isDone ? 'Resolved' : 'Active Defect'}</span>
              <button class="btn btn-secondary btn-sm" onclick="App.handleCycleSnagStatus('${s.id}')">Toggle: ${isDone ? 'Reopen' : 'Advance'}</button>
            </div>
          `;
          snagsCardsContainer.appendChild(card);
        });
      }
    }

    // 2. Tabular Snags
    const snagsTbody = document.getElementById('snags-tbody');
    if (snagsTbody) {
      snagsTbody.innerHTML = '';
      if (snags.length === 0) {
        snagsTbody.innerHTML = `<tr><td colspan="7" class="text-center" style="padding: 20px; color: var(--text-muted);">No site snags logged. Site is 100% compliant.</td></tr>`;
      } else {
        snags.forEach(s => {
          const tr = document.createElement('tr');
          const prioBadge = s.priority === 'Critical' 
            ? '<span class="badge badge-critical">Critical</span>'
            : (s.priority === 'High' ? '<span class="badge badge-pending">High</span>' : '<span class="badge badge-mode">' + s.priority + '</span>');
          
          const statusBadge = s.status === 'Done'
            ? '<span class="badge badge-done">Resolved</span>'
            : (s.status === 'Ongoing' ? '<span class="badge badge-ongoing">Ongoing</span>' : '<span class="badge badge-pending">Pending</span>');

          tr.innerHTML = `
            <td><strong>${s.title}</strong></td>
            <td><span class="code-pill">${s.location}</span></td>
            <td class="text-center">${prioBadge}</td>
            <td><span style="font-size:12px;">${s.assignedTo}</span></td>
            <td><span style="font-size:12px; color:var(--text-secondary);">${s.actionPlan || '--'}</span></td>
            <td class="text-center">${statusBadge}</td>
            <td class="text-center">
              <button class="btn btn-secondary btn-sm" onclick="App.handleCycleSnagStatus('${s.id}')">Toggle Status</button>
            </td>
          `;
          snagsTbody.appendChild(tr);
        });
      }
    }
  }

  handleSetMilestonePct(id, pct) {
    const db = window.SiteDB;
    const m = db.data.milestones.find(item => item.id === id);
    if (!m) return;
    m.actualPct = pct;
    m.status = pct === 100 ? 'Done' : (pct > 0 ? 'Ongoing' : 'Pending');
    db.saveData();
    this.renderCurrentScreen();
  }

  handleCycleSnagStatus(id) {
    const db = window.SiteDB;
    const s = db.data.snags.find(item => item.id === id);
    if (!s) return;

    if (s.status === 'Pending') s.status = 'Ongoing';
    else if (s.status === 'Ongoing') s.status = 'Done';
    else s.status = 'Pending';

    db.saveData();
    this.renderCurrentScreen();
  }

  handleSaveSnag(e) {
    e.preventDefault();
    const db = window.SiteDB;
    const project = db.getActiveProject();

    const title = document.getElementById('snag-title').value.trim();
    const location = document.getElementById('snag-location').value.trim();
    const priority = document.getElementById('snag-priority').value;
    const assignedTo = document.getElementById('snag-assigned').value.trim();
    const actionPlan = document.getElementById('snag-action').value.trim();

    const newSnag = {
      id: `SNG-${project.code}-${Date.now()}`,
      siteCode: project.code,
      title,
      location,
      priority,
      assignedTo,
      status: 'Pending',
      reportedAt: '2026-11-27',
      actionPlan
    };

    db.data.snags.unshift(newSnag);
    db.saveData();

    this.closeModal('modal-add-snag');
    e.target.reset();
    this.renderCurrentScreen();
  }

  // =========================================================================
  // SCREEN 9: QUALITY & SAFETY
  // =========================================================================
  renderQualityScreen() {
    // Quality & safety screen is fully interactive with action triggers
    this.updateNavBadges();
  }

  // =========================================================================
  // SCREEN 10: REPORTS & EXPORT
  // =========================================================================
  renderReportsScreen() {
    // Reports screen is fully interactive with WhatsApp & Print triggers
    this.updateNavBadges();
  }

  // =========================================================================
  // ACTIONS: USER ROLE, NOTIFICATIONS, QUICK LAUNCHER, WHATSAPP, PRINT, BACKUP
  // =========================================================================
  openQuickActionModal() {
    const db = window.SiteDB;
    const project = db.getActiveProject();
    const siteCodeEl = document.getElementById('quick-action-site-code');
    if (siteCodeEl && project) {
      siteCodeEl.textContent = `${project.code} - ${project.name}`;
    }
    this.openModal('modal-quick-action');
  }

  openNotificationsModal() {
    const db = window.SiteDB;
    const project = db.getActiveProject();
    if (!project) return;

    const modalBody = document.getElementById('notifications-modal-body');
    if (!modalBody) return;

    const fin = db.getFinancialMetrics(project.code);
    const stockAlerts = db.getMaterialAlerts(project.code);
    const snags = db.getSnagMetrics(project.code);
    const criticalSnagItems = db.data.snags.filter(s => s.siteCode === project.code && s.priority === 'Critical' && s.status !== 'Done');

    let html = `<div style="display:flex; flex-direction:column; gap:12px;">`;

    if (criticalSnagItems.length > 0) {
      html += `
        <div style="background:var(--badge-red-bg); border:1px solid var(--badge-red-border); border-radius:8px; padding:12px;">
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
            <span class="badge badge-critical">CRITICAL HOLD</span>
            <strong style="color:var(--badge-red-text); font-size:13px;">${criticalSnagItems.length} Structural Snag(s) Need Immediate Rectification</strong>
          </div>
          ${criticalSnagItems.map(s => `
            <div style="font-size:12px; color:var(--text-primary); margin-top:4px; padding-left:8px; border-left:2px solid var(--badge-red-text);">
              <strong>${s.title}</strong> &bull; Location: ${s.location} &bull; Assigned: ${s.assignedTo}
            </div>
          `).join('')}
        </div>
      `;
    }

    if (stockAlerts.hasLowStock) {
      html += `
        <div style="background:var(--badge-amber-bg); border:1px solid var(--badge-amber-border); border-radius:8px; padding:12px;">
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
            <span class="badge badge-low-stock">INVENTORY ALERT</span>
            <strong style="color:var(--badge-amber-text); font-size:13px;">${stockAlerts.lowStockItems.length} Material(s) Below Minimum Re-Order Threshold</strong>
          </div>
          ${stockAlerts.lowStockItems.map(m => {
            const closing = (m.openingStock + m.receivedToday) - m.consumedToday;
            return `
              <div style="font-size:12px; color:var(--text-primary); margin-top:4px; padding-left:8px; border-left:2px solid var(--badge-amber-text);">
                <strong>${m.name}</strong>: Current <strong>${closing} ${m.unit}</strong> (Min: ${m.minThreshold} ${m.unit})
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    if (fin.pendingCount > 0) {
      const pendingExpenses = db.data.expenses.filter(e => e.siteCode === project.code && e.status !== 'Approved');
      html += `
        <div style="background:var(--bg-inset); border:1px solid var(--border-subtle); border-radius:8px; padding:12px;">
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
            <span class="badge badge-pending">APPROVAL PENDING</span>
            <strong style="color:var(--text-primary); font-size:13px;">${fin.pendingCount} Kharcha Voucher(s) Awaiting Sign-off</strong>
          </div>
          ${pendingExpenses.map(e => `
            <div style="font-size:12px; color:var(--text-secondary); margin-top:4px; padding-left:8px; border-left:2px solid var(--accent-orange);">
              <strong>${e.voucherNo || 'Voucher'}</strong>: ${e.item} &bull; <strong style="color:var(--accent-orange);">${window.IndianFormat.formatINRFull(e.amount)}</strong>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (criticalSnagItems.length === 0 && !stockAlerts.hasLowStock && fin.pendingCount === 0) {
      html += `
        <div style="text-align:center; padding:24px; color:var(--text-muted);">
          <div style="font-size:24px; margin-bottom:8px;">✅</div>
          <strong style="color:var(--text-primary); font-size:14px;">All Site Systems Green</strong>
          <p style="font-size:12px; margin-top:4px;">No critical snags, low material shortages, or unapproved vouchers for ${project.name} (${project.code}).</p>
        </div>
      `;
    }

    html += `</div>`;
    modalBody.innerHTML = html;
    this.openModal('modal-notifications');
  }

  handleSaveRole(e) {
    e.preventDefault();
    const db = window.SiteDB;
    const name = document.getElementById('user-input-name').value.trim();
    const role = document.getElementById('user-input-role').value;

    db.currentUser.name = name;
    db.currentUser.role = role;
    db.saveUser(db.currentUser);

    this.initHeader();
    this.closeModal('modal-role-switcher');
    this.renderCurrentScreen();
  }

  // WhatsApp Message Generator
  generateWhatsAppMessage() {
    const db = window.SiteDB;
    const project = db.getActiveProject();
    if (!project) return;

    const time = db.getTimelineMetrics(project);
    const fin = db.getFinancialMetrics(project.code);
    const workforce = db.getWorkforceMetrics(project.code);
    const stock = db.getMaterialAlerts(project.code);
    const dpr = db.data.dpr.find(d => d.siteCode === project.code);

    const message = 
`🏗️ *SITE TRACKER - DAILY SITE REPORT*
📍 *Site:* ${project.name} (${project.code}, ${project.location.split(',')[0]})
📅 *Date:* 27 Nov 2026 | Day ${time.elapsedDays} of ${time.totalDays} (${time.remainingDays} Days Left)

👷 *Today's Manpower:* ${workforce.totalHeadcount} Workers Total
💰 *Today's Kharcha:* ${window.IndianFormat.formatINRFull(fin.todayExpense)}
📊 *Total Spent:* ${window.IndianFormat.formatINR(fin.totalSpent)} / ${window.IndianFormat.formatINR(fin.sanctionedBudget)} (${fin.spentPct}% spent)
🧱 *Stock Alert:* ${stock.hasLowStock ? '⚠️ Low: ' + stock.lowStockItems.map(i => i.name.split(' ')[0]).join(', ') : '✅ Adequate stock'}
⚡ *Work Executed:* ${dpr ? dpr.workExecuted : 'Civil work in progress as per schedule.'}
🔍 *Inspection Remark:* ${dpr ? dpr.remarks : 'Ready for site inspection.'}

_Generated via Site Tracker - Har Site Ka Poora Hisab_`;

    document.getElementById('whatsapp-text-preview').textContent = message;
    
    // Direct link
    const encoded = encodeURIComponent(message);
    const linkEl = document.getElementById('whatsapp-direct-link');
    linkEl.href = `https://api.whatsapp.com/send?text=${encoded}`;

    this.openModal('modal-whatsapp');
  }

  copyWhatsAppText() {
    const text = document.getElementById('whatsapp-text-preview').textContent;
    navigator.clipboard.writeText(text).then(() => {
      const copyBtn = document.getElementById('copy-btn-text');
      copyBtn.textContent = 'Copied to Clipboard!';
      setTimeout(() => { copyBtn.textContent = 'Copy Text'; }, 2000);
    });
  }

  // Official Print Report Generator
  exportPrintReport() {
    const db = window.SiteDB;
    const project = db.getActiveProject();
    if (!project) return;

    const time = db.getTimelineMetrics(project);
    const fin = db.getFinancialMetrics(project.code);
    const workforce = db.getWorkforceMetrics(project.code);
    const materials = db.data.materials.filter(m => m.siteCode === project.code);
    const dpr = db.data.dpr.find(d => d.siteCode === project.code);

    // Populate Print Sheet
    document.getElementById('print-site-code').textContent = project.code;
    document.getElementById('print-date').textContent = window.IndianFormat.formatDate('2026-11-27');
    document.getElementById('print-proj-name').textContent = project.name;
    document.getElementById('print-proj-loc').textContent = project.location;
    document.getElementById('print-client').textContent = project.client;
    document.getElementById('print-timeline').textContent = `Day ${time.elapsedDays} of ${time.totalDays} (${time.remainingDays} Days Left)`;
    document.getElementById('print-budget').textContent = window.IndianFormat.formatINR(fin.sanctionedBudget);
    document.getElementById('print-spent').textContent = `${window.IndianFormat.formatINR(fin.totalSpent)} (${fin.spentPct}%)`;

    // Print Labour Tbody
    const pLabourTbody = document.getElementById('print-labour-tbody');
    pLabourTbody.innerHTML = '';
    workforce.roster.forEach(l => {
      const tr = document.createElement('tr');
      const payout = (l.headcount * l.dailyRate) + ((l.overtimeHours || 0) * (l.overtimeRate || 100));
      tr.innerHTML = `
        <td>${l.role}</td>
        <td class="text-center">${l.headcount}</td>
        <td class="text-right">${window.IndianFormat.formatINRFull(l.dailyRate)}</td>
        <td class="text-right">${window.IndianFormat.formatINRFull(payout)}</td>
        <td>${l.remarks || '--'}</td>
      `;
      pLabourTbody.appendChild(tr);
    });

    // Print Material Tbody
    const pMatTbody = document.getElementById('print-materials-tbody');
    pMatTbody.innerHTML = '';
    materials.forEach(m => {
      const closing = (m.openingStock + m.receivedToday) - m.consumedToday;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${m.name} (${m.unit})</td>
        <td>${window.IndianFormat.formatQty(m.openingStock)}</td>
        <td>+${window.IndianFormat.formatQty(m.receivedToday)}</td>
        <td>-${window.IndianFormat.formatQty(m.consumedToday)}</td>
        <td><strong>${window.IndianFormat.formatQty(closing)}</strong></td>
        <td>${closing <= m.minThreshold ? 'LOW STOCK ALERT' : 'Normal'}</td>
      `;
      pMatTbody.appendChild(tr);
    });

    if (dpr) {
      document.getElementById('print-execution-box').innerHTML = `
        <p><strong>Work Executed:</strong> ${dpr.workExecuted}</p>
        <p style="margin-top: 4px;"><strong>Weather &amp; Remarks:</strong> ${dpr.weather} &bull; ${dpr.remarks}</p>
      `;
    }

    // Trigger Print (triggers the light A4 stylesheet)
    window.print();
  }

  // Backup & Restore (JSON)
  exportBackupJSON() {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(window.SiteDB.data, null, 2));
    const a = document.createElement('a');
    a.setAttribute('href', dataStr);
    a.setAttribute('download', `SiteTracker_Backup_${window.SiteDB.currentUser.activeSiteCode}_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  importBackupJSON(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        if (!imported.projects || !imported.expenses) {
          throw new Error('Invalid Site Tracker backup format.');
        }
        window.SiteDB.saveData(imported);
        alert('Database restored successfully!');
        this.closeModal('modal-backup');
        this.initHeader();
        this.renderCurrentScreen();
      } catch (err) {
        alert('Failed to parse JSON backup: ' + err.message);
      }
    };
    reader.readAsText(file);
  }

  resetDatabase() {
    if (!confirm('Are you sure you want to reset to demo Indian site data? All current changes will be overwritten.')) return;
    window.SiteDB.resetToDefault();
    alert('Site Tracker database reset to demo data.');
    this.closeModal('modal-backup');
    this.initHeader();
    this.renderCurrentScreen();
  }

  // Modal helpers
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
  }

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
  }
}

// Instantiate App
window.addEventListener('DOMContentLoaded', () => {
  window.App = new SiteTrackerApp();
});
