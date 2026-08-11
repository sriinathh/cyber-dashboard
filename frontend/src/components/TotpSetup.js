import React, { useState } from 'react';
import api from '../api';

export default function TotpSetup({ username: initialUser = '', password: initialPass = '', onDone }){
  const [username, setUsername] = useState(initialUser);
  const [password, setPassword] = useState(initialPass);
  const [qr, setQr] = useState(null);
  const [secret, setSecret] = useState('');
  const [token, setToken] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const doSetup = async ()=>{
    setMsg(''); setQr(null); setSecret('');
    try{
      setLoading(true);
      const res = await api.mfaSetup(username, password);
      if(res && res.qrDataURL){ setQr(res.qrDataURL); setSecret(res.secret); setMsg('Scan the QR with Google Authenticator or Authy'); }
      else setMsg('Setup response missing QR');
    }catch(e){ setMsg(e.message || 'Setup failed'); }
    setLoading(false);
  };

  const doEnable = async ()=>{
    setMsg('');
    try{
      setLoading(true);
      const res = await api.mfaEnable(username, password, secret, token);
      if(res && res.success){
        setMsg('TOTP enabled. You can now use the code to login.');
        if(onDone) onDone();
      }else setMsg(res.message || 'Enable failed');
    }catch(e){ setMsg(e.message || 'Enable error'); }
    setLoading(false);
  };

  const getJwt = async ()=>{
    setMsg('');
    try{
      setLoading(true);
      const r = await api.verifyTotp(username, token);
      if(r && r.token){ localStorage.setItem('cs_token', r.token); setMsg('JWT acquired and saved to localStorage.cs_token'); if(onDone) onDone(r.token); }
      else setMsg(r.message || 'verify-totp failed');
    }catch(e){ setMsg(e.message || 'verify error'); }
    setLoading(false);
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 rounded-xl glass neon-border">
      <h3 className="text-xl font-bold neon">TOTP Provisioning</h3>
      <div className="mt-3 space-y-2">
        <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="username" className="w-full p-2 rounded bg-black/40 text-white" />
        <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="password" type="password" className="w-full p-2 rounded bg-black/40 text-white" />
        <div className="flex gap-2">
          <button onClick={doSetup} disabled={loading} className="flex-1 py-2 rounded bg-cyan-600/80">Get QR</button>
        </div>
        {qr && (
          <div className="mt-2 p-3 rounded bg-black/30">
            <div className="text-sm text-gray-300 mb-2">Scan this QR in Google Authenticator / Authy</div>
            <img src={qr} alt="qr" className="mx-auto w-40 h-40" />
            <div className="text-xs text-gray-400 mt-2">Secret: <span className="text-white">{secret}</span></div>
          </div>
        )}
        <div className="mt-2 text-sm text-gray-300">After scanning, enter the 6-digit code to enable TOTP / obtain JWT</div>
        <input value={token} onChange={e=>setToken(e.target.value)} placeholder="6-digit code" className="w-full p-2 rounded bg-black/40 text-white" />
        <div className="flex gap-2">
          <button onClick={doEnable} disabled={loading} className="flex-1 py-2 rounded bg-purple-600/80">Enable</button>
          <button onClick={getJwt} disabled={loading} className="flex-1 py-2 rounded bg-green-600/80">Get JWT</button>
        </div>
        {msg && <div className="text-sm text-yellow-300 mt-2">{msg}</div>}
      </div>
    </div>
  );
}
