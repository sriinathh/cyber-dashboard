import React, { useEffect, useState } from 'react';
import TotpSetup from './TotpSetup';
import api from '../api';

export default function Settings({ onLogout }){
  const [profile, setProfile] = useState({ username: 'User', roles: [], email: '', mobileNumber: '' });
  const [loading, setLoading] = useState(true);
  const [showTotp, setShowTotp] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ username:'', email:'', mobileNumber:'' });

  useEffect(()=>{
    let mounted = true;
    api.getProfile().then(r=>{ if(mounted && r && r.user){ setProfile(r.user); setForm({ username: r.user.username || '', email: r.user.email || '', mobileNumber: r.user.mobileNumber || '' }); } }).catch(()=>{}).finally(()=>{ if(mounted) setLoading(false); });
    return ()=> mounted = false;
  },[]);

  const doToggleFirewall = async ()=>{
    try{ const r = await api.toggleFirewall(); alert('Firewall: '+ r.firewallMode); }catch(e){ alert('toggle failed'); }
  };

  const doReset = async ()=>{ try{ await api.resetAlerts(); alert('alerts reset'); }catch(e){ alert('reset failed'); } };

  const saveProfile = ()=>{
    // demo: we update local state; backend PUT not implemented in this demo
    setProfile(prev=> ({ ...prev, ...form }));
    setEditing(false);
    alert('Profile saved (local demo)');
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold neon-text">Settings</h2>
        <div className="text-sm muted">Manage account and system controls</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="panel md:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm muted">Profile</div>
              <div className="mt-2 text-lg font-semibold">{profile.username}</div>
              <div className="text-sm muted">Roles: {profile.roles && profile.roles.join(', ')}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={onLogout} className="btn btn-ghost">Logout</button>
              <button onClick={()=>setEditing(e=>!e)} className="btn btn-ghost">{editing ? 'Cancel' : 'Edit'}</button>
            </div>
          </div>

          {editing && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-2">
              <input className="input" value={form.username} onChange={e=>setForm(f=>({...f, username: e.target.value}))} placeholder="username" />
              <input className="input" value={form.email} onChange={e=>setForm(f=>({...f, email: e.target.value}))} placeholder="email" />
              <input className="input" value={form.mobileNumber} onChange={e=>setForm(f=>({...f, mobileNumber: e.target.value}))} placeholder="mobile" />
              <div className="md:col-span-3 mt-2 flex gap-2">
                <button onClick={saveProfile} className="btn btn-primary">Save</button>
                <button onClick={()=>setShowTotp(s=>!s)} className="btn btn-ghost">TOTP Setup</button>
              </div>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="text-sm muted">Controls</div>
          <div className="mt-3 flex flex-col gap-2">
            <button onClick={doToggleFirewall} className="btn btn-primary">Toggle Firewall</button>
            <button onClick={doReset} className="btn btn-ghost">Reset Alerts</button>
            <button onClick={()=>setShowTotp(s=>!s)} className="btn btn-ghost">Provision / Enable TOTP</button>
          </div>
        </div>
      </div>

      {showTotp && (
        <div className="mt-4">
          <TotpSetup username={profile?.username || ''} onDone={()=>{ setShowTotp(false); }} />
        </div>
      )}
    </div>
  );
}
