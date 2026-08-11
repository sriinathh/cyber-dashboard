import React from 'react';

export default function BlockedIPs({blocked = []}){
  return (
    <div className="panel rounded-xl">
      <div className="font-bold neon-text mb-2">Blocked IPs</div>
      <table className="table">
        <thead className="muted text-left"><tr><th className="p-2">IP</th><th className="p-2">Time</th><th className="p-2">Status</th></tr></thead>
        <tbody>
          {blocked.slice(0,10).map((b, i)=> (
            <tr key={(b.ip||'') + i} className="border-t"><td className="p-2">{b.ip}</td><td className="p-2 muted">{b.time ? new Date(b.time).toLocaleString() : '-'}</td><td className="p-2">{b.status || 'blocked'}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
