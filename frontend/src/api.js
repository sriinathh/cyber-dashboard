const BASE = process.env.REACT_APP_API_URL || 'http://localhost:4000';

async function request(path, opts={}){
  const headers = opts.headers || {};
  const token = localStorage.getItem('cs_token');
  if(token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(BASE + path, { headers: { 'Content-Type':'application/json', ...headers }, ...opts });
  const data = await res.json().catch(()=>({ success:false }));
  if(!res.ok) throw data;
  return data;
}

export const login = (username,password) => request('/login', { method:'POST', body: JSON.stringify({ username, password }) });
export const verifyMfa = (mfaId, code) => request('/verify-mfa', { method:'POST', body: JSON.stringify({ mfaId, code }) });
export const verifyTotp = (username, token) => request('/verify-totp', { method:'POST', body: JSON.stringify({ username, token }) });
export const mfaSetup = (username, password) => request('/mfa/setup', { method: 'POST', body: JSON.stringify({ username, password }) });
export const mfaEnable = (username, password, secret, token) => request('/mfa/enable', { method: 'POST', body: JSON.stringify({ username, password, secret, token }) });
export const getProfile = () => request('/user/profile');
export const getStats = () => request('/stats');
export const getAlerts = () => request('/alerts');
export const getBlocked = () => request('/blocked-ips');
export const blockIp = (ip, reason) => request('/block-ip', { method:'POST', body: JSON.stringify({ ip, reason }) });
export const unblockIp = (ip) => request('/unblock-ip', { method:'POST', body: JSON.stringify({ ip }) });
export const toggleFirewall = () => request('/toggle-firewall', { method:'POST' });
export const resetAlerts = () => request('/reset-alerts', { method:'POST' });

export default { login, verifyMfa, verifyTotp, mfaSetup, mfaEnable, getProfile, getStats, getAlerts, getBlocked, blockIp, unblockIp, toggleFirewall, resetAlerts };
