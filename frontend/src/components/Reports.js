import React, { useState, useEffect } from 'react';

function toCSV(arr){
  if(!arr || !arr.length) return '';
  const keys = Object.keys(arr[0]);
  const rows = [keys.join(',')].concat(arr.map(r=> keys.map(k=> `"${String(r[k]||'').replace(/"/g,'""')}"`).join(',')));
  return rows.join('\n');
}

export default function Reports({ alerts = [] }){
  const [reports, setReports] = useState(()=> JSON.parse(localStorage.getItem('reports')||'[]'));
  const [name, setName] = useState('Quick Report');

  useEffect(()=> localStorage.setItem('reports', JSON.stringify(reports)), [reports]);

  const exportJson = (arr)=>{
    const blob = new Blob([JSON.stringify(arr || alerts, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='report.json'; a.click(); URL.revokeObjectURL(url);
  };

  const exportCsv = (arr)=>{
    const csv = toCSV(arr || alerts);
    const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='report.csv'; a.click(); URL.revokeObjectURL(url);
  };

  const createReport = ()=>{
    const r = { id:`r-${Date.now()}`, name, created: new Date().toISOString(), count: (alerts||[]).length };
    setReports(prev=> [r, ...prev]);
  };

  const remove = (id)=> setReports(prev=> prev.filter(p=> p.id!==id));

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold neon-text">Reports</h2>
        <div className="text-sm muted">Alerts available: <strong>{(alerts||[]).length}</strong></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="panel md:col-span-2">
          <div className="text-sm muted">Generate Report</div>
          <div className="mt-3 flex gap-2">
            <input className="input flex-1" value={name} onChange={e=>setName(e.target.value)} />
            <button onClick={createReport} className="btn btn-primary">Create</button>
            <button onClick={()=>exportJson()} className="btn btn-ghost">Export JSON</button>
            <button onClick={()=>exportCsv()} className="btn btn-ghost">Export CSV</button>
          </div>
        </div>

        <div className="panel">
          <div className="text-sm muted">Scheduled Reports</div>
          <div className="text-xs muted mt-2">Scheduling isn't connected to a backend scheduler in this demo. Saved reports appear below.</div>
        </div>
      </div>

      <div className="panel">
        <div className="text-sm muted mb-2">Saved Reports</div>
        <div className="space-y-2">
          {reports.length===0 && <div className="text-sm muted">No saved reports</div>}
          {reports.map(r=> (
            <div key={r.id} className="flex items-center justify-between p-2 neon-border rounded">
              <div>
                <div className="font-semibold">{r.name}</div>
                <div className="text-xs muted">Created: {new Date(r.created).toLocaleString()} • Items: {r.count}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={()=>exportJson(alerts)} className="btn btn-ghost">Export JSON</button>
                <button onClick={()=>exportCsv(alerts)} className="btn btn-ghost">Export CSV</button>
                <button onClick={()=>remove(r.id)} className="btn btn-ghost">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
