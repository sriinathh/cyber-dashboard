import React, { useMemo, useState } from 'react';
import ChartsPanel from './ChartsPanel';
import AlertsPanel from './AlertsPanel';

export default function ThreatAnalysis({ alerts = [], stats = {}, traffic = [] }){
  const [range, setRange] = useState('24h'); // options: 1h,24h,7d,all
  const [typeFilter, setTypeFilter] = useState({ ftp:true, ssh:true, portscan:true, unknown:true });
  const [query, setQuery] = useState('');
  const [pageSize, setPageSize] = useState(50);

  // derive filtered alerts
  const filtered = useMemo(()=>{
    const now = Date.now();
    const rangeMs = range === '1h' ? 3600e3 : range === '24h' ? 24*3600e3 : range === '7d' ? 7*24*3600e3 : Infinity;
    return (alerts || []).filter(a=>{
      const t = typeof a.time === 'number' ? a.time : Date.parse(a.time || '') || 0;
      if(rangeMs !== Infinity && (now - t) > rangeMs) return false;
      if(a.type && typeFilter[a.type] === false) return false;
      if(query){ const q = query.toLowerCase(); if(!( (a.ip||'').includes(q) || (a.message||'').toLowerCase().includes(q) )) return false; }
      return true;
    }).slice(0, pageSize);
  }, [alerts, range, typeFilter, query, pageSize]);

  const counts = useMemo(()=>{
    const c = { ftp:0, ssh:0, portscan:0, unknown:0 };
    (alerts||[]).forEach(a=>{ c[a.type||'unknown'] = (c[a.type||'unknown']||0) + 1; });
    return c;
  }, [alerts]);

  const toggleType = (k)=> setTypeFilter(prev=>({ ...prev, [k]: !prev[k] }));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold neon-text">Threat Analysis</h2>
        <div className="text-sm muted">Total attacks: <span className="font-semibold">{stats.totalAttacks || 0}</span></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3">
          <ChartsPanel alerts={alerts} types={stats.types || {}} traffic={traffic} />
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded glass">
            <div className="text-sm muted">Filters</div>
            <div className="mt-3 space-y-2">
              <div className="flex gap-2">
                <select value={range} onChange={e=>setRange(e.target.value)} className="p-2 bg-black/20 rounded text-sm">
                  <option value="1h">Last 1 hour</option>
                  <option value="24h">Last 24 hours</option>
                  <option value="7d">Last 7 days</option>
                  <option value="all">All</option>
                </select>
                <input placeholder="Search IP or message" value={query} onChange={e=>setQuery(e.target.value)} className="flex-1 p-2 bg-black/20 rounded text-sm" />
              </div>

              <div className="flex flex-col gap-2">
                {Object.keys(typeFilter).map(k=> (
                  <label key={k} className="text-sm"><input type="checkbox" checked={!!typeFilter[k]} onChange={()=>toggleType(k)} className="mr-2" /> {k.toUpperCase()} ({counts[k]||0})</label>
                ))}
              </div>

              <div className="flex gap-2 mt-2">
                <button onClick={()=>setPageSize(50)} className="py-2 px-3 rounded bg-white/5">Show 50</button>
                <button onClick={()=>setPageSize(200)} className="py-2 px-3 rounded bg-white/5">Show 200</button>
                <button onClick={()=>setPageSize(1000)} className="py-2 px-3 rounded bg-white/5">Show All</button>
              </div>
            </div>
          </div>

          <div className="p-4 rounded glass">
            <div className="text-sm muted">Quick Summary</div>
            <div className="mt-2">
              <div className="text-sm">FTP: <span className="font-semibold">{counts.ftp}</span></div>
              <div className="text-sm">SSH: <span className="font-semibold">{counts.ssh}</span></div>
              <div className="text-sm">Portscan: <span className="font-semibold">{counts.portscan}</span></div>
              <div className="text-sm">Unknown: <span className="font-semibold">{counts.unknown}</span></div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 rounded glass">
        <div className="text-lg font-bold neon-text mb-3">Alerts ({filtered.length})</div>
        <div className="overflow-auto max-h-[50vh]">
          <table className="w-full text-sm">
            <thead className="text-left text-xs muted sticky top-0 bg-black/70">
              <tr>
                <th className="p-2">Time</th>
                <th className="p-2">IP</th>
                <th className="p-2">Type</th>
                <th className="p-2">Severity</th>
                <th className="p-2">Message</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a,i)=> (
                <tr key={a.time + i} className={`border-t border-black/20 hover:bg-black/10`}>
                  <td className="p-2 text-xs">{new Date(a.time || a.timestamp || Date.now()).toLocaleString()}</td>
                  <td className="p-2">{a.ip}</td>
                  <td className="p-2">{a.type}</td>
                  <td className="p-2">{a.severity}</td>
                  <td className="p-2 truncate max-w-xl">{a.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
