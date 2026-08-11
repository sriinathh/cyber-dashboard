import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import api from './api';
import ChartsPanel from './components/ChartsPanel';
import AlertsPanel from './components/AlertsPanel';
import BlockedIPs from './components/BlockedIPs';
import Navbar from './components/Navbar';
import StatsCard from './components/StatsCard';
import TrafficMonitor from './components/TrafficMonitor';
import Login from './components/Login';
import ControlPanel from './components/ControlPanel';
import TerminalPanel from './components/TerminalPanel';
import AttackMap from './components/AttackMap';
import Sidebar from './components/Sidebar';
import StatGrid from './components/StatGrid';
import ActivityGraph from './components/ActivityGraph';
import RiskGauge from './components/RiskGauge';
import PasswordPanel from './components/PasswordPanel';
import TopTargets from './components/TopTargets';
import RealTimeTraffic from './components/RealTimeTraffic';
import HackerTerminal from './components/HackerTerminal';
import Profile from './components/Profile';
import DetailsModal from './components/DetailsModal';
import './App.css';
import ThreatAnalysis from './components/ThreatAnalysis';
import AttackSurface from './components/AttackSurface';
import DarkWeb from './components/DarkWeb';
import Reports from './components/Reports';
import Settings from './components/Settings';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:4000';

export default function App(){
  const [token, setToken] = useState(localStorage.getItem('cs_token'));
  const [view, setView] = useState('dashboard');
  const [detailItem, setDetailItem] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [blocked, setBlocked] = useState([]);
  const [stats, setStats] = useState({ totalAttacks: 0, types: { ftp:0, ssh:0, portscan:0 } });
  const [traffic, setTraffic] = useState([]);
  const demoStats = [
    { title:'Total Attacks', value: stats.totalAttacks || 0, trend:'+5.6%', spark:[5,6,10,8,12], color:'#ff3b3b' },
    { title:'Active Threats', value: alerts.length, trend:'-2.1%', spark:[2,3,2,5,3], color:'#00ff9f' },
    { title:'Mentions', value: 24, trend:'+12%', spark:[1,4,2,6,5], color:'#00c3ff' },
    { title:'Ransomware', value: 3, trend:'+1', spark:[0,0,1,0,2], color:'#8b5cf6' },
  ];

  useEffect(()=>{
    const s = io(SOCKET_URL);
    s.on('init', (data)=>{
      if(data.alerts) setAlerts(prev=>[...data.alerts, ...prev].slice(0,200));
      if(data.stats) setStats(data.stats);
      if(data.traffic) setTraffic(data.traffic || []);
      if(data.blocked) setBlocked(data.blocked || []);
    });
    s.on('alert', (a)=>{ setAlerts(prev=>[a, ...prev].slice(0,200)); setStats(st=>({ ...st, totalAttacks: st.totalAttacks+1 })); playAlert(); });
    s.on('new_alert', (a)=>{ setAlerts(prev=>[a, ...prev].slice(0,200)); setStats(st=>({ ...st, totalAttacks: st.totalAttacks+1 })); playAlert(); });
    s.on('blocked', (b)=>{ setBlocked(prev=>[b, ...prev].slice(0,50)); });
    s.on('traffic', (t)=>{ setTraffic(prev=>[...prev.slice(-49), t]); });
    return ()=> s.disconnect();
  },[]);

  // expose quick notification/block handler
  const handleBlockIp = async (ip)=>{
    try{
      await api.blockIp(ip);
      setAlerts(prev=>prev.filter(a=>a.ip!==ip));
    }catch(e){ console.warn('block failed', e); }
  };

  // simple fallback simulator if no alerts come in
  useEffect(()=>{
    if(alerts.length>0) return;
    const id = setInterval(()=>{
      const a = { message: 'Simulated scan detected', ip: `192.168.1.${Math.floor(Math.random()*254)}`, timestamp: Date.now(), severity: ['low','medium','high'][Math.floor(Math.random()*3)] };
      setAlerts(prev=>[a, ...prev].slice(0,200));
      setStats(st=>({ ...st, totalAttacks: (st.totalAttacks||0) + 1 }));
    }, 6000);
    return ()=> clearInterval(id);
  },[alerts]);

  function playAlert(){
    try{ const audio = new Audio('/alert.wav'); audio.volume = 0.4; audio.play().catch(()=>{}); }catch(e){}
  }

  const navigate = (v)=> setView(v || 'dashboard');

  if(!token) return (<div className="min-h-screen flex items-center justify-center" style={{background:'linear-gradient(180deg,#03040a,#021029)'}}><Login onAuth={(t)=>{ if(t){ setToken(t); localStorage.setItem('cs_token', t); } }} /></div>);

  return (
    <div className="min-h-screen p-6 app-bg">
      <div className="flex gap-4">
        <Sidebar onNavigate={navigate} active={view} />
        <div className="flex-1">
          <Navbar onLogout={()=>{ setToken(null); localStorage.removeItem('cs_token'); }} onNavigate={navigate} notifications={alerts.slice(0,10)} onBlock={handleBlockIp} />

          {/* Views */}
          {view==='dashboard' && (
            <>
              <div className="mt-6">
                <StatGrid stats={demoStats} onCardClick={(s)=>{ setDetailItem(s); }} />
              </div>

              {detailItem && (
                <DetailsModal item={detailItem} onClose={()=>setDetailItem(null)} />
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
                <div className="lg:col-span-2 space-y-4">
                  <ActivityGraph data={[{name:'Jan', safe:40, threat:10, total:50},{name:'Feb', safe:30, threat:20, total:50},{name:'Mar', safe:50, threat:20, total:70},{name:'Apr', safe:60, threat:30, total:90}]} />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <RiskGauge value={Math.min(95, Math.max(10, Math.floor(stats.totalAttacks/ (alerts.length+1) * 5)))} />
                    <PasswordPanel data={[{name:'weak', value:12, color:'#ff3b3b'},{name:'reused', value:8, color:'#ffd166'},{name:'secure', value:80, color:'#00ff9f'}]} />
                    <TopTargets targets={computeTopTargets(alerts)} />
                  </div>

                  <AttackMap />
                  <HackerTerminal />
                </div>

                <div className="space-y-4">
                  <AlertsPanel alerts={alerts} />
                  <RealTimeTraffic />
                  <BlockedIDsWithControl blocked={blocked} />
                  <ControlPanel />
                </div>
              </div>
            </>
          )}

          {view==='profile' && <Profile />}
          {view==='threats' && <ThreatAnalysis alerts={alerts} stats={stats} traffic={traffic} />}
          {view==='attack' && <AttackSurface alerts={alerts} blocked={blocked} />}
          {view==='darkweb' && <DarkWeb />}
          {view==='reports' && <Reports alerts={alerts} />}
          {view==='settings' && <Settings onLogout={()=>{ setToken(null); localStorage.removeItem('cs_token'); setView('dashboard'); }} />}
        </div>
      </div>
    </div>
  );
}

function BlockedIDsWithControl({blocked}){
  return <BlockedIPs blocked={blocked || []} />;
}

// compute top targets dynamically from alerts
// This simple aggregation counts alerts per IP and returns top 3 with percent
function computeTopTargets(alerts){
  const counts = {};
  alerts.forEach(a=>{ const ip = a.ip || 'unknown'; counts[ip] = (counts[ip] || 0) + 1; });
  const items = Object.keys(counts).map(k=>({ name:k, count:counts[k] }));
  items.sort((a,b)=>b.count - a.count);
  const top = items.slice(0,3);
  const max = top.length ? top[0].count : 1;
  return top.map(t=>({ name: t.name, percent: Math.round((t.count / max) * 100) }));
}

