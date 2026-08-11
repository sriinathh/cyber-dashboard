import React, { useState } from 'react';
import api from '../api';
import TotpSetup from './TotpSetup';

export default function Login({ onAuth }){
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('adminpass');
  const [mfaId, setMfaId] = useState(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const doLogin = async ()=>{
    try{
      const res = await api.login(username,password);
      // backend may require TOTP (if user has TOTP enabled) or return mfaId for simulated MFA
      if(res.requireTotp){
        setMfaId(null);
        setStep(4); // TOTP verification step
      } else if(res.needTotpSetup){
        // prompt TOTP provisioning flow
        setStep(3);
      } else if(res.mfaId){
        setMfaId(res.mfaId);
        setStep(2);
      } else {
        // unexpected: maybe returned a token
        if(res.token){ localStorage.setItem('cs_token', res.token); onAuth(res.token); }
      }
    }catch(e){ setError(e.message || 'Login failed'); }
  };

  const doVerify = async ()=>{
    try{
      setError('');
      const tokenValue = String(code || '').trim();
      if(!/^[0-9]{6}$/.test(tokenValue)){ setError('Enter a 6-digit code'); return; }

      // prefer simulated mfa flow when mfaId exists; otherwise use TOTP
      if(mfaId){
        try{
          console.log('Attempting /verify-mfa', { mfaId, code: tokenValue });
          const res = await api.verifyMfa(mfaId, tokenValue);
          if(res && res.token){ localStorage.setItem('cs_token', res.token); onAuth(res.token); return; }
          setError(res && (res.message || JSON.stringify(res)) || 'MFA failed');
          return;
        }catch(err){
          // If verify-mfa failed (bad request), try verify-totp as a fallback
          console.warn('/verify-mfa failed, falling back to /verify-totp', err);
          try{
            const res2 = await api.verifyTotp(username, tokenValue);
            if(res2 && res2.token){ localStorage.setItem('cs_token', res2.token); onAuth(res2.token); return; }
            setError(res2 && (res2.message || JSON.stringify(res2)) || 'TOTP failed');
            return;
          }catch(err2){
            const msg2 = (err2 && (err2.message || JSON.stringify(err2))) || 'TOTP failed';
            setError(msg2);
            return;
          }
        }
      }else{
        const res = await api.verifyTotp(username, tokenValue);
        if(res && res.token){ localStorage.setItem('cs_token', res.token); onAuth(res.token); return; }
        setError(res && (res.message || JSON.stringify(res)) || 'MFA failed');
      }
    }catch(e){
      const msg = (typeof e === 'string') ? e : (e && (e.message || JSON.stringify(e)));
      setError(msg || 'MFA failed');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 rounded-xl glass">
      <h2 className="text-2xl font-bold neon">CyberShield — Login</h2>
      {error && <div className="text-sm text-red-400 mt-2">{error}</div>}

      {step===1 && (
        <div className="mt-4 space-y-3">
          <input value={username} onChange={e=>setUsername(e.target.value)} className="w-full p-3 rounded bg-black/40 text-white" placeholder="Username" />
          <input value={password} onChange={e=>setPassword(e.target.value)} type="password" className="w-full p-3 rounded bg-black/40 text-white" placeholder="Password" />
          <button onClick={doLogin} className="w-full py-3 rounded bg-cyan-600/80 hover:bg-cyan-500">Sign in</button>
          <div className="flex gap-2 mt-2">
            <button onClick={()=>setStep(3)} className="flex-1 py-2 rounded bg-gray-800/60 hover:bg-gray-700">Setup TOTP (Google Authenticator)</button>
          </div>
        </div>
      )}

      {step===2 && (
        <div className="mt-4 space-y-3">
          <div className="text-sm text-gray-300">Enter OTP sent to your device</div>
          <input value={code} onChange={e=>setCode(e.target.value)} className="w-full p-3 rounded bg-black/40 text-white" placeholder="6-digit code" />
          <button onClick={doVerify} className="w-full py-3 rounded bg-purple-600/80 hover:bg-purple-500">Verify OTP</button>
        </div>
      )}

      {step===4 && (
        <div className="mt-4 space-y-3">
          <div className="text-sm text-gray-300">Enter TOTP from your authenticator app</div>
          <input value={code} onChange={e=>setCode(e.target.value)} className="w-full p-3 rounded bg-black/40 text-white" placeholder="6-digit TOTP" />
          <button onClick={doVerify} className="w-full py-3 rounded bg-green-600/80 hover:bg-green-500">Verify TOTP</button>
        </div>
      )}

      {step===3 && (
        <div className="mt-4">
          <TotpSetup username={username} password={password} onDone={()=>setStep(1)} />
          <div className="mt-3 text-right">
            <button onClick={()=>setStep(1)} className="text-sm text-gray-300 underline">Back to Login</button>
          </div>
        </div>
      )}
    </div>
  );
}
