const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const url = require("url");

const ROOT = __dirname;
const MAIN_NODE_MODULES = "C:/Users/Bernado ADIKPETO/Downloads/DeviBenin/node_modules";

function requireFallback(name) {
  if (process.env.VERCEL) throw new Error(`Module ${name} introuvable dans le bundle Vercel`);
  return require(path.join(MAIN_NODE_MODULES, name));
}

let PrismaClient;
try {
  ({ PrismaClient } = require("@prisma/client"));
} catch {
  ({ PrismaClient } = requireFallback("@prisma/client"));
}

let bcrypt;
try {
  bcrypt = require("bcryptjs");
} catch {
  try { bcrypt = requireFallback("bcryptjs"); } catch { bcrypt = null; }
}

let nodemailer;
try {
  nodemailer = require("nodemailer");
} catch {
  try { nodemailer = requireFallback("nodemailer"); } catch { nodemailer = null; }
}

function loadEnv() {
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const idx = trimmed.indexOf("=");
    const key = trimmed.slice(0, idx).trim();
    let value = trimmed.slice(idx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnv();

if (process.argv.includes("--hash-password")) {
  const password = process.argv[process.argv.indexOf("--hash-password") + 1] || "owner2026";
  const hash = bcrypt ? bcrypt.hashSync(password, 12) : createPasswordHash(password);
  console.log(hash);
  process.exit(0);
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL manquant dans .env");
  process.exit(1);
}

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(64).toString("hex");
const OWNER_EMAIL = (process.env.OWNER_EMAIL || "owner@nexapay.app").toLowerCase();
const OWNER_NAME = process.env.OWNER_NAME || "NexaPay Owner";
const OWNER_PASSWORD_HASH = process.env.OWNER_PASSWORD_HASH || "";
const OWNER_MFA_REQUIRED = String(process.env.OWNER_MFA_REQUIRED || "true") === "true";
const PORT = Number(process.env.DASHBOARD_PORT || 4455);

const ROLE_PERMISSIONS = {
  OWNER: ["*"],
  ADMIN: ["overview.read", "users.read", "users.create", "users.update", "users.suspend", "users.block", "plans.read", "plans.change", "credits.read", "credits.grant", "payments.read", "analytics.read", "messages.send", "employees.read", "employees.create", "employees.update", "audit.read"],
  FINANCE: ["overview.read", "users.read", "plans.read", "credits.read", "payments.read", "payments.export", "analytics.read", "audit.read"],
  SUPPORT: ["overview.read", "users.read", "users.update", "users.suspend", "messages.send", "analytics.read"],
  MARKETING: ["overview.read", "users.read", "plans.read", "plans.grant_trial", "credits.read", "credits.grant", "analytics.read", "messages.send"],
  RISK_COMPLIANCE: ["overview.read", "users.read", "users.suspend", "users.block", "analytics.read", "messages.send", "audit.read", "risk.read"],
  TECHOPS: ["overview.read", "users.read", "payments.read", "payments.retry_sync", "analytics.read", "audit.read", "system.read", "system.update"],
  VIEWER: ["overview.read", "users.read", "analytics.read"],
};

const PLAN_LIMITS = { FREE: 5, PRO: 999999, BUSINESS: 999999 };

function base64url(input) {
  return Buffer.from(input).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function signJwt(payload) {
  const header = { alg: "HS256", typ: "JWT" };
  const body = { ...payload, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12 };
  const data = `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(body))}`;
  const sig = crypto.createHmac("sha256", JWT_SECRET).update(data).digest("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  return `${data}.${sig}`;
}

function verifyJwt(token) {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = crypto.createHmac("sha256", JWT_SECRET).update(`${header}.${body}`).digest("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const payload = JSON.parse(Buffer.from(body.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
  return payload;
}

function createPasswordHash(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 32, "sha256").toString("hex");
  return `pbkdf2$${salt}$${hash}`;
}

async function verifyPassword(password, storedHash) {
  if (!storedHash || storedHash === "replace-with-secure-hash") return password === "owner2026";
  if (bcrypt && storedHash.startsWith("$2")) return bcrypt.compare(password, storedHash);
  if (storedHash.startsWith("pbkdf2$")) {
    const [, salt, hash] = storedHash.split("$");
    const next = crypto.pbkdf2Sync(password, salt, 120000, 32, "sha256").toString("hex");
    return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(next));
  }
  return storedHash === password;
}

async function initInternalTables() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS dashboard_employees (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      mfa_enabled BOOLEAN NOT NULL DEFAULT false,
      last_login_at TIMESTAMPTZ,
      created_by TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS dashboard_audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT,
      actor_name TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT,
      target_label TEXT,
      reason TEXT,
      result TEXT NOT NULL DEFAULT 'SUCCESS',
      metadata JSONB,
      ip TEXT,
      user_agent TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS dashboard_user_controls (
      user_id TEXT PRIMARY KEY,
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      risk TEXT NOT NULL DEFAULT 'LOW',
      note TEXT,
      updated_by TEXT,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS dashboard_messages (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      sender_id TEXT,
      sender_name TEXT NOT NULL,
      type TEXT NOT NULL,
      subject TEXT NOT NULL,
      body TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'SENT',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS dashboard_grants (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      value TEXT NOT NULL,
      end_at TIMESTAMPTZ,
      reason TEXT NOT NULL,
      granted_by TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

function sendJson(res, code, data) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => { body += chunk; if (body.length > 2_000_000) req.destroy(); });
    req.on("end", () => {
      if (!body) return resolve({});
      try { resolve(JSON.parse(body)); } catch (err) { reject(Object.assign(new Error("JSON invalide"), { status: 400 })); }
    });
    req.on("error", reject);
  });
}

function cookieOptions(maxAge) {
  const secure = process.env.VERCEL ? "; Secure" : "";
  return `HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure}`;
}

function authCookie(token, maxAge = 43200) {
  return `npd_token=${encodeURIComponent(token || "")}; ${cookieOptions(maxAge)}`;
}

function getToken(req) {
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ")) return auth.slice(7);
  const cookie = req.headers.cookie || "";
  const found = cookie.split(";").map(x => x.trim()).find(x => x.startsWith("npd_token="));
  return found ? decodeURIComponent(found.slice("npd_token=".length)) : "";
}

async function getEmployeeFromToken(req) {
  const payload = verifyJwt(getToken(req));
  if (!payload) return null;
  if (payload.type === "OWNER") {
    return { id: "owner", name: OWNER_NAME, email: OWNER_EMAIL, role: "OWNER", status: "ACTIVE", mfaEnabled: OWNER_MFA_REQUIRED };
  }
  const rows = await prisma.$queryRawUnsafe(`SELECT * FROM dashboard_employees WHERE id = $1 AND status = 'ACTIVE' LIMIT 1`, payload.sub);
  const e = rows[0];
  if (!e) return null;
  return { id: e.id, name: e.name, email: e.email, role: e.role, status: e.status, mfaEnabled: e.mfa_enabled };
}

function hasPermission(emp, permission) {
  const perms = ROLE_PERMISSIONS[emp.role] || [];
  return perms.includes("*") || perms.includes(permission);
}

async function requireAuth(req, res, permission) {
  const emp = await getEmployeeFromToken(req);
  if (!emp) {
    sendJson(res, 401, { message: "Non authentifie" });
    return null;
  }
  if (permission && !hasPermission(emp, permission)) {
    sendJson(res, 403, { message: "Permission insuffisante" });
    return null;
  }
  return emp;
}

async function audit(emp, action, targetType, targetId, targetLabel, reason, metadata = {}, result = "SUCCESS", req = null) {
  await prisma.$executeRawUnsafe(
    `INSERT INTO dashboard_audit_logs (id, actor_id, actor_name, actor_role, action, target_type, target_id, target_label, reason, result, metadata, ip, user_agent)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12,$13)`,
    `aud_${Date.now()}_${Math.random().toString(16).slice(2)}`,
    emp?.id || null,
    emp?.name || "System",
    emp?.role || "SYSTEM",
    action,
    targetType,
    targetId || null,
    targetLabel || null,
    reason || null,
    result,
    JSON.stringify(metadata || {}),
    req?.socket?.remoteAddress || null,
    req?.headers?.["user-agent"] || null,
  );
}

function publicEmployee(emp) {
  return {
    id: emp.id,
    name: emp.name,
    email: emp.email,
    role: emp.role,
    status: emp.status,
    mfa: Boolean(emp.mfaEnabled ?? emp.mfa_enabled),
    permissions: ROLE_PERMISSIONS[emp.role] || [],
  };
}

async function login(req, res) {
  const body = await readBody(req);
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (email === OWNER_EMAIL) {
    const ok = await verifyPassword(password, OWNER_PASSWORD_HASH);
    if (!ok) return sendJson(res, 401, { message: "Identifiants invalides" });
    const emp = { id: "owner", name: OWNER_NAME, email: OWNER_EMAIL, role: "OWNER", status: "ACTIVE", mfaEnabled: OWNER_MFA_REQUIRED };
    const token = signJwt({ sub: "owner", type: "OWNER", role: "OWNER" });
    await audit(emp, "auth.login", "internal_user", "owner", OWNER_EMAIL, "Connexion owner", {}, "SUCCESS", req);
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Set-Cookie": authCookie(token),
    });
    res.end(JSON.stringify({ token, employee: publicEmployee(emp), ownerPasswordNeedsHash: OWNER_PASSWORD_HASH === "replace-with-secure-hash" }));
    return;
  }
  const rows = await prisma.$queryRawUnsafe(`SELECT * FROM dashboard_employees WHERE lower(email) = lower($1) LIMIT 1`, email);
  const row = rows[0];
  if (!row || row.status !== "ACTIVE") return sendJson(res, 401, { message: "Identifiants invalides" });
  const ok = await verifyPassword(password, row.password_hash);
  if (!ok) return sendJson(res, 401, { message: "Identifiants invalides" });
  await prisma.$executeRawUnsafe(`UPDATE dashboard_employees SET last_login_at = now() WHERE id = $1`, row.id);
  const emp = { id: row.id, name: row.name, email: row.email, role: row.role, status: row.status, mfaEnabled: row.mfa_enabled };
  const token = signJwt({ sub: row.id, type: "EMPLOYEE", role: row.role });
  await audit(emp, "auth.login", "internal_user", row.id, row.email, "Connexion employe", {}, "SUCCESS", req);
  res.writeHead(200, {
    "Content-Type": "application/json; charset=utf-8",
    "Set-Cookie": authCookie(token),
  });
  res.end(JSON.stringify({ token, employee: publicEmployee(emp) }));
}

async function bootstrap(req, res) {
  const emp = await requireAuth(req, res, "overview.read");
  if (!emp) return;
  const [users, clients, quotes, payments, storePayments, stores, orders, messages, grants, auditRows, employees] = await Promise.all([
    prisma.user.findMany({ include: { clients: true, quotes: true, stores: true }, orderBy: { createdAt: "desc" } }),
    prisma.client.findMany({ include: { quotes: true } }),
    prisma.quote.findMany({ include: { client: true }, orderBy: { createdAt: "desc" } }),
    prisma.payment.findMany({ include: { quote: true }, orderBy: { createdAt: "desc" } }),
    prisma.storePayment.findMany({ include: { order: true }, orderBy: { createdAt: "desc" } }).catch(() => []),
    prisma.store.findMany({ include: { products: true, orders: true } }).catch(() => []),
    prisma.storeOrder.findMany({ include: { items: true, store: true } }).catch(() => []),
    prisma.$queryRawUnsafe(`SELECT * FROM dashboard_messages ORDER BY created_at DESC LIMIT 200`),
    prisma.$queryRawUnsafe(`SELECT * FROM dashboard_grants ORDER BY created_at DESC LIMIT 200`),
    prisma.$queryRawUnsafe(`SELECT * FROM dashboard_audit_logs ORDER BY created_at DESC LIMIT 300`),
    prisma.$queryRawUnsafe(`SELECT * FROM dashboard_employees ORDER BY created_at DESC`),
  ]);
  const controls = await prisma.$queryRawUnsafe(`SELECT * FROM dashboard_user_controls`);
  const controlMap = new Map(controls.map(c => [c.user_id, c]));
  const mappedUsers = users.map(user => {
    const control = controlMap.get(user.id);
    const quoteAmount = user.quotes.reduce((sum, q) => sum + Number(q.total || 0), 0);
    return {
      id: user.id,
      name: user.name,
      company: user.companyName || "",
      email: user.email,
      phone: user.phone || "",
      country: user.phoneCountry || "bj",
      plan: user.plan,
      planExpiresAt: user.planExpiresAt,
      status: control?.status || (user.isEmailVerified ? "ACTIVE" : "EMAIL_PENDING"),
      aiCredits: user.aiCredits || 0,
      createdAt: user.createdAt,
      lastActiveAt: user.updatedAt,
      clients: user.clients.length,
      quotes: user.quotes.length,
      quoteAmount,
      nexaRevenue: Math.round(quoteAmount * 0.03),
      store: user.stores.length > 0,
      source: user.authProvider || "email",
      risk: control?.risk || "LOW",
    };
  });
  const mappedClients = clients.map(client => ({
    id: client.id,
    userId: client.userId,
    name: client.name,
    country: client.phoneCountry || "bj",
    phone: client.phone || "",
    amount: client.quotes.reduce((sum, q) => sum + Number(q.total || 0), 0),
    quotes: client.quotes.length,
  }));
  const mappedQuotes = quotes.map(q => ({
    id: q.id,
    userId: q.userId,
    number: q.number,
    title: q.title,
    status: q.status,
    amount: Number(q.total || 0),
    createdAt: q.createdAt,
    paidAt: q.paidAt,
    clientCountry: q.client?.phoneCountry || "bj",
  }));
  const mappedPayments = [
    ...payments.map(p => ({
      id: p.id,
      userId: p.userId,
      type: "QUOTE_PAYMENT",
      gross: Number(p.grossAmount || 0),
      commission: Number(p.commission || 0),
      net: Number(p.netAmount || 0),
      status: p.status,
      country: mappedUsers.find(u => u.id === p.userId)?.country || "bj",
      ref: p.fedapayTxId || p.transferId || p.id,
      date: p.createdAt,
    })),
    ...storePayments.map(p => ({
      id: p.id,
      userId: p.userId,
      type: "STORE_PAYMENT",
      gross: Number(p.grossAmount || 0),
      commission: Number(p.commission || 0),
      net: Number(p.netAmount || 0),
      status: p.status,
      country: mappedUsers.find(u => u.id === p.userId)?.country || "bj",
      ref: p.fedapayTxId || p.transferId || p.id,
      date: p.createdAt,
    })),
  ];
  const mappedStores = stores.map(s => ({
    id: s.id,
    userId: s.userId,
    name: s.name,
    slug: s.slug,
    status: s.active ? "ONLINE" : "PAUSED",
    products: s.products.length,
    orders: s.orders.length,
    gross: s.orders.reduce((sum, o) => sum + Number(o.total || 0), 0),
    country: s.phoneCountry || s.momoCountry || "bj",
  }));
  const mappedOrders = orders.map(o => ({
    id: o.id,
    storeId: o.storeId,
    userId: o.userId,
    number: o.number,
    customer: o.customerName,
    customerCountry: o.customerPhoneCountry || "bj",
    total: Number(o.total || 0),
    status: o.status,
    date: o.createdAt,
  }));
  sendJson(res, 200, {
    employee: publicEmployee(emp),
    rolePermissions: ROLE_PERMISSIONS,
    users: mappedUsers,
    clients: mappedClients,
    quotes: mappedQuotes,
    payments: mappedPayments,
    stores: mappedStores,
    orders: mappedOrders,
    messages: messages.map(m => ({ id: m.id, userId: m.user_id, sender: m.sender_name, type: m.type, subject: m.subject, status: m.status, date: m.created_at })),
    grants: grants.map(g => ({ id: g.id, userId: g.user_id, type: g.type, value: g.value, endAt: g.end_at, reason: g.reason, by: g.granted_by, status: g.status })),
    audit: auditRows.map(a => ({ id: a.id, actor: a.actor_name, role: a.actor_role, action: a.action, target: a.target_label || a.target_id || a.target_type, result: a.result, reason: a.reason, date: a.created_at })),
    employees: employees.map(e => ({ id: e.id, name: e.name, email: e.email, role: e.role, status: e.status, mfa: e.mfa_enabled, lastLoginAt: e.last_login_at, createdAt: e.created_at })),
    events: [],
  });
}

async function createUser(req, res) {
  const emp = await requireAuth(req, res, "users.create");
  if (!emp) return;
  const body = await readBody(req);
  const password = body.password || crypto.randomBytes(8).toString("hex");
  const hashed = bcrypt ? await bcrypt.hash(password, 10) : createPasswordHash(password);
  const user = await prisma.user.create({
    data: {
      email: String(body.email).toLowerCase(),
      password: hashed,
      name: body.name,
      companyName: body.company || null,
      phone: body.phone || null,
      phoneCountry: body.country || "bj",
      plan: body.plan || "FREE",
      planExpiresAt: body.planExpiresAt ? new Date(body.planExpiresAt) : null,
      aiCredits: Number(body.aiCredits || 0),
      isEmailVerified: true,
      authProvider: "dashboard",
    },
  });
  await prisma.$executeRawUnsafe(`INSERT INTO dashboard_user_controls (user_id, status, risk, note, updated_by) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (user_id) DO UPDATE SET status = excluded.status, updated_at = now()`, user.id, body.status || "ACTIVE", "LOW", body.reason || "Creation dashboard", emp.id);
  await audit(emp, "users.create", "user", user.id, user.email, body.reason || "Creation dashboard", {}, "SUCCESS", req);
  sendJson(res, 201, { user, temporaryPassword: password });
}

async function changePlan(req, res, userId) {
  const emp = await requireAuth(req, res, "plans.change");
  if (!emp) return;
  const body = await readBody(req);
  const user = await prisma.user.update({
    where: { id: userId },
    data: { plan: body.plan, planExpiresAt: body.planExpiresAt ? new Date(body.planExpiresAt) : null },
  });
  await prisma.$executeRawUnsafe(`INSERT INTO dashboard_grants (id,user_id,type,value,end_at,reason,granted_by) VALUES ($1,$2,'PLAN',$3,$4,$5,$6)`, `grant_${Date.now()}`, userId, body.plan, body.planExpiresAt ? new Date(body.planExpiresAt) : null, body.reason || "Changement plan", emp.name);
  await audit(emp, "plans.change", "user", userId, user.email, body.reason || "Changement plan", { plan: body.plan }, "SUCCESS", req);
  sendJson(res, 200, { user });
}

async function grantCredits(req, res, userId) {
  const emp = await requireAuth(req, res, "credits.grant");
  if (!emp) return;
  const body = await readBody(req);
  const amount = Number(body.credits || body.amount || 0);
  const user = await prisma.user.update({ where: { id: userId }, data: { aiCredits: { increment: amount } } });
  await prisma.creditTransaction.create({
    data: { userId, amount, type: "purchase", description: body.reason || "Credit dashboard", balanceAfter: user.aiCredits },
  }).catch(() => null);
  await prisma.$executeRawUnsafe(`INSERT INTO dashboard_grants (id,user_id,type,value,reason,granted_by) VALUES ($1,$2,'CREDITS',$3,$4,$5)`, `grant_${Date.now()}`, userId, String(amount), body.reason || "Credits dashboard", emp.name);
  await audit(emp, "credits.grant", "user", userId, user.email, body.reason || "Credits dashboard", { amount }, "SUCCESS", req);
  sendJson(res, 200, { user });
}

async function changeUserStatus(req, res, userId) {
  const emp = await requireAuth(req, res, "users.suspend");
  if (!emp) return;
  const body = await readBody(req);
  const user = await prisma.user.findUnique({ where: { id: userId } });
  await prisma.$executeRawUnsafe(`INSERT INTO dashboard_user_controls (user_id,status,risk,note,updated_by) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (user_id) DO UPDATE SET status=$2, risk=$3, note=$4, updated_by=$5, updated_at=now()`, userId, body.status || "SUSPENDED", body.risk || "MEDIUM", body.reason || null, emp.id);
  await audit(emp, "users.status_change", "user", userId, user?.email || userId, body.reason || "Changement statut", { status: body.status }, "SUCCESS", req);
  sendJson(res, 200, { ok: true });
}


function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function sendDashboardEmail(to, subject, message) {
  if (!to) return { sent: false, reason: "missing-recipient" };
  if (!nodemailer) return { sent: false, reason: "nodemailer-unavailable" };
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return { sent: false, reason: "smtp-not-configured" };
  const text = String(message || "");
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    html: escapeHtml(text).replace(/\n/g, "<br>"),
    text,
  });
  return { sent: true };
}
async function createMessage(req, res) {
  const emp = await requireAuth(req, res, "messages.send");
  if (!emp) return;
  const body = await readBody(req);
  if (!body.userId) return sendJson(res, 400, { error: "Utilisateur requis pour envoyer un message." });
  const user = await prisma.user.findUnique({ where: { id: body.userId } });
  const id = `msg_${Date.now()}`;
  let emailResult = { sent: false, reason: "not-attempted" };
  try {
    emailResult = await sendDashboardEmail(user?.email, body.subject || "Message NexaPay", body.body || "");
  } catch (err) {
    emailResult = { sent: false, reason: err.message || "smtp-error" };
  }
  const status = emailResult.sent ? "SENT" : "FAILED";
  await prisma.$executeRawUnsafe(`INSERT INTO dashboard_messages (id,user_id,sender_id,sender_name,type,subject,body,status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`, id, body.userId || null, emp.id, emp.name, body.type || "SUPPORT", body.subject || "Message NexaPay", body.body || "", status);
  await audit(emp, "messages.send", "user", body.userId, user?.email || body.userId, body.subject || "Message NexaPay", { email: emailResult.sent ? "sent" : "failed", reason: emailResult.reason || null }, emailResult.sent ? "SUCCESS" : "FAILED", req);
  sendJson(res, 201, { id, email: emailResult });
}

async function createEmployee(req, res) {
  const emp = await requireAuth(req, res, "employees.create");
  if (!emp) return;
  const body = await readBody(req);
  const password = body.password || crypto.randomBytes(8).toString("hex");
  const hash = bcrypt ? await bcrypt.hash(password, 12) : createPasswordHash(password);
  const id = `emp_${Date.now()}`;
  await prisma.$executeRawUnsafe(`INSERT INTO dashboard_employees (id,name,email,password_hash,role,status,mfa_enabled,created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`, id, body.name, String(body.email).toLowerCase(), hash, body.role || "VIEWER", body.status || "ACTIVE", Boolean(body.mfa), emp.id);
  await audit(emp, "employees.create", "internal_user", id, body.email, "Invitation employe", { role: body.role }, "SUCCESS", req);
  sendJson(res, 201, { id, temporaryPassword: password });
}

async function updateEmployee(req, res, id) {
  const emp = await requireAuth(req, res, "employees.update");
  if (!emp) return;
  const body = await readBody(req);
  await prisma.$executeRawUnsafe(`UPDATE dashboard_employees SET role=$1,status=$2,updated_at=now() WHERE id=$3`, body.role, body.status, id);
  await audit(emp, "employees.update", "internal_user", id, id, "Modification employe", body, "SUCCESS", req);
  sendJson(res, 200, { ok: true });
}

async function routeApi(req, res, pathname) {
  if (req.method === "POST" && pathname === "/api/auth/login") return login(req, res);
  if (req.method === "POST" && pathname === "/api/auth/logout") {
    res.writeHead(200, { "Set-Cookie": authCookie("", 0), "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  if (req.method === "GET" && pathname === "/api/me") {
    const emp = await requireAuth(req, res);
    if (!emp) return;
    return sendJson(res, 200, { employee: publicEmployee(emp) });
  }
  if (req.method === "GET" && pathname === "/api/bootstrap") return bootstrap(req, res);
  if (req.method === "POST" && pathname === "/api/users") return createUser(req, res);
  const planMatch = pathname.match(/^\/api\/users\/([^/]+)\/plan$/);
  if (req.method === "POST" && planMatch) return changePlan(req, res, planMatch[1]);
  const creditsMatch = pathname.match(/^\/api\/users\/([^/]+)\/credits$/);
  if (req.method === "POST" && creditsMatch) return grantCredits(req, res, creditsMatch[1]);
  const statusMatch = pathname.match(/^\/api\/users\/([^/]+)\/status$/);
  if (req.method === "POST" && statusMatch) return changeUserStatus(req, res, statusMatch[1]);
  if (req.method === "POST" && pathname === "/api/messages") return createMessage(req, res);
  if (req.method === "POST" && pathname === "/api/employees") return createEmployee(req, res);
  const employeeMatch = pathname.match(/^\/api\/employees\/([^/]+)$/);
  if (req.method === "PATCH" && employeeMatch) return updateEmployee(req, res, employeeMatch[1]);
  sendJson(res, 404, { message: "Route API introuvable" });
}

function serveStatic(req, res, pathname) {
  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  let filePath = path.normalize(path.join(ROOT, requestedPath));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403); res.end("Forbidden"); return;
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    if (!path.extname(pathname)) {
      filePath = path.join(ROOT, "index.html");
    } else {
      res.writeHead(404); res.end("Not found"); return;
    }
  }
  const ext = path.extname(filePath).toLowerCase();
  const types = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".md": "text/markdown; charset=utf-8",
  };
  res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
}

let readyPromise;
function ensureReady() {
  if (!readyPromise) readyPromise = initInternalTables();
  return readyPromise;
}

async function handleRequest(req, res) {
  try {
    await ensureReady();
    const parsed = url.parse(req.url, true);
    const pathname = decodeURIComponent(parsed.pathname || "/");
    if (pathname.startsWith("/api/")) return routeApi(req, res, pathname);
    return serveStatic(req, res, pathname);
  } catch (err) {
    console.error(err);
    return sendJson(res, err.status || 500, { message: err.message || "Erreur serveur" });
  }
}

async function start() {
  const server = http.createServer(handleRequest);
  server.listen(PORT, "127.0.0.1", () => {
    console.log(`NexaPay Dashboard interne: http://127.0.0.1:${PORT}`);
  });
}

if (require.main === module) {
  start().catch(err => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { handleRequest };


