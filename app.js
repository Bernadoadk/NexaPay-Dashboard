(() => {

  const THEME_KEY = "nexapay_dashboard_theme";

  function themeChoice() {
    return localStorage.getItem(THEME_KEY) || "system";
  }

  function resolvedTheme() {
    const choice = themeChoice();
    if (choice === "system") return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    return choice;
  }

  function logoSrc() {
    return resolvedTheme() === "dark" ? "./assets/Logo-dark.png" : "./assets/Logo.png";
  }

  function applyTheme() {
    document.documentElement.dataset.theme = resolvedTheme();
    document.querySelectorAll("[data-logo]").forEach(img => { img.src = logoSrc(); });
  }

  function brandHtml() {
    return `<img class="brand-logo" data-logo src="${logoSrc()}" alt="NexaPay">`;
  }

  const schemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  schemeQuery.addEventListener("change", () => {
    if (themeChoice() === "system") {
      applyTheme();
      render();
    }
  });
  const OWNER = {
    email: "owner@nexapay.app",
    name: "NexaPay Owner",
    password: "owner2026",
  };

  const ROLE_LABELS = {
    OWNER: "Owner",
    ADMIN: "Admin",
    FINANCE: "Finance",
    SUPPORT: "Support",
    MARKETING: "Marketing",
    RISK_COMPLIANCE: "Risk & Compliance",
    TECHOPS: "TechOps",
    VIEWER: "Viewer",
  };

  const ROLE_PERMISSIONS = {
    OWNER: ["*"],
    ADMIN: ["overview.read", "users.read", "users.create", "users.update", "users.suspend", "users.block", "plans.read", "plans.change", "credits.read", "credits.grant", "payments.read", "analytics.read", "messages.send", "employees.read", "audit.read"],
    FINANCE: ["overview.read", "users.read", "plans.read", "credits.read", "payments.read", "payments.export", "analytics.read", "audit.read"],
    SUPPORT: ["overview.read", "users.read", "users.update", "users.suspend", "messages.send", "analytics.read"],
    MARKETING: ["overview.read", "users.read", "plans.read", "plans.grant_trial", "credits.read", "credits.grant", "analytics.read", "messages.send"],
    RISK_COMPLIANCE: ["overview.read", "users.read", "users.suspend", "users.block", "analytics.read", "messages.send", "audit.read", "risk.read"],
    TECHOPS: ["overview.read", "users.read", "payments.read", "payments.retry_sync", "analytics.read", "audit.read", "system.read", "system.update"],
    VIEWER: ["overview.read", "users.read", "analytics.read"],
  };

  const NAV = [
    ["overview", "Accueil", "overview.read", "home"],
    ["users", "Utilisateurs", "users.read", "users"],
    ["plans", "Plans & Credits", "plans.read", "spark"],
    ["payments", "Paiements", "payments.read", "wallet"],
    ["stores", "Boutiques & Commandes", "users.read", "store"],
    ["analytics", "Analytics", "analytics.read", "chart"],
    ["messages", "Messages & Alertes", "messages.send", "mail"],
    ["risk", "Risques & Conformite", "risk.read", "shield"],
    ["employees", "Employes & Roles", "employees.read", "briefcase"],
    ["audit", "Audit Logs", "audit.read", "clock"],
    ["system", "Systeme", "system.read", "server"],
    ["settings", "Parametres", "overview.read", "settings"],
  ];

  const countries = [
    { code: "bj", name: "Benin", dial: "+229" },
    { code: "ci", name: "Cote d'Ivoire", dial: "+225" },
    { code: "sn", name: "Senegal", dial: "+221" },
    { code: "tg", name: "Togo", dial: "+228" },
    { code: "gn", name: "Guinee", dial: "+224" },
    { code: "cm", name: "Cameroun", dial: "+237" },
  ];

  const seed = () => ({
    session: null,
    employees: [
      { id: "emp_owner", name: OWNER.name, email: OWNER.email, password: OWNER.password, role: "OWNER", status: "ACTIVE", mfa: true, lastLoginAt: "2026-07-02T08:30:00Z", createdAt: "2026-05-01T10:00:00Z" },
      { id: "emp_admin", name: "Awa Admin", email: "admin@nexapay.app", password: "admin2026", role: "ADMIN", status: "ACTIVE", mfa: true, lastLoginAt: "2026-07-02T07:20:00Z", createdAt: "2026-05-04T10:00:00Z" },
      { id: "emp_fin", name: "Marc Finance", email: "finance@nexapay.app", password: "finance2026", role: "FINANCE", status: "ACTIVE", mfa: true, lastLoginAt: "2026-07-01T17:10:00Z", createdAt: "2026-05-07T10:00:00Z" },
      { id: "emp_sup", name: "Sonia Support", email: "support@nexapay.app", password: "support2026", role: "SUPPORT", status: "ACTIVE", mfa: false, lastLoginAt: "2026-07-02T09:01:00Z", createdAt: "2026-05-12T10:00:00Z" },
      { id: "emp_mark", name: "Joel Marketing", email: "marketing@nexapay.app", password: "marketing2026", role: "MARKETING", status: "ACTIVE", mfa: false, lastLoginAt: "2026-06-30T12:00:00Z", createdAt: "2026-05-14T10:00:00Z" },
      { id: "emp_risk", name: "Nora Risk", email: "risk@nexapay.app", password: "risk2026", role: "RISK_COMPLIANCE", status: "ACTIVE", mfa: true, lastLoginAt: "2026-07-01T20:34:00Z", createdAt: "2026-05-18T10:00:00Z" },
      { id: "emp_tech", name: "Eric TechOps", email: "tech@nexapay.app", password: "tech2026", role: "TECHOPS", status: "ACTIVE", mfa: true, lastLoginAt: "2026-07-02T06:20:00Z", createdAt: "2026-05-22T10:00:00Z" },
      { id: "emp_view", name: "Auditeur Viewer", email: "viewer@nexapay.app", password: "viewer2026", role: "VIEWER", status: "ACTIVE", mfa: false, lastLoginAt: "2026-06-29T10:30:00Z", createdAt: "2026-06-02T10:00:00Z" },
    ],
    users: [
      { id: "u1", name: "Bernard Adikpeto", company: "Atelier Kora", email: "bernard@example.com", phone: "+22997010010", country: "bj", plan: "BUSINESS", planExpiresAt: "2026-10-30", status: "ACTIVE", aiCredits: 420, createdAt: "2026-05-10", lastActiveAt: "2026-07-02", clients: 36, quotes: 128, quoteAmount: 18450000, nexaRevenue: 553500, store: true, source: "organic", risk: "LOW" },
      { id: "u2", name: "Aicha Konate", company: "AK Design", email: "aicha@example.com", phone: "+2250702030405", country: "ci", plan: "PRO", planExpiresAt: "2026-08-12", status: "PROMO_ACTIVE", aiCredits: 180, createdAt: "2026-05-21", lastActiveAt: "2026-07-01", clients: 24, quotes: 74, quoteAmount: 9200000, nexaRevenue: 276000, store: true, source: "creator_campaign", risk: "LOW" },
      { id: "u3", name: "Moussa Diop", company: "Dakar Services", email: "moussa@example.com", phone: "+221771112233", country: "sn", plan: "FREE", planExpiresAt: null, status: "ACTIVE", aiCredits: 12, createdAt: "2026-06-02", lastActiveAt: "2026-06-30", clients: 11, quotes: 18, quoteAmount: 1180000, nexaRevenue: 35400, store: false, source: "whatsapp", risk: "MEDIUM" },
      { id: "u4", name: "Clarisse M.", company: "CM Shop", email: "clarisse@example.com", phone: "+237650112233", country: "cm", plan: "PRO", planExpiresAt: "2026-07-20", status: "SUSPENDED", aiCredits: 54, createdAt: "2026-06-11", lastActiveAt: "2026-06-25", clients: 16, quotes: 42, quoteAmount: 5100000, nexaRevenue: 153000, store: true, source: "facebook", risk: "HIGH" },
      { id: "u5", name: "Kossi Mensah", company: "Togo Pro", email: "kossi@example.com", phone: "+22890101010", country: "tg", plan: "BUSINESS", planExpiresAt: "2026-12-01", status: "ACTIVE", aiCredits: 760, createdAt: "2026-05-29", lastActiveAt: "2026-07-02", clients: 52, quotes: 210, quoteAmount: 28600000, nexaRevenue: 858000, store: true, source: "referral", risk: "LOW" },
      { id: "u6", name: "Fatou Barry", company: "Guinee Luxe", email: "fatou@example.com", phone: "+224622111333", country: "gn", plan: "FREE", planExpiresAt: null, status: "BLOCKED", aiCredits: 0, createdAt: "2026-06-18", lastActiveAt: "2026-06-19", clients: 3, quotes: 7, quoteAmount: 430000, nexaRevenue: 12900, store: false, source: "unknown", risk: "HIGH" },
    ],
    clients: [
      { id: "c1", userId: "u1", name: "Hotel Ganvie", country: "bj", phone: "+22997000001", amount: 4600000, quotes: 12 },
      { id: "c2", userId: "u1", name: "Maison Porto", country: "bj", phone: "+22997000002", amount: 2300000, quotes: 8 },
      { id: "c3", userId: "u2", name: "Abidjan Event", country: "ci", phone: "+22507000001", amount: 3400000, quotes: 9 },
      { id: "c4", userId: "u3", name: "Dakar School", country: "sn", phone: "+22177000001", amount: 620000, quotes: 4 },
      { id: "c5", userId: "u5", name: "Lome Market", country: "tg", phone: "+22890000001", amount: 7000000, quotes: 21 },
    ],
    quotes: [
      { id: "q1", userId: "u1", number: "DEV-2026-001", title: "Amenagement boutique", status: "PAID", amount: 2400000, createdAt: "2026-07-01", paidAt: "2026-07-01", clientCountry: "bj" },
      { id: "q2", userId: "u2", number: "DEV-2026-044", title: "Identite visuelle", status: "SENT", amount: 750000, createdAt: "2026-07-01", paidAt: null, clientCountry: "ci" },
      { id: "q3", userId: "u4", number: "DEV-2026-088", title: "Pack e-commerce", status: "OVERDUE", amount: 1250000, createdAt: "2026-06-20", paidAt: null, clientCountry: "cm" },
      { id: "q4", userId: "u5", number: "DEV-2026-120", title: "Lot equipements", status: "PAID", amount: 6200000, createdAt: "2026-06-28", paidAt: "2026-06-29", clientCountry: "tg" },
    ],
    payments: [
      { id: "p1", userId: "u1", type: "QUOTE_PAYMENT", gross: 2400000, commission: 72000, net: 2328000, status: "TRANSFERRED", country: "bj", ref: "fdp_1001", date: "2026-07-01" },
      { id: "p2", userId: "u5", type: "QUOTE_PAYMENT", gross: 6200000, commission: 186000, net: 6014000, status: "TRANSFERRED", country: "tg", ref: "fdp_1002", date: "2026-06-29" },
      { id: "p3", userId: "u2", type: "PLAN_PAYMENT", gross: 4900, commission: 4900, net: 0, status: "CONFIRMED", country: "ci", ref: "fdp_2001", date: "2026-06-26" },
      { id: "p4", userId: "u4", type: "STORE_PAYMENT", gross: 890000, commission: 44500, net: 845500, status: "FAILED", country: "cm", ref: "fdp_3001", date: "2026-06-24" },
    ],
    stores: [
      { id: "s1", userId: "u1", name: "Atelier Kora Store", slug: "atelier-kora", status: "ONLINE", products: 28, orders: 41, gross: 9800000, country: "bj" },
      { id: "s2", userId: "u2", name: "AK Design Shop", slug: "ak-design", status: "ONLINE", products: 14, orders: 18, gross: 3100000, country: "ci" },
      { id: "s3", userId: "u4", name: "CM Shop", slug: "cm-shop", status: "PAUSED", products: 33, orders: 9, gross: 890000, country: "cm" },
      { id: "s4", userId: "u5", name: "Togo Pro Store", slug: "togo-pro", status: "ONLINE", products: 48, orders: 66, gross: 14500000, country: "tg" },
    ],
    orders: [
      { id: "o1", storeId: "s1", userId: "u1", number: "CMD-001", customer: "Hotel Ganvie", customerCountry: "bj", total: 480000, status: "COMPLETED", date: "2026-07-01" },
      { id: "o2", storeId: "s2", userId: "u2", number: "CMD-033", customer: "Client Cocody", customerCountry: "ci", total: 230000, status: "PROCESSING", date: "2026-07-01" },
      { id: "o3", storeId: "s3", userId: "u4", number: "CMD-044", customer: "Client Douala", customerCountry: "cm", total: 890000, status: "PENDING_PAYMENT", date: "2026-06-24" },
    ],
    messages: [
      { id: "m1", userId: "u4", sender: "Sonia Support", type: "WARNING", subject: "Compte suspendu temporairement", status: "SENT", date: "2026-06-25" },
      { id: "m2", userId: "u2", sender: "Joel Marketing", type: "PROMO", subject: "Acces createur active", status: "SENT", date: "2026-06-20" },
    ],
    grants: [
      { id: "g1", userId: "u2", type: "PLAN", value: "PRO", endAt: "2026-08-12", reason: "Campagne createur", by: "Joel Marketing", status: "ACTIVE" },
      { id: "g2", userId: "u5", type: "CREDITS", value: "300", endAt: null, reason: "Support business", by: "NexaPay Owner", status: "ACTIVE" },
    ],
    audit: [
      { id: "a1", actor: "NexaPay Owner", role: "OWNER", action: "dashboard.bootstrap", target: "system", result: "SUCCESS", reason: "Initialisation", date: "2026-07-02T08:00:00Z" },
      { id: "a2", actor: "Sonia Support", role: "SUPPORT", action: "user.suspend", target: "clarisse@example.com", result: "SUCCESS", reason: "Verification support", date: "2026-06-25T10:10:00Z" },
      { id: "a3", actor: "Joel Marketing", role: "MARKETING", action: "plan.grant", target: "aicha@example.com", result: "SUCCESS", reason: "Campagne createur", date: "2026-06-20T15:42:00Z" },
    ],
    events: [
      { userId: "u1", event: "quote.created", path: "/quotes/new", country: "bj", date: "2026-07-02" },
      { userId: "u1", event: "store.order_created", path: "/store", country: "bj", date: "2026-07-02" },
      { userId: "u2", event: "ai.quote_generated", path: "/quotes/new", country: "ci", date: "2026-07-01" },
      { userId: "u5", event: "payment.confirmed", path: "/pay/success", country: "tg", date: "2026-06-29" },
    ],
  });

  const icons = {
    home: '<path d="M3 10.5 12 4l9 6.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.2 2.7-6 6-6s6 2.8 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.5c2.5.4 4.5 2.4 4.5 5"/>',
    chart: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 16V9"/><path d="M13 16V6"/><path d="M18 16v-4"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15v-5"/><path d="M21 9h-5a2 2 0 0 0 0 5h5z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    shield: '<path d="M12 3 20 6v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-5"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/><path d="M3 12h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    server: '<rect x="4" y="4" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/><path d="M8 7h.01M8 17h.01"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19 15a1.7 1.7 0 0 0 .2 1.9l.1.1-2.3 2.3-.1-.1A1.7 1.7 0 0 0 15 19a1.7 1.7 0 0 0-1 1.5V21h-4v-.5A1.7 1.7 0 0 0 9 19a1.7 1.7 0 0 0-1.9.2l-.1.1L4.7 17l.1-.1A1.7 1.7 0 0 0 5 15a1.7 1.7 0 0 0-1.5-1H3v-4h.5A1.7 1.7 0 0 0 5 9a1.7 1.7 0 0 0-.2-1.9L4.7 7 7 4.7l.1.1A1.7 1.7 0 0 0 9 5a1.7 1.7 0 0 0 1-1.5V3h4v.5A1.7 1.7 0 0 0 15 5a1.7 1.7 0 0 0 1.9-.2l.1-.1L19.3 7l-.1.1A1.7 1.7 0 0 0 19 9a1.7 1.7 0 0 0 1.5 1h.5v4h-.5A1.7 1.7 0 0 0 19 15z"/>',
    spark: '<path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>',
    store: '<path d="M4 10h16l-1-5H5z"/><path d="M6 10v10h12V10"/><path d="M9 20v-6h6v6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  };

  function pageFromPath() {
    const slug = location.pathname.replace(/^\/+|\/+$/g, "");
    return NAV.some(item => item[0] === slug) ? slug : "overview";
  }

  function pagePath(page) {
    return page === "overview" ? "/" : `/${page}`;
  }

  const state = {
    db: loadDb(),
    page: pageFromPath(),
    query: "",
    selectedUserId: null,
    selectedTab: "resume",
    sidebarOpen: false,
  };

  function loadDb() {
    const stored = localStorage.getItem("nexapay_dashboard_db");
    if (!stored) {
      const fresh = seed();
      localStorage.setItem("nexapay_dashboard_db", JSON.stringify(fresh));
      return fresh;
    }
    try { return JSON.parse(stored); } catch {
      const fresh = seed();
      localStorage.setItem("nexapay_dashboard_db", JSON.stringify(fresh));
      return fresh;
    }
  }

  function saveDb() {
    localStorage.setItem("nexapay_dashboard_db", JSON.stringify(state.db));
  }

  function apiToken() {
    return localStorage.getItem("nexapay_dashboard_token") || "";
  }

  async function api(path, options = {}) {
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    const token = apiToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(path, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Erreur API");
    return data;
  }

  function applyBootstrap(payload, employee, token) {
    state.db = {
      ...state.db,
      session: { employeeId: employee.id, employee, startedAt: new Date().toISOString() },
      employees: payload.employees || [],
      users: payload.users || [],
      clients: payload.clients || [],
      quotes: payload.quotes || [],
      payments: payload.payments || [],
      stores: payload.stores || [],
      orders: payload.orders || [],
      messages: payload.messages || [],
      grants: payload.grants || [],
      audit: payload.audit || [],
      events: payload.events || [],
    };
    if (!state.db.employees.some(e => e.id === employee.id)) state.db.employees.unshift(employee);
    if (token) localStorage.setItem("nexapay_dashboard_token", token);
    saveDb();
  }

  async function refreshFromApi() {
    try {
      const payload = await api("/api/bootstrap");
      applyBootstrap(payload, payload.employee || currentEmployee(), apiToken());
    } catch (err) {
      console.warn(err);
    }
  }

  async function apiPost(path, payload, method = "POST") {
    try {
      const result = await api(path, { method, body: JSON.stringify(payload || {}) });
      await refreshFromApi();
      return result;
    } catch (err) {
      toast(err.message || "Erreur API");
      throw err;
    }
  }

  function currentEmployee() {
    if (state.db.session?.employee) return state.db.session.employee;
    const id = state.db.session?.employeeId;
    return state.db.employees.find(e => e.id === id) || null;
  }

  function can(permission) {
    const emp = currentEmployee();
    if (!emp) return false;
    const perms = ROLE_PERMISSIONS[emp.role] || [];
    return perms.includes("*") || perms.includes(permission);
  }

  function icon(name) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.home}</svg>`;
  }

  function fmtXof(value) {
    return new Intl.NumberFormat("fr-FR").format(Math.round(value || 0)) + " F";
  }

  function dateFr(value) {
    if (!value) return "-";
    return new Date(value).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
  }

  function countryName(code) {
    return countries.find(c => c.code === code)?.name || code?.toUpperCase() || "-";
  }

  function statusBadge(status) {
    const map = {
      ACTIVE: ["Actif", "success"],
      PROMO_ACTIVE: ["Promo active", "info"],
      SUSPENDED: ["Suspendu", "warning"],
      BLOCKED: ["Bloque", "danger"],
      FREE: ["Free", "neutral"],
      PRO: ["Pro", "info"],
      BUSINESS: ["Business", "success"],
      PAID: ["Paye", "success"],
      SENT: ["Envoye", "info"],
      OVERDUE: ["En retard", "danger"],
      TRANSFERRED: ["Reverse", "success"],
      CONFIRMED: ["Confirme", "success"],
      FAILED: ["Echec", "danger"],
      ONLINE: ["En ligne", "success"],
      PAUSED: ["Pause", "warning"],
      COMPLETED: ["Terminee", "success"],
      PROCESSING: ["En cours", "info"],
      PENDING_PAYMENT: ["Paiement attendu", "warning"],
      INVITED: ["Invite", "info"],
      DISABLED: ["Desactive", "danger"],
    };
    const [label, tone] = map[status] || [status, "neutral"];
    return `<span class="badge ${tone}">${label}</span>`;
  }

  function toast(message) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function audit(action, target, reason, result = "SUCCESS") {
    const emp = currentEmployee();
    state.db.audit.unshift({
      id: "a" + Date.now(),
      actor: emp?.name || "System",
      role: emp?.role || "SYSTEM",
      action,
      target,
      result,
      reason,
      date: new Date().toISOString(),
    });
    saveDb();
  }

  function modal(title, body, actions = []) {
    const node = document.createElement("div");
    node.className = "modal-backdrop";
    node.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal-head">
          <h3>${title}</h3>
          <button class="btn btn-ghost btn-sm" data-close>Fermer</button>
        </div>
        <div class="modal-body">${body}</div>
        <div class="modal-actions">
          ${actions.map((a, i) => `<button class="btn ${a.className || ""}" data-action="${i}">${a.label}</button>`).join("")}
        </div>
      </div>`;
    document.body.appendChild(node);
    node.querySelector("[data-close]").onclick = () => node.remove();
    node.onclick = e => { if (e.target === node) node.remove(); };
    actions.forEach((a, i) => {
      node.querySelector(`[data-action="${i}"]`)?.addEventListener("click", () => a.onClick(node));
    });
    return node;
  }

  function setPage(page) {
    state.page = page;
    state.selectedUserId = null;
    history.pushState({ page }, "", pagePath(page));
    render();
  }

  window.addEventListener("popstate", () => {
    state.page = pageFromPath();
    state.selectedUserId = null;
    render();
  });

  function render() {
    const app = document.getElementById("app");
    if (!state.db.session) {
      app.innerHTML = renderLogin();
      bindLogin();
      return;
    }
    app.innerHTML = renderShell();
    bindShell();
  }

  function renderLogin() {
    const totalUsers = state.db.users.length;
    const revenue = state.db.users.reduce((s, u) => s + u.nexaRevenue, 0);
    const volume = state.db.users.reduce((s, u) => s + u.quoteAmount, 0);
    return `
      <main class="login-shell">
        <section class="login-visual">
          <div class="brand-lockup">${brandHtml()}</div>
          <div class="login-hero">
            <div class="eyebrow">Espace interne</div>
            <h1>Piloter l'activite NexaPay avec precision.</h1>
            <p>Gestion des utilisateurs, plans, credits IA, paiements, pays, commandes, alertes, employes et audit interne dans une interface coherente avec NexaPay.</p>
          </div>
          <div class="login-proof">
            <div class="proof-card"><strong>${totalUsers}</strong><span>utilisateurs demo</span></div>
            <div class="proof-card"><strong>${fmtXof(volume)}</strong><span>volume traite</span></div>
            <div class="proof-card"><strong>${fmtXof(revenue)}</strong><span>revenu NexaPay</span></div>
          </div>
        </section>
        <section class="login-panel">
          <form class="login-card" id="login-form">
            <div class="eyebrow">Connexion securisee</div>
            <h2>Acceder au dashboard</h2>
            <p>Le Owner est defini par configuration. Les autres comptes sont des employes avec roles et permissions.</p>
            <div class="grid">
              <div class="field"><label>Email</label><input class="input" name="email" value="${OWNER.email}" autocomplete="username"></div>
              <div class="field"><label>Mot de passe</label><input class="input" name="password" type="password" value="${OWNER.password}" autocomplete="current-password"></div>
              <button class="btn btn-primary" type="submit">Se connecter</button>
            </div>
            <div class="demo-list">
              <div>Owner: <code>owner@nexapay.app</code> / <code>owner2026</code></div>
              <div>Roles: admin, finance, support, marketing, risk, tech, viewer avec <code>@nexapay.app</code>.</div>
            </div>
          </form>
        </section>
      </main>`;
  }

  function bindLogin() {
    document.getElementById("login-form").addEventListener("submit", async e => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const email = String(form.get("email")).trim().toLowerCase();
      const password = String(form.get("password"));
      try {
        const login = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
        localStorage.setItem("nexapay_dashboard_token", login.token);
        const payload = await api("/api/bootstrap");
        applyBootstrap(payload, login.employee, login.token);
        if (login.ownerPasswordNeedsHash) toast("OWNER_PASSWORD_HASH utilise encore la valeur demo. Genere un hash avant production.");
        render();
      } catch (err) {
        toast(err.message || "Identifiants invalides.");
      }
    });
  }
  function renderShell() {
    const emp = currentEmployee();
    const pageMeta = NAV.find(n => n[0] === state.page) || NAV[0];
    return `
      <div class="app-shell">
        <aside class="sidebar ${state.sidebarOpen ? "open" : ""}">
          <div class="brand-lockup">${brandHtml()}</div>
          <nav class="nav">
            ${NAV.filter(n => can(n[2])).map(n => `
              <button data-page="${n[0]}" class="${state.page === n[0] ? "active" : ""}">
                ${icon(n[3])}<span>${n[1]}</span>
              </button>`).join("")}
          </nav>
          <div class="sidebar-footer">
            <div class="role-card">
              <strong>${emp.name}</strong>
              <span>${ROLE_LABELS[emp.role]} - ${emp.email}</span>
            </div>
            <button class="btn btn-ghost" id="reset-demo">Reinitialiser donnees demo</button>
            <button class="btn btn-danger" id="logout">Se deconnecter</button>
          </div>
        </aside>
        <main class="main">
          <header class="topbar">
            <button class="btn btn-ghost btn-sm" id="toggle-sidebar">${icon("menu")}</button>
            <div class="top-title">
              <h1>${pageMeta[1]}</h1>
              <p>${ROLE_LABELS[emp.role]} - acces selon permissions internes</p>
            </div>
            <label class="search">${icon("search")}<input id="global-search" placeholder="Rechercher utilisateur, pays, paiement..." value="${state.query}"></label>
            <select class="select theme-select" id="theme-select" title="Theme"><option value="system">Systeme</option><option value="light">Clair</option><option value="dark">Sombre</option></select>
            <button class="btn btn-primary" id="quick-action">Action rapide</button>
          </header>
          <section class="content">${renderPage()}</section>
        </main>
      </div>`;
  }

  function bindShell() {
    document.querySelectorAll("[data-page]").forEach(btn => btn.onclick = () => setPage(btn.dataset.page));
    document.getElementById("logout").onclick = () => {
      audit("auth.logout", currentEmployee()?.email || "-", "Deconnexion interne");
      api("/api/auth/logout", { method: "POST" }).catch(() => null);
      localStorage.removeItem("nexapay_dashboard_token");
      state.db.session = null;
      saveDb();
      render();
    };
    document.getElementById("reset-demo").onclick = () => {
      if (!confirm("Reinitialiser toutes les donnees demo ?")) return;
      state.db = seed();
      saveDb();
      render();
    };
    document.getElementById("toggle-sidebar").onclick = () => {
      state.sidebarOpen = !state.sidebarOpen;
      render();
    };
    document.getElementById("global-search").oninput = e => {
      state.query = e.target.value;
      render();
    };
    const themeSelect = document.getElementById("theme-select");
    if (themeSelect) {
      themeSelect.value = themeChoice();
      themeSelect.onchange = e => { localStorage.setItem(THEME_KEY, e.target.value); applyTheme(); render(); };
    }
    document.getElementById("quick-action").onclick = () => openQuickAction();
    bindPage();
  }

  function renderPage() {
    const accessMap = {
      overview: "overview.read", users: "users.read", plans: "plans.read", payments: "payments.read", stores: "users.read",
      analytics: "analytics.read", messages: "messages.send", risk: "risk.read", employees: "employees.read", audit: "audit.read",
      system: "system.read", settings: "overview.read",
    };
    if (!can(accessMap[state.page] || "overview.read")) return `<div class="permission-note">Acces refuse pour ce role.</div>`;
    if (state.selectedUserId) return renderUserDetail();
    const pages = {
      overview: renderOverview,
      users: renderUsers,
      plans: renderPlans,
      payments: renderPayments,
      stores: renderStores,
      analytics: renderAnalytics,
      messages: renderMessages,
      risk: renderRisk,
      employees: renderEmployees,
      audit: renderAudit,
      system: renderSystem,
      settings: renderSettings,
    };
    return (pages[state.page] || renderOverview)();
  }

  function filteredUsers() {
    const q = state.query.trim().toLowerCase();
    if (!q) return state.db.users;
    return state.db.users.filter(u => [u.name, u.company, u.email, u.phone, u.plan, u.status, countryName(u.country)].join(" ").toLowerCase().includes(q));
  }

  function renderOverview() {
    const users = state.db.users;
    const volume = users.reduce((s, u) => s + u.quoteAmount, 0);
    const revenue = users.reduce((s, u) => s + u.nexaRevenue, 0);
    const paidQuotes = state.db.quotes.filter(q => q.status === "PAID").length;
    const activeUsers = users.filter(u => ["ACTIVE", "PROMO_ACTIVE"].includes(u.status)).length;
    return `
      <div class="grid kpi-grid">
        ${kpi("Utilisateurs", users.length, `${activeUsers} actifs`)}
        ${kpi("Volume traite", fmtXof(volume), "devis et commandes")}
        ${kpi("Revenu NexaPay", fmtXof(revenue), "commissions estimees")}
        ${kpi("Devis payes", paidQuotes, `${state.db.quotes.length} devis suivis`)}
      </div>
      <div class="grid two-col" style="margin-top:14px">
        <div class="card card-pad">
          <div class="section-head"><div><h2>Repartition par pays</h2><p>Utilisateurs et clients par zone supportee.</p></div></div>
          ${barList(countryStats(users, "country"))}
        </div>
        <div class="card card-pad">
          <div class="section-head"><div><h2>Alertes prioritaires</h2><p>Elements qui demandent une action interne.</p></div></div>
          <div class="timeline">
            ${state.db.payments.filter(p => p.status === "FAILED").map(p => timeline("Paiement en echec", `${userName(p.userId)} - ${fmtXof(p.gross)}`, p.date)).join("")}
            ${state.db.users.filter(u => u.risk === "HIGH").map(u => timeline("Compte a risque", `${u.name} - ${countryName(u.country)}`, u.lastActiveAt)).join("")}
          </div>
        </div>
      </div>
      <div class="grid two-col" style="margin-top:14px">
        <div class="card card-pad">
          <div class="section-head"><div><h2>Funnel activation</h2><p>Parcours produit a surveiller.</p></div></div>
          ${funnel([["Inscrits", 100], ["Email verifie", 84], ["Premier client", 67], ["Premier devis", 52], ["Premier paiement", 31], ["Plan payant", 22]])}
        </div>
        <div class="card card-pad">
          <div class="section-head"><div><h2>Activite recente</h2><p>Derniers evenements produit.</p></div></div>
          <div class="timeline">${state.db.events.map(e => timeline(e.event, `${userName(e.userId)} - ${e.path}`, e.date)).join("")}</div>
        </div>
      </div>`;
  }

  function renderUsers() {
    return `
      <div class="toolbar">
        <div class="filters">
          <button class="btn btn-primary" id="add-user">Ajouter utilisateur</button>
          <button class="btn" id="export-users">Exporter</button>
        </div>
        <span class="muted small">${filteredUsers().length} utilisateur(s)</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Utilisateur</th><th>Pays</th><th>Plan</th><th>Statut</th><th>Clients</th><th>Devis</th><th>Volume</th><th>Revenu NexaPay</th><th>Actions</th></tr></thead>
          <tbody>${filteredUsers().map(u => `
            <tr>
              <td><strong>${u.name}</strong><div class="muted small">${u.company} - ${u.email}</div></td>
              <td>${countryName(u.country)}<div class="muted small mono">${u.phone}</div></td>
              <td>${statusBadge(u.plan)}<div class="muted small">${u.planExpiresAt ? "expire " + dateFr(u.planExpiresAt) : "sans expiration"}</div></td>
              <td>${statusBadge(u.status)}<div class="muted small">risque ${u.risk}</div></td>
              <td class="mono">${u.clients}</td>
              <td class="mono">${u.quotes}</td>
              <td class="mono">${fmtXof(u.quoteAmount)}</td>
              <td class="mono">${fmtXof(u.nexaRevenue)}</td>
              <td><button class="btn btn-sm" data-user="${u.id}">Ouvrir</button></td>
            </tr>`).join("")}</tbody>
        </table>
      </div>`;
  }

  function renderUserDetail() {
    const u = state.db.users.find(x => x.id === state.selectedUserId);
    if (!u) return `<div class="empty">Utilisateur introuvable</div>`;
    const tabs = ["resume", "profil", "activite", "clients", "devis", "paiements", "boutique", "plans", "messages", "audit"];
    return `
      <button class="btn btn-ghost" id="back-users">Retour utilisateurs</button>
      <div class="card card-pad" style="margin-top:10px">
        <div class="section-head">
          <div><h2>${u.name}</h2><p>${u.company} - ${u.email} - ${countryName(u.country)}</p></div>
          <div class="filters">
            ${can("plans.change") ? `<button class="btn" id="change-plan">Changer plan</button>` : ""}
            ${can("credits.grant") ? `<button class="btn" id="grant-credits">Ajouter credits</button>` : ""}
            ${can("messages.send") ? `<button class="btn" id="send-message">Envoyer message</button>` : ""}
            ${can("users.suspend") ? `<button class="btn btn-danger" id="suspend-user">Suspendre/Bloquer</button>` : ""}
          </div>
        </div>
        <div class="tabs">${tabs.map(t => `<button data-tab="${t}" class="${state.selectedTab === t ? "active" : ""}">${tabLabel(t)}</button>`).join("")}</div>
        ${renderUserTab(u)}
      </div>`;
  }

  function renderUserTab(u) {
    const userClients = state.db.clients.filter(c => c.userId === u.id);
    const userQuotes = state.db.quotes.filter(q => q.userId === u.id);
    const userPayments = state.db.payments.filter(p => p.userId === u.id);
    const userStore = state.db.stores.find(s => s.userId === u.id);
    if (state.selectedTab === "resume") {
      return `<div class="grid kpi-grid">
        ${kpi("Plan", u.plan, statusBadge(u.status))}
        ${kpi("Credits IA", u.aiCredits, "credits disponibles")}
        ${kpi("Volume", fmtXof(u.quoteAmount), `${u.quotes} devis`)}
        ${kpi("Revenu NexaPay", fmtXof(u.nexaRevenue), "commission estimee")}
      </div>`;
    }
    if (state.selectedTab === "profil") return infoGrid([["Nom", u.name], ["Entreprise", u.company], ["Email", u.email], ["Telephone", u.phone], ["Pays", countryName(u.country)], ["Source", u.source], ["Derniere activite", dateFr(u.lastActiveAt)], ["Creation", dateFr(u.createdAt)]]);
    if (state.selectedTab === "activite") return `<div class="timeline">${state.db.events.filter(e => e.userId === u.id).map(e => timeline(e.event, e.path, e.date)).join("") || empty("Aucune activite")}</div>`;
    if (state.selectedTab === "clients") return simpleTable(["Client", "Pays", "Telephone", "Devis", "Montant"], userClients.map(c => [c.name, countryName(c.country), c.phone, c.quotes, fmtXof(c.amount)]));
    if (state.selectedTab === "devis") return simpleTable(["Numero", "Titre", "Statut", "Montant", "Date"], userQuotes.map(q => [q.number, q.title, statusBadge(q.status), fmtXof(q.amount), dateFr(q.createdAt)]));
    if (state.selectedTab === "paiements") return simpleTable(["Type", "Brut", "Commission", "Net", "Statut", "Date"], userPayments.map(p => [p.type, fmtXof(p.gross), fmtXof(p.commission), fmtXof(p.net), statusBadge(p.status), dateFr(p.date)]));
    if (state.selectedTab === "boutique") return userStore ? infoGrid([["Boutique", userStore.name], ["Slug", userStore.slug], ["Statut", statusBadge(userStore.status)], ["Produits", userStore.products], ["Commandes", userStore.orders], ["Volume", fmtXof(userStore.gross)]]) : empty("Aucune boutique active");
    if (state.selectedTab === "plans") return simpleTable(["Type", "Valeur", "Expiration", "Raison", "Par", "Statut"], state.db.grants.filter(g => g.userId === u.id).map(g => [g.type, g.value, dateFr(g.endAt), g.reason, g.by, statusBadge(g.status)]));
    if (state.selectedTab === "messages") return simpleTable(["Type", "Objet", "Par", "Statut", "Date"], state.db.messages.filter(m => m.userId === u.id).map(m => [m.type, m.subject, m.sender, statusBadge(m.status), dateFr(m.date)]));
    if (state.selectedTab === "audit") return simpleTable(["Action", "Acteur", "Raison", "Date"], state.db.audit.filter(a => a.target.includes(u.email)).map(a => [a.action, a.actor, a.reason, dateFr(a.date)]));
    return "";
  }

  function renderPlans() {
    return `
      <div class="grid kpi-grid">
        ${kpi("Free", state.db.users.filter(u => u.plan === "FREE").length, "utilisateurs")}
        ${kpi("Pro", state.db.users.filter(u => u.plan === "PRO").length, "utilisateurs")}
        ${kpi("Business", state.db.users.filter(u => u.plan === "BUSINESS").length, "utilisateurs")}
        ${kpi("Credits IA", state.db.users.reduce((s,u) => s + u.aiCredits, 0), "credits actifs")}
      </div>
      <div class="card card-pad" style="margin-top:14px">
        <div class="section-head"><div><h2>Grants actifs</h2><p>Plans offerts, credits et campagnes internes.</p></div><button class="btn btn-primary" id="new-grant">Nouveau grant</button></div>
        ${simpleTable(["Utilisateur", "Type", "Valeur", "Expiration", "Raison", "Par", "Statut"], state.db.grants.map(g => [userName(g.userId), g.type, g.value, dateFr(g.endAt), g.reason, g.by, statusBadge(g.status)]))}
      </div>`;
  }

  function renderPayments() {
    const gross = state.db.payments.reduce((s,p) => s + p.gross, 0);
    const commission = state.db.payments.reduce((s,p) => s + p.commission, 0);
    const failed = state.db.payments.filter(p => p.status === "FAILED").length;
    return `
      <div class="grid kpi-grid">
        ${kpi("Volume traite", fmtXof(gross), "brut")}
        ${kpi("Revenu NexaPay", fmtXof(commission), "commission + achats")}
        ${kpi("Reversements", fmtXof(state.db.payments.reduce((s,p) => s + p.net, 0)), "net utilisateurs")}
        ${kpi("Echecs", failed, "a analyser")}
      </div>
      <div class="card card-pad" style="margin-top:14px">
        <div class="section-head"><div><h2>Transactions</h2><p>Distingue volume utilisateur, reversement et revenu NexaPay.</p></div><button class="btn" id="export-payments">Exporter</button></div>
        ${simpleTable(["Utilisateur", "Pays", "Type", "Brut", "Commission", "Net", "Statut", "Ref", "Date"], state.db.payments.map(p => [userName(p.userId), countryName(p.country), p.type, fmtXof(p.gross), fmtXof(p.commission), fmtXof(p.net), statusBadge(p.status), p.ref, dateFr(p.date)]))}
      </div>`;
  }

  function renderStores() {
    return `
      <div class="grid two-col">
        <div class="card card-pad">
          <div class="section-head"><div><h2>Boutiques</h2><p>Boutiques publiques et performance commerciale.</p></div></div>
          ${simpleTable(["Boutique", "Utilisateur", "Pays", "Statut", "Produits", "Commandes", "Volume"], state.db.stores.map(s => [s.name, userName(s.userId), countryName(s.country), statusBadge(s.status), s.products, s.orders, fmtXof(s.gross)]))}
        </div>
        <div class="card card-pad">
          <div class="section-head"><div><h2>Commandes</h2><p>Pays client et statut operationnel.</p></div></div>
          ${simpleTable(["Numero", "Client", "Pays client", "Total", "Statut", "Date"], state.db.orders.map(o => [o.number, o.customer, countryName(o.customerCountry), fmtXof(o.total), statusBadge(o.status), dateFr(o.date)]))}
        </div>
      </div>`;
  }

  function renderAnalytics() {
    return `
      <div class="grid two-col">
        <div class="card card-pad"><div class="section-head"><div><h2>Utilisateurs par pays</h2><p>Origine des marchands NexaPay.</p></div></div>${barList(countryStats(state.db.users, "country"))}</div>
        <div class="card card-pad"><div class="section-head"><div><h2>Clients finaux par pays</h2><p>Pays des clients des marchands.</p></div></div>${barList(countryStats(state.db.clients, "country"))}</div>
      </div>
      <div class="grid two-col" style="margin-top:14px">
        <div class="card card-pad"><div class="section-head"><div><h2>Fonctionnalites utilisees</h2><p>Evenements produit.</p></div></div>${barList(eventStats())}</div>
        <div class="card card-pad"><div class="section-head"><div><h2>Conversion</h2><p>Funnel complet.</p></div></div>${funnel([["Inscription", 100], ["Activation", 84], ["Premier devis", 52], ["Paiement", 31], ["Plan payant", 22]])}</div>
      </div>`;
  }

  function renderMessages() {
    return `
      <div class="grid two-col">
        <div class="card card-pad">
          <div class="section-head"><div><h2>Composer un message</h2><p>Email ou alerte interne utilisateur.</p></div></div>
          <div class="grid">
            <div class="field"><label>Utilisateur</label><select class="select" id="msg-user">${state.db.users.map(u => `<option value="${u.id}">${u.name} - ${u.email}</option>`).join("")}</select></div>
            <div class="field"><label>Type</label><select class="select" id="msg-type"><option>SUPPORT</option><option>WARNING</option><option>PROMO</option><option>COMPLIANCE</option></select></div>
            <div class="field"><label>Objet</label><input class="input" id="msg-subject" value="Information importante NexaPay"></div>
            <div class="field"><label>Message</label><textarea id="msg-body">Bonjour, nous vous contactons depuis l'equipe NexaPay.</textarea></div>
            <button class="btn btn-primary" id="send-msg">Envoyer et journaliser</button>
          </div>
        </div>
        <div class="card card-pad">
          <div class="section-head"><div><h2>Historique messages</h2><p>Emails et alertes envoyes.</p></div></div>
          ${simpleTable(["Utilisateur", "Type", "Objet", "Par", "Statut", "Date"], state.db.messages.map(m => [userName(m.userId), m.type, m.subject, m.sender, statusBadge(m.status), dateFr(m.date)]))}
        </div>
      </div>`;
  }

  function renderRisk() {
    const high = state.db.users.filter(u => u.risk === "HIGH" || ["SUSPENDED", "BLOCKED"].includes(u.status));
    return `
      <div class="card card-pad">
        <div class="section-head"><div><h2>Comptes a risque</h2><p>Comptes suspendus, bloques ou signales.</p></div></div>
        ${simpleTable(["Utilisateur", "Pays", "Statut", "Risque", "Derniere activite", "Action"], high.map(u => [u.name, countryName(u.country), statusBadge(u.status), u.risk, dateFr(u.lastActiveAt), `<button class="btn btn-sm" data-user="${u.id}">Ouvrir</button>`]))}
      </div>`;
  }

  function renderEmployees() {
    return `
      <div class="toolbar"><button class="btn btn-primary" id="add-employee">Inviter employe</button><span class="muted small">${state.db.employees.length} employe(s)</span></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Employe</th><th>Role</th><th>Statut</th><th>MFA</th><th>Derniere connexion</th><th>Actions</th></tr></thead>
        <tbody>${state.db.employees.map(e => `
          <tr><td><strong>${e.name}</strong><div class="muted small">${e.email}</div></td><td>${ROLE_LABELS[e.role]}</td><td>${statusBadge(e.status)}</td><td>${e.mfa ? "Actif" : "Non actif"}</td><td>${dateFr(e.lastLoginAt)}</td><td><button class="btn btn-sm" data-emp="${e.id}">Modifier</button></td></tr>`).join("")}</tbody>
      </table></div>`;
  }

  function renderAudit() {
    return `<div class="card card-pad"><div class="section-head"><div><h2>Audit logs</h2><p>Toutes les actions sensibles sont journalisees.</p></div><button class="btn" id="export-audit">Exporter</button></div>${simpleTable(["Date", "Acteur", "Role", "Action", "Cible", "Resultat", "Raison"], state.db.audit.map(a => [dateFr(a.date), a.actor, a.role, a.action, a.target, statusBadge(a.result), a.reason]))}</div>`;
  }

  function renderSystem() {
    return `
      <div class="grid kpi-grid">
        ${kpi("API", "OK", "latence 82 ms")}
        ${kpi("FedaPay", "OK", "webhooks actifs")}
        ${kpi("Emails", "OK", "SMTP configure")}
        ${kpi("Jobs", "3", "sync en attente")}
      </div>
      <div class="card card-pad" style="margin-top:14px">
        <div class="section-head"><div><h2>Operations systeme</h2><p>Actions techniques reservees Owner/TechOps.</p></div></div>
        <div class="filters"><button class="btn" id="test-email">Tester email</button><button class="btn" id="sync-fedapay">Relancer sync FedaPay</button><button class="btn btn-danger" id="maintenance">Maintenance</button></div>
      </div>`;
  }

  function renderSettings() {
    const emp = currentEmployee();
    return `<div class="card card-pad"><div class="section-head"><div><h2>Parametres personnels</h2><p>Profil interne, securite et preferences.</p></div></div>${infoGrid([["Nom", emp.name], ["Email", emp.email], ["Role", ROLE_LABELS[emp.role]], ["MFA", emp.mfa ? "Actif" : "Non actif"], ["Derniere connexion", dateFr(emp.lastLoginAt)], ["Theme interface", themeChoice()]])}</div>`;
  }

  function bindPage() {
    document.querySelectorAll("[data-user]").forEach(btn => btn.onclick = () => { state.selectedUserId = btn.dataset.user; state.selectedTab = "resume"; render(); });
    document.getElementById("back-users")?.addEventListener("click", () => { state.selectedUserId = null; render(); });
    document.querySelectorAll("[data-tab]").forEach(btn => btn.onclick = () => { state.selectedTab = btn.dataset.tab; render(); });
    document.getElementById("add-user")?.addEventListener("click", openAddUser);
    document.getElementById("change-plan")?.addEventListener("click", openChangePlan);
    document.getElementById("grant-credits")?.addEventListener("click", openGrantCredits);
    document.getElementById("send-message")?.addEventListener("click", openSendMessage);
    document.getElementById("suspend-user")?.addEventListener("click", openSuspendUser);
    document.getElementById("new-grant")?.addEventListener("click", openGrantModal);
    document.getElementById("send-msg")?.addEventListener("click", sendMessageFromPage);
    document.getElementById("add-employee")?.addEventListener("click", openAddEmployee);
    document.querySelectorAll("[data-emp]").forEach(btn => btn.onclick = () => openEditEmployee(btn.dataset.emp));
    ["export-users", "export-payments", "export-audit"].forEach(id => document.getElementById(id)?.addEventListener("click", () => { audit("export.create", id, "Export depuis dashboard"); toast("Export journalise. Le CSV sera branche a l'API."); }));
    ["test-email", "sync-fedapay", "maintenance"].forEach(id => document.getElementById(id)?.addEventListener("click", () => { audit("system." + id, "system", "Action technique"); toast("Action systeme journalisee."); }));
  }

  function openQuickAction() {
    modal("Action rapide", `
      <div class="grid">
        <button class="btn" id="qa-user">Ajouter utilisateur promo</button>
        <button class="btn" id="qa-employee">Inviter employe</button>
        <button class="btn" id="qa-message">Envoyer alerte</button>
      </div>`, []);
    setTimeout(() => {
      document.getElementById("qa-user")?.addEventListener("click", openAddUser);
      document.getElementById("qa-employee")?.addEventListener("click", openAddEmployee);
      document.getElementById("qa-message")?.addEventListener("click", openSendMessage);
    });
  }

  function openAddUser() {
    if (!can("users.create")) return toast("Permission insuffisante.");
    modal("Ajouter utilisateur NexaPay", userFormHtml(), [{ label: "Creer utilisateur", className: "btn-primary", onClick: node => {
      const data = readForm(node);
      const user = {
        id: "u" + Date.now(), name: data.name, company: data.company, email: data.email, phone: data.phone, country: data.country,
        plan: data.plan, planExpiresAt: data.planExpiresAt || null, status: data.plan === "FREE" ? "ACTIVE" : "PROMO_ACTIVE",
        aiCredits: Number(data.aiCredits || 0), createdAt: new Date().toISOString().slice(0,10), lastActiveAt: new Date().toISOString().slice(0,10),
        clients: 0, quotes: 0, quoteAmount: 0, nexaRevenue: 0, store: false, source: data.reason || "manual", risk: "LOW",
      };
      state.db.users.unshift(user);
      apiPost("/api/users", user).catch(() => null);
      audit("users.create", user.email, data.reason || "Creation manuelle");
      saveDb(); node.remove(); render(); toast("Utilisateur cree.");
    }}]);
  }

  function openChangePlan() {
    const u = state.db.users.find(x => x.id === state.selectedUserId);
    if (!u || !can("plans.change")) return toast("Permission insuffisante.");
    modal("Changer plan", `
      <div class="field"><label>Plan</label><select class="select" name="plan"><option>FREE</option><option>PRO</option><option>BUSINESS</option></select></div>
      <div class="field"><label>Expiration</label><input class="input" name="planExpiresAt" type="date" value="${u.planExpiresAt || ""}"></div>
      <div class="field"><label>Justification</label><textarea name="reason">Ajustement depuis dashboard interne.</textarea></div>`,
      [{ label: "Appliquer", className: "btn-primary", onClick: node => {
        const data = readForm(node); u.plan = data.plan; u.planExpiresAt = data.planExpiresAt || null;
        apiPost(`/api/users/${u.id}/plan`, { plan: data.plan, planExpiresAt: data.planExpiresAt || null, reason: data.reason }).catch(() => null);
        state.db.grants.unshift({ id: "g" + Date.now(), userId: u.id, type: "PLAN", value: data.plan, endAt: data.planExpiresAt || null, reason: data.reason, by: currentEmployee().name, status: "ACTIVE" });
        audit("plans.change", u.email, data.reason); saveDb(); node.remove(); render(); toast("Plan mis a jour.");
      }}]);
  }

  function openGrantCredits() {
    const u = state.db.users.find(x => x.id === state.selectedUserId);
    if (!u || !can("credits.grant")) return toast("Permission insuffisante.");
    modal("Ajouter credits IA", `
      <div class="field"><label>Credits</label><input class="input" name="credits" type="number" value="100"></div>
      <div class="field"><label>Justification</label><textarea name="reason">Credit offert depuis dashboard interne.</textarea></div>`,
      [{ label: "Ajouter", className: "btn-primary", onClick: node => {
        const data = readForm(node); u.aiCredits += Number(data.credits || 0);
        apiPost(`/api/users/${u.id}/credits`, { credits: Number(data.credits || 0), reason: data.reason }).catch(() => null);
        state.db.grants.unshift({ id: "g" + Date.now(), userId: u.id, type: "CREDITS", value: data.credits, endAt: null, reason: data.reason, by: currentEmployee().name, status: "ACTIVE" });
        audit("credits.grant", u.email, data.reason); saveDb(); node.remove(); render(); toast("Credits ajoutes.");
      }}]);
  }

  function openSendMessage() {
    const user = state.selectedUserId ? state.db.users.find(u => u.id === state.selectedUserId) : state.db.users[0];
    modal("Envoyer email / alerte", `
      <div class="field"><label>Utilisateur</label><select class="select" name="userId">${state.db.users.map(u => `<option value="${u.id}" ${u.id === user?.id ? "selected" : ""}>${u.name} - ${u.email}</option>`).join("")}</select></div>
      <div class="field"><label>Type</label><select class="select" name="type"><option>SUPPORT</option><option>WARNING</option><option>PROMO</option><option>COMPLIANCE</option></select></div>
      <div class="field"><label>Objet</label><input class="input" name="subject" value="Information NexaPay"></div>
      <div class="field"><label>Message</label><textarea name="body">Bonjour, nous vous contactons depuis NexaPay.</textarea></div>`,
      [{ label: "Envoyer", className: "btn-primary", onClick: node => {
        const data = readForm(node);
        const target = state.db.users.find(u => u.id === data.userId);
        apiPost("/api/messages", data).catch(() => null);
        state.db.messages.unshift({ id: "m" + Date.now(), userId: data.userId, sender: currentEmployee().name, type: data.type, subject: data.subject, status: "SENT", date: new Date().toISOString().slice(0,10) });
        audit("messages.send", target.email, data.subject); saveDb(); node.remove(); render(); toast("Message envoye et journalise.");
      }}]);
  }

  function openSuspendUser() {
    const u = state.db.users.find(x => x.id === state.selectedUserId);
    if (!u || !can("users.suspend")) return toast("Permission insuffisante.");
    modal("Suspendre ou bloquer", `
      <div class="field"><label>Nouveau statut</label><select class="select" name="status"><option>SUSPENDED</option><option>BLOCKED</option><option>ACTIVE</option></select></div>
      <div class="field"><label>Raison obligatoire</label><textarea name="reason">Verification interne NexaPay.</textarea></div>`,
      [{ label: "Confirmer", className: "btn-danger", onClick: node => {
        const data = readForm(node); u.status = data.status;
        apiPost(`/api/users/${u.id}/status`, { status: data.status, reason: data.reason }).catch(() => null);
        audit("users.status_change", u.email, data.reason); saveDb(); node.remove(); render(); toast("Statut utilisateur mis a jour.");
      }}]);
  }

  function openGrantModal() {
    modal("Nouveau grant plan / credits", `
      <div class="field"><label>Utilisateur</label><select class="select" name="userId">${state.db.users.map(u => `<option value="${u.id}">${u.name}</option>`).join("")}</select></div>
      <div class="field"><label>Type</label><select class="select" name="type"><option>PLAN</option><option>CREDITS</option></select></div>
      <div class="field"><label>Valeur</label><input class="input" name="value" value="PRO"></div>
      <div class="field"><label>Expiration</label><input class="input" name="endAt" type="date"></div>
      <div class="field"><label>Raison</label><textarea name="reason">Campagne ou support interne.</textarea></div>`,
      [{ label: "Creer grant", className: "btn-primary", onClick: node => {
        const d = readForm(node); const u = state.db.users.find(x => x.id === d.userId);
        state.db.grants.unshift({ id: "g" + Date.now(), userId: d.userId, type: d.type, value: d.value, endAt: d.endAt || null, reason: d.reason, by: currentEmployee().name, status: "ACTIVE" });
        if (d.type === "PLAN") u.plan = d.value;
        if (d.type === "CREDITS") u.aiCredits += Number(d.value || 0);
        audit("grant.create", u.email, d.reason); saveDb(); node.remove(); render(); toast("Grant cree.");
      }}]);
  }

  function sendMessageFromPage() {
    const userId = document.getElementById("msg-user").value;
    const target = state.db.users.find(u => u.id === userId);
    const msg = {
      id: "m" + Date.now(), userId, sender: currentEmployee().name, type: document.getElementById("msg-type").value,
      subject: document.getElementById("msg-subject").value, status: "SENT", date: new Date().toISOString().slice(0,10),
    };
    state.db.messages.unshift(msg);
    apiPost("/api/messages", { userId, type: msg.type, subject: msg.subject, body: document.getElementById("msg-body").value }).catch(() => null);
    audit("messages.send", target.email, msg.subject);
    saveDb(); render(); toast("Message envoye.");
  }

  function openAddEmployee() {
    if (!can("employees.create")) return toast("Permission insuffisante.");
    modal("Inviter employe", `
      <div class="field"><label>Nom</label><input class="input" name="name" value="Nouvel employe"></div>
      <div class="field"><label>Email</label><input class="input" name="email" value="employee@nexapay.app"></div>
      <div class="field"><label>Role</label><select class="select" name="role">${Object.keys(ROLE_LABELS).filter(r => r !== "OWNER").map(r => `<option>${r}</option>`).join("")}</select></div>
      <div class="field"><label>Mot de passe temporaire</label><input class="input" name="password" value="welcome2026"></div>`,
      [{ label: "Inviter", className: "btn-primary", onClick: node => {
        const d = readForm(node);
        state.db.employees.unshift({ id: "emp" + Date.now(), name: d.name, email: d.email, password: d.password, role: d.role, status: "INVITED", mfa: ["FINANCE","RISK_COMPLIANCE","TECHOPS"].includes(d.role), lastLoginAt: null, createdAt: new Date().toISOString() });
        apiPost("/api/employees", { name: d.name, email: d.email, password: d.password, role: d.role, status: "ACTIVE", mfa: ["FINANCE","RISK_COMPLIANCE","TECHOPS"].includes(d.role) }).catch(() => null);
        audit("employees.invite", d.email, "Invitation employe"); saveDb(); node.remove(); render(); toast("Employe invite.");
      }}]);
  }

  function openEditEmployee(id) {
    const emp = state.db.employees.find(e => e.id === id);
    if (!emp) return;
    if (!can("employees.update")) return toast("Permission insuffisante.");
    modal("Modifier employe", `
      <div class="field"><label>Role</label><select class="select" name="role">${Object.keys(ROLE_LABELS).map(r => `<option ${r === emp.role ? "selected" : ""}>${r}</option>`).join("")}</select></div>
      <div class="field"><label>Statut</label><select class="select" name="status"><option>ACTIVE</option><option>INVITED</option><option>DISABLED</option><option>LOCKED</option></select></div>`,
      [{ label: "Enregistrer", className: "btn-primary", onClick: node => {
        const d = readForm(node); emp.role = d.role; emp.status = d.status;
        apiPost(`/api/employees/${emp.id}`, { role: d.role, status: d.status }, "PATCH").catch(() => null);
        audit("employees.update", emp.email, "Modification employe"); saveDb(); node.remove(); render(); toast("Employe modifie.");
      }}]);
  }

  function userFormHtml() {
    return `
      <div class="field"><label>Nom</label><input class="input" name="name" value="Nouveau client"></div>
      <div class="field"><label>Entreprise</label><input class="input" name="company" value="Entreprise demo"></div>
      <div class="field"><label>Email</label><input class="input" name="email" value="client${Date.now()}@example.com"></div>
      <div class="field"><label>Telephone</label><input class="input" name="phone" value="+22997000000"></div>
      <div class="field"><label>Pays</label><select class="select" name="country">${countries.map(c => `<option value="${c.code}">${c.name} ${c.dial}</option>`).join("")}</select></div>
      <div class="field"><label>Plan initial</label><select class="select" name="plan"><option>FREE</option><option>PRO</option><option>BUSINESS</option></select></div>
      <div class="field"><label>Expiration plan offert</label><input class="input" name="planExpiresAt" type="date"></div>
      <div class="field"><label>Credits IA</label><input class="input" name="aiCredits" type="number" value="100"></div>
      <div class="field"><label>Raison / campagne</label><textarea name="reason">Creation manuelle depuis dashboard.</textarea></div>`;
  }

  function readForm(root) {
    const data = {};
    root.querySelectorAll("input, select, textarea").forEach(el => data[el.name || el.id] = el.value);
    return data;
  }

  function userName(id) { return state.db.users.find(u => u.id === id)?.name || "Utilisateur supprime"; }
  function tabLabel(t) {
    return { resume: "Resume", profil: "Profil", activite: "Activite", clients: "Clients", devis: "Devis", paiements: "Paiements", boutique: "Boutique", plans: "Plans & Credits", messages: "Messages", audit: "Audit" }[t] || t;
  }
  function kpi(label, value, hint) { return `<div class="card kpi"><span>${label}</span><strong>${value}</strong><small>${hint}</small></div>`; }
  function timeline(title, text, date) { return `<div class="timeline-item"><time>${dateFr(date)}</time><div class="timeline-body"><strong>${title}</strong><span>${text}</span></div></div>`; }
  function empty(text) { return `<div class="empty">${text}</div>`; }
  function infoGrid(items) { return `<div class="grid three-col">${items.map(([a,b]) => `<div class="card card-pad"><div class="muted small">${a}</div><strong>${b}</strong></div>`).join("")}</div>`; }
  function simpleTable(headers, rows) {
    if (!rows.length) return empty("Aucune donnee");
    return `<div class="table-wrap"><table><thead><tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function countryStats(list, key) {
    const map = {};
    list.forEach(item => map[countryName(item[key])] = (map[countryName(item[key])] || 0) + 1);
    return Object.entries(map).map(([label, value]) => ({ label, value }));
  }
  function eventStats() {
    const map = {};
    state.db.events.forEach(e => map[e.event] = (map[e.event] || 0) + 1);
    return Object.entries(map).map(([label, value]) => ({ label, value }));
  }
  function barList(items) {
    const max = Math.max(1, ...items.map(i => i.value));
    return `<div class="bar-list">${items.map(i => `<div class="bar-row"><span>${i.label}</span><div class="bar"><i style="width:${(i.value/max)*100}%"></i></div><strong>${i.value}</strong></div>`).join("")}</div>`;
  }
  function funnel(items) {
    return `<div class="funnel">${items.map(([label, value]) => `<div class="funnel-row"><span>${label}</span><div class="bar"><i style="width:${value}%"></i></div><strong>${value}%</strong></div>`).join("")}</div>`;
  }

  applyTheme();
  render();
})();


