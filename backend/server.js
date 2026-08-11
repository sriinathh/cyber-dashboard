// ================= IMPORTS =================
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const cors = require('cors');

// ================= APP SETUP =================
const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const PORT = 4000;
const JWT_SECRET = "cybershield_secret";

// ================= GLOBAL STATE =================
const state = {
  totalAttacks: 0,
  types: { ftp: 0, ssh: 0, portscan: 0 },
  alerts: [],
  blockedIPs: [],
  traffic: []
};

// ================= USERS =================
const users = {};
users["admin"] = {
  username: "admin",
  passwordHash: bcrypt.hashSync("adminpass", 8),
  roles: ["admin"]
};

// ================= HELPERS =================
function now() {
  return new Date().toISOString();
}

function detectType(line) {
  const l = line.toLowerCase();
  if (l.includes("ftp")) return "ftp";
  if (l.includes("ssh")) return "ssh";
  if (l.includes("scan")) return "portscan";
  return "unknown";
}

function extractIP(line) {
  const m = line.match(/(\d+\.\d+\.\d+\.\d+)/);
  return m ? m[0] : "0.0.0.0";
}

function severity(type) {
  if (type === "ftp") return "medium";
  if (type === "ssh") return "high";
  if (type === "portscan") return "low";
  return "low";
}

// ================= ALERT CORE =================
function pushAlert(line) {
  const type = detectType(line);
  const ip = extractIP(line);

  const alert = {
    message: line,
    type,
    ip,
    severity: severity(type),
    time: now()
  };

  state.totalAttacks++;
  if (state.types[type] !== undefined) state.types[type]++;

  state.alerts.unshift(alert);
  if (state.alerts.length > 200) state.alerts.pop();

  // emit everywhere
  io.emit("alert", alert);
  io.emit("new_alert", alert);
  io.emit("terminal", `${alert.time} ${alert.message}`);
}

// ================= ROUTES =================

// 🔥 MAIN: RECEIVE ALERTS FROM KALI
app.post("/alert", (req, res) => {
  const incoming = req.body;

  if (!incoming) {
    return res.status(400).json({ success: false });
  }

  const msg = incoming.message || JSON.stringify(incoming);

  console.log("🔥 ALERT FROM KALI:", msg);

  pushAlert(msg);

  return res.json({ success: true });
});

// ================ TOTP / MFA Endpoints ================
// Provisioning: return otpauth URL / QR code and secret (do not save until enabled)
app.post('/mfa/setup', (req, res) => {
  const { username, password } = req.body || {};
  if(!username || !password) return res.status(400).json({ success:false, message:'username+password required' });
  const user = users[username];
  if(!user || !bcrypt.compareSync(password, user.passwordHash)) return res.status(401).json({ success:false, message:'invalid credentials' });
  const secret = speakeasy.generateSecret({ name: `CyberShield (${username})` });
  QRCode.toDataURL(secret.otpauth_url, (err, dataUrl)=>{
    if(err) return res.status(500).json({ success:false, message:'qr error' });
    return res.json({ success:true, secret: secret.base32, otpauth_url: secret.otpauth_url, qrDataURL: dataUrl });
  });
});

// Enable TOTP: client provides secret and a current token to verify ownership
app.post('/mfa/enable', (req, res) => {
  const { username, password, secret, token } = req.body || {};
  if(!username || !password || !secret || !token) return res.status(400).json({ success:false, message:'missing params' });
  const user = users[username];
  if(!user || !bcrypt.compareSync(password, user.passwordHash)) return res.status(401).json({ success:false, message:'invalid credentials' });
  const ok = speakeasy.totp.verify({ secret, encoding: 'base32', token, window: 1 });
  if(!ok) return res.status(400).json({ success:false, message:'invalid token' });
  user.totp = { secret };
  return res.json({ success:true, message:'mfa enabled' });
});

// Verify TOTP and return JWT
app.post('/verify-totp', (req, res) => {
  const { username, token } = req.body || {};
  if(!username || !token) return res.status(400).json({ success:false, message:'missing params' });
  const user = users[username];
  if(!user || !user.totp) return res.status(400).json({ success:false, message:'mfa not enabled' });
  const ok = speakeasy.totp.verify({ secret: user.totp.secret, encoding: 'base32', token, window: 1 });
  if(!ok) return res.status(401).json({ success:false, message:'invalid token' });
  const tokenStr = signToken(user);
  return res.json({ success:true, token: tokenStr });
});

// stats
app.get("/stats", (req, res) => {
  let risk = "Low";
  if (state.totalAttacks > 30) risk = "High";
  else if (state.totalAttacks > 10) risk = "Medium";

  res.json({
    success: true,
    stats: {
      totalAttacks: state.totalAttacks,
      types: state.types,
      blockedIPs: state.blockedIPs.length,
      risk
    }
  });
});

// alerts
app.get("/alerts", (req, res) => {
  res.json({ success: true, alerts: state.alerts });
});

// block IP
app.post("/block-ip", (req, res) => {
  const { ip } = req.body;
  if (!ip) return res.status(400).json({ success: false });

  state.blockedIPs.unshift({ ip, time: now() });

  io.emit("blocked", { ip });
  io.emit("terminal", `IP BLOCKED: ${ip}`);

  res.json({ success: true });
});

// ================= AUTH =================
function signToken(user) {
  return jwt.sign({ username: user.username }, JWT_SECRET, { expiresIn: "12h" });
}

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const user = users[username];
  if (!user) return res.status(401).json({ success: false });

  if (!bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ success: false });
  }

  // If user has TOTP enabled, require TOTP verification before issuing JWT
  if(user.totp && user.totp.secret){
    return res.json({ success: true, requireTotp: true, message: 'TOTP required' });
  }

  // If user does not have TOTP configured, require setup before issuing JWT
  // This forces users to provision TOTP via the Setup flow in the UI.
  return res.json({ success: true, needTotpSetup: true, message: 'TOTP setup required' });
});

// ================= SOCKET =================
io.on("connection", (socket) => {
  console.log("client connected", socket.id);

  socket.emit("init", {
    alerts: state.alerts,
    stats: { totalAttacks: state.totalAttacks, types: state.types, blockedIPsCount: state.blockedIPs.length, firewallMode: state.firewallMode },
    blocked: state.blockedIPs,
    traffic: state.traffic
  });
});

// ================= START =================
server.listen(PORT, () => {
  console.log(`🚀 CyberShield running on http://localhost:${PORT}`);
});

// Unblock IP
app.post('/unblock-ip', (req, res) => {
  const { ip } = req.body || {};
  if(!ip) return res.status(400).json({ success:false, message:'ip required' });
  state.blockedIPs = state.blockedIPs.filter(b=>b.ip !== ip);
  io.emit('blocked', { ip, action: 'unblocked', time: now() });
  io.emit('terminal', `${now()} IP ${ip} unblocked via control panel`);
  return res.json({ success:true, blocked: state.blockedIPs });
});

// Toggle firewall mode
app.post('/toggle-firewall', (req, res) => {
  state.firewallMode = !state.firewallMode;
  io.emit('firewall', { mode: state.firewallMode });
  io.emit('terminal', `${now()} Firewall mode set to ${state.firewallMode}`);
  return res.json({ success:true, firewallMode: state.firewallMode });
});

// Reset/clear alerts
app.post('/reset-alerts', (req, res) => {
  state.alerts = [];
  io.emit('alerts-cleared');
  io.emit('terminal', `${now()} Alerts cleared by control panel`);
  return res.json({ success:true });
});

// Return user profile (simple token-based)
function authenticateJWT(req){
  const auth = req.headers.authorization || '';
  if(!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.split(' ')[1];
  try{ const payload = jwt.verify(token, JWT_SECRET); return payload; }catch(e){ return null; }
}

app.get('/user/profile', (req, res) => {
  const payload = authenticateJWT(req);
  if(!payload) return res.status(401).json({ success:false, message:'no token' });
  const user = users[payload.username];
  if(!user) return res.status(404).json({ success:false, message:'user not found' });
  return res.json({ success:true, user: { username: user.username, roles: user.roles || [], totpEnabled: !!user.totp, email: user.email || null, mobileNumber: user.mobileNumber || null } });
});