import React, { useState } from 'react';
import api from '../api';

export default function ControlPanel(){
  const [ip, setIp] = useState('');
  const [msg, setMsg] = useState('');

  const doBlock = async ()=>{
    try{ await api.blockIp(ip); setMsg('Blocked '+ip); }catch(e){ setMsg(e.message||'error'); }
  };
  const doUnblock = async ()=>{ try{ await api.unblockIp(ip); setMsg('Unblocked '+ip); }catch(e){ setMsg(e.message||'error'); } };
  const doToggle = async ()=>{ try{ const r = await api.toggleFirewall(); setMsg('Firewall: '+r.firewallMode); }catch(e){ setMsg(e.message||'error'); } };
  const doReset = async ()=>{ try{ await api.resetAlerts(); setMsg('Alerts cleared'); }catch(e){ setMsg(e.message||'error'); } };

  return (
    <div className="panel rounded-xl">
      <div className="font-bold neon-text mb-2">Control Panel</div>
      <input value={ip} onChange={e=>setIp(e.target.value)} placeholder="IP to block" className="input w-full mb-2" />
      <div className="flex gap-2">
        <button onClick={doBlock} className="btn btn-primary">Block Now</button>
        <button onClick={doUnblock} className="btn btn-ghost">Unblock</button>
        <button onClick={doToggle} className="btn btn-ghost">Toggle FW</button>
        <button onClick={doReset} className="btn btn-ghost">Clear Logs</button>
      </div>
      {msg && <div className="text-sm text-cyan-300 mt-2">{msg}</div>}
    </div>
  );
}
