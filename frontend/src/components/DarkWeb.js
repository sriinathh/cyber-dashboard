import React, { useEffect, useMemo, useState } from 'react';

const SEVERITIES = ['low','medium','high'];

function makeSampleItem(i){
  const ip = `10.0.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`;
  const sev = SEVERITIES[Math.floor(Math.random()*SEVERITIES.length)];
  const now = new Date().toISOString();
  return { id: `dw-${Date.now()}-${i}`, title: `Leaked credentials for ${ip}`, severity: sev, snippet: `Found credential dump referencing ${ip} and admin accounts.`, time: now };
}

export default function DarkWeb(){
  const [items, setItems] = useState(()=>{
    const stored = localStorage.getItem('dw_feed');
    return stored ? JSON.parse(stored) : [ makeSampleItem(1), makeSampleItem(2) ];
  });
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState({ low:true, medium:true, high:true });

  useEffect(()=>{ localStorage.setItem('dw_feed', JSON.stringify(items)); }, [items]);

  // simulate incoming intel every 8-12s
  useEffect(()=>{
    const id = setInterval(()=>{ setItems(prev=>[ makeSampleItem(prev.length+1), ...prev ].slice(0,200)); }, 9000 + Math.floor(Math.random()*3000));
    return ()=> clearInterval(id);
  },[]);

  const filtered = useMemo(()=> items.filter(i=> severityFilter[i.severity] && ( !query || (i.title+i.snippet).toLowerCase().includes(query.toLowerCase()) ) ), [items, severityFilter, query]);

  const markImportant = (id)=> setItems(prev=> prev.map(p=> p.id===id ? { ...p, important: !p.important } : p));
  const remove = (id)=> setItems(prev=> prev.filter(p=> p.id!==id));

  const exportJson = ()=>{ const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' }); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='darkweb_feed.json'; a.click(); URL.revokeObjectURL(url); };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold neon-text">Dark Web Intelligence</h2>
        <div className="flex items-center gap-2">
          <input placeholder="search feed" value={query} onChange={e=>setQuery(e.target.value)} className="input" />
          <button onClick={exportJson} className="btn btn-ghost">Export</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3">
          <div className="panel">
            <div className="text-sm muted">Live feed — simulated</div>
            <div className="mt-3 space-y-3 max-h-[60vh] overflow-auto">
              {filtered.map(it=> (
                <div key={it.id} className={`p-3 rounded neon-border flex items-start justify-between ${it.important ? 'bg-black/20' : ''}`}>
                  <div>
                    <div className="text-sm font-semibold">{it.title} <span className="text-xs muted">• {it.severity.toUpperCase()}</span></div>
                    <div className="text-xs muted mt-1">{it.snippet}</div>
                    <div className="text-xs muted mt-2">{new Date(it.time).toLocaleString()}</div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button onClick={()=>markImportant(it.id)} className="btn btn-ghost">{it.important ? 'Unmark' : 'Important'}</button>
                    <button onClick={()=>remove(it.id)} className="btn btn-ghost">Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="panel">
            <div className="text-sm muted">Filters</div>
            <div className="mt-3 space-y-2">
              {Object.keys(severityFilter).map(k=> (
                <label key={k} className="text-sm"><input type="checkbox" checked={!!severityFilter[k]} onChange={()=>setSeverityFilter(prev=>({ ...prev, [k]: !prev[k] }))} className="mr-2" /> {k.toUpperCase()}</label>
              ))}
            </div>
            <div className="separator" />
            <div className="text-sm muted">Summary</div>
            <div className="mt-2">
              <div className="text-sm">Total items: <strong>{items.length}</strong></div>
              <div className="text-sm">Shown: <strong>{filtered.length}</strong></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
