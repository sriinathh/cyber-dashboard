import React from 'react';

export default function NotificationPanel({ open, notifications, onClose, onBlock }){
  if(!open) return null;
  return (
    <div className="absolute right-4 top-14 w-80 max-h-96 overflow-auto glass neon-border p-2 z-40" style={{backdropFilter:'blur(6px)'}}>
      <div className="flex items-center justify-between px-2 py-1">
        <div className="font-semibold">Notifications</div>
        <button onClick={onClose} className="text-sm muted">Close</button>
      </div>
      <div className="mt-2 space-y-2">
        {notifications.length===0 && <div className="muted text-sm p-2">No recent alerts</div>}
        {notifications.map(n=> (
          <div key={n.id} className="p-2 rounded hover:bg-black/20">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">{n.ip || 'unknown'}</div>
              <div className="text-xs muted">{n.sev}</div>
            </div>
            <div className="text-xs muted mt-1">{new Date(n.t||Date.now()).toLocaleTimeString()}</div>
            <div className="flex gap-2 mt-2">
              <button onClick={()=>onBlock(n.ip)} className="text-xs px-2 py-1 rounded bg-red-600/20 hover:bg-red-600/30">Block</button>
              <button className="text-xs px-2 py-1 rounded bg-white/5">Details</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
