import React from 'react';

function colorForSeverity(s){ if(s==='high') return 'bg-red-600'; if(s==='medium') return 'bg-orange-500'; return 'bg-green-500'; }

export default function AlertsPanel({alerts}){
  return (
    <div className="panel rounded-xl">
      <div className="flex justify-between items-center mb-3">
        <div className="font-bold neon-text">Live Alerts</div>
        <div className="text-sm muted">Auto-updating</div>
      </div>

      <div style={{maxHeight: '60vh', overflow: 'auto'}}>
        {alerts.slice(0,20).map((a, i)=> (
          <div key={(a.time||a.timestamp||i) + i} className="flex items-center gap-3 p-3 rounded-md mb-2 neon-border" style={{background:'linear-gradient(90deg, rgba(255,255,255,0.01), rgba(255,255,255,0.005))'}}>
          <div className={`w-3 h-10 rounded ${colorForSeverity(a.severity)}`} />
          <div className="flex-1">
            <div className="text-sm font-semibold">{a.message}</div>
            <div className="text-xs muted">{a.ip} • {new Date(a.timestamp).toLocaleTimeString()}</div>
          </div>
        </div>
      ))}
      </div>
    </div>
  );
}
