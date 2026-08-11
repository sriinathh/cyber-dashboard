import React, { useState } from 'react';
import api from '../api';
import NotificationPanel from './NotificationPanel';

export default function Navbar({ onLogout, onNavigate, notifications=[], onBlock }){
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const toggle = async ()=>{
    if(!open){
      setLoading(true);
      try{ const res = await api.getProfile(); if(res && res.user) setProfile(res.user); }
      catch(e){ setProfile({ username: 'unknown' }); }
      setLoading(false);
    }
    setOpen(!open);
  };

  return (
    <div className="topbar rounded-xl panel w-full">
      <div className="flex items-center gap-4">
        <div className="text-2xl font-extrabold neon-text">CyberShield</div>
        <div className="text-sm muted">SOC Dashboard</div>
        <div className="ml-4">
          <input className="px-3 py-2 rounded-md bg-white/3 placeholder-gray-500 outline-none w-80" placeholder="Search IP, alert, signature..." />
        </div>
      </div>

      <div className="flex items-center gap-3 relative controls">
        <div className="relative">
          <button onClick={()=>setNotifOpen(o=>!o)} aria-label="Notifications" title="Notifications" className="btn btn-ghost px-3 py-2 neon-border flex items-center gap-2">
            <span className="text-xl">🔔</span>
            {notifications && notifications.length>0 && <span className="absolute -top-2 -right-2 bg-red-500 text-xs px-1 rounded-full">{notifications.length}</span>}
          </button>
          <NotificationPanel open={notifOpen} notifications={notifications||[]} onClose={()=>setNotifOpen(false)} onBlock={(ip)=>{ onBlock && onBlock(ip); }} />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-green-400" title="Live" />
          <div className="text-sm muted">Live</div>
        </div>

        <button onClick={()=> onNavigate && onNavigate('profile')} className="flex items-center gap-2 btn btn-primary neon-border">
          <div className="w-8 h-8 rounded-full bg-black/20 flex items-center justify-center">U</div>
          <div className="hidden sm:block text-sm font-medium">Admin</div>
        </button>

        

        {open && (
          <div className="absolute right-0 mt-12 w-64 p-4 rounded bg-black/90 neon-border z-60" style={{backdropFilter:'none'}}>
            {loading && <div className="text-sm muted">Loading...</div>}
            {!loading && profile && (
              <div className="space-y-2">
                <div className="text-sm muted">User</div>
                <div className="text-lg font-bold neon-text">{profile.username}</div>
                <div className="text-sm muted">Roles: {profile.roles && profile.roles.join(', ')}</div>
                <div className="text-sm muted">TOTP: {profile.totpEnabled ? 'Enabled' : 'Disabled'}</div>
                <div className="flex gap-2 mt-3">
                  <button onClick={()=>{ if(onLogout) onLogout(); else { localStorage.removeItem('cs_token'); window.location.reload(); } }} className="flex-1 btn btn-primary">Logout</button>
                  <button onClick={()=>{ onNavigate && onNavigate('profile'); }} className="btn btn-ghost">Profile</button>
                  <button onClick={()=>{ navigator.clipboard?.writeText(profile.username) }} className="btn btn-ghost">Copy</button>
                </div>
              </div>
            )}
            {!loading && !profile && <div className="text-sm muted">No profile</div>}
          </div>
        )}
      </div>
    </div>
  );
}
