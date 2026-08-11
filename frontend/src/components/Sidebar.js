import React, { useState } from 'react';

export default function Sidebar({ onNavigate, active='dashboard' }){
  const [open, setOpen] = useState(false);
  const items = [
    { key:'dashboard', label:'Dashboard', icon: (<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 13h8V3H3v10zM13 21h8V11h-8v10zM13 3v6h8V3h-8zM3 21h8v-6H3v6z" fill="#fff" opacity="0.9"/></svg>) },
    { key:'threats', label:'Threat Analysis', icon:(<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2l3 6 6 .5-4.5 4 1.5 6L12 16l-6 3 1.5-6L3 8.5 9 8 12 2z" fill="#fff" opacity="0.9"/></svg>) },
    { key:'attack', label:'Attack Surface', icon:(<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="#fff" strokeWidth="1.2" opacity="0.9"/></svg>) },
    { key:'darkweb', label:'Dark Web', icon:(<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2C8 2 5 5 5 9c0 5 7 11 7 11s7-6 7-11c0-4-3-7-7-7z" fill="#fff" opacity="0.9"/></svg>) },
    { key:'reports', label:'Reports', icon:(<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#fff" opacity="0.9"/></svg>) },
    { key:'settings', label:'Settings', icon:(<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M19.4 13.4a1.7 1.7 0 0 0 0-2.8l2-1.2-2-3.5-2 1.2a1.7 1.7 0 0 0-2.4-1l-1.8-1.1L9 5.5 7.2 4.4 6 6.2a1.7 1.7 0 0 0-1 2.4L3 9.6l3.5 2 1.2 2a1.7 1.7 0 0 0 2.8 0l1.2 2 3.5-2-1.2-2z" fill="#fff" opacity="0.9"/></svg>) }
  ];

  return (
    <div className={`sidebar ${open ? 'w-56' : 'w-16'} rounded-xl p-3 flex flex-col items-start gap-3 transition-all`}>
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-black/20 rounded flex items-center justify-center neon-text" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L3 7v6c0 5 7 9 9 9s9-4 9-9V7l-9-5z" fill="#fff" opacity="0.95"/></svg>
          </div>
          {open && <div className="text-xs muted ml-1">Pro</div>}
        </div>
        <button onClick={()=>setOpen(o=>!o)} aria-label="toggle sidebar" className="btn btn-ghost text-sm px-2 py-1 rounded">{open? '◀' : '▶'}</button>
      </div>

      <div className="flex flex-col w-full mt-2 gap-2">
        {items.map(it=> (
          <div key={it.key} onClick={()=> onNavigate && onNavigate(it.key) } className={`item flex items-center gap-3 px-2 py-2 rounded cursor-pointer w-full ${active===it.key ? 'active' : ''}`}>
            <div className="w-8 h-8 bg-black/20 rounded flex items-center justify-center neon-text">{it.icon}</div>
            {open && <div className="label text-sm font-medium">{it.label}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
