import React, { useEffect, useState } from 'react';
import api from '../api';

export default function Profile({onLogout}){
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    let mounted = true;
    api.getProfile().then(r=>{ if(mounted && r && r.user) setProfile(r.user); }).catch(()=>{}).finally(()=>{ if(mounted) setLoading(false); });
    return ()=> mounted = false;
  },[]);

  return (
    <div className="p-6 max-w-2xl mx-auto panel rounded-xl">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center text-xl font-bold">U</div>
        <div>
          <div className="text-xl font-bold neon-text">{profile?.username || 'User'}</div>
          <div className="text-sm muted">Roles: {profile?.roles?.join(', ') || 'N/A'}</div>
          <div className="text-sm muted">TOTP: {profile?.totpEnabled ? 'Enabled' : 'Disabled'}</div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded card">
          <div className="text-sm muted">Email</div>
          <div className="font-semibold">{profile?.email || 'not set'}</div>
        </div>
        <div className="p-4 rounded card">
          <div className="text-sm muted">Mobile</div>
          <div className="font-semibold">{profile?.mobileNumber || 'not set'}</div>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <button onClick={()=>{ if(onLogout) onLogout(); else { localStorage.removeItem('cs_token'); window.location.reload(); } }} className="btn btn-primary">Logout</button>
        <button onClick={()=>navigator.clipboard?.writeText(JSON.stringify(profile||{}))} className="btn btn-ghost">Copy JSON</button>
      </div>
    </div>
  );
}
