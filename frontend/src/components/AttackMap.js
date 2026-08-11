import React, { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:4000';

function ipToLatLon(ip){
  // deterministic pseudo-geo: map last two octets to lat/lon ranges
  const parts = (ip||'0.0.0.0').split('.').map(p=>parseInt(p)||0);
  const lat = ((parts[2] % 180) - 90) + (parts[3] % 10)/10;
  const lon = ((parts[3] % 360) - 180) + (parts[2] % 10)/10;
  return { lat, lon };
}

function project(lat, lon, w, h){
  // simple equirectangular projection
  const x = (lon + 180) / 360 * w;
  const y = (90 - lat) / 180 * h;
  return { x, y };
}

export default function AttackMap(){
  const [events, setEvents] = useState([]);
  const [simRunning, setSimRunning] = useState(false);
  const [hover, setHover] = useState(null);
  const svgRef = useRef();
  const containerRef = useRef();
  const simRef = useRef();

  // lookup IP -> lat/lon using public geoip API, fallback to deterministic pseudo-geo
  async function fetchGeo(ip){
    if(!ip) return ipToLatLon('0.0.0.0');
    try{
      const controller = new AbortController();
      const timeout = setTimeout(()=> controller.abort(), 3500);
      const res = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, { signal: controller.signal });
      clearTimeout(timeout);
      if(!res.ok) throw new Error('geo-fail');
      const j = await res.json();
      if(j && j.latitude && j.longitude) return { lat: parseFloat(j.latitude), lon: parseFloat(j.longitude) };
    }catch(e){ }
    return ipToLatLon(ip);
  }

  useEffect(()=>{
    const s = io(SOCKET_URL);
    s.on('alert', async (a)=>{
      const geo = await fetchGeo(a.ip);
      const id = Math.random().toString(36).slice(2,9);
      const ev = { id, ip: a.ip, t: a.timestamp || Date.now(), lat: geo.lat, lon: geo.lon, sev: a.severity || 'medium' };
      setEvents(prev=>[ev, ...prev].slice(0,40));
    });
    return ()=> s.disconnect();
  },[]);

  // auto-remove old events visually
  useEffect(()=>{
    if(events.length>0){
      const id = setTimeout(()=> setEvents(prev=>prev.slice(0,20)), 12000);
      return ()=> clearTimeout(id);
    }
  },[events]);

  const W = 800, H = 360;

  // Simulation: generate synthetic attack events
  function startSimulation(rateMs = 800){
    if(simRef.current) return;
    simRef.current = setInterval(()=>{
      const lat = (Math.random()*180)-90;
      const lon = (Math.random()*360)-180;
      const ip = `${Math.floor(Math.random()*223)+1}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`;
      const id = Math.random().toString(36).slice(2,9);
      const sev = Math.random()>0.85 ? 'high' : (Math.random()>0.6 ? 'medium' : 'low');
      const ev = { id, ip, t: Date.now(), lat, lon, sev };
      setEvents(prev=>[ev, ...prev].slice(0,60));
    }, rateMs);
    setSimRunning(true);
  }

  function stopSimulation(){
    if(simRef.current) clearInterval(simRef.current);
    simRef.current = null;
    setSimRunning(false);
  }

  function getScreenPos(p){
    const svg = svgRef.current;
    const container = containerRef.current;
    if(!svg || !container) return {left:0, top:0};
    const svgRect = svg.getBoundingClientRect();
    const scaleX = svgRect.width / W;
    const scaleY = svgRect.height / H;
    return { left: svgRect.left + p.x * scaleX, top: svgRect.top + p.y * scaleY };
  }

  return (
    <div className="p-4 rounded-xl glass neon-border">
      <div className="font-bold neon-text mb-2">Attack Map (Live)</div>
      <div className="relative rounded overflow-hidden" style={{background:'linear-gradient(180deg,#031028,#021425)', padding:12}}>
        <div ref={containerRef} className="relative">
        <div className="absolute left-4 top-4 flex gap-2 z-20">
          <button className="btn btn-primary" onClick={() => simRunning ? stopSimulation() : startSimulation(700)}>{simRunning? 'Stop' : 'Simulate'}</button>
          <button className="btn" onClick={()=> setEvents([])}>Clear</button>
        </div>
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} width="100%" height="340">
          {/* world map background (simplified) */}
          <image href="/world-map.svg" x="0" y="0" width={W} height={H} preserveAspectRatio="xMidYMid meet" opacity="0.06" />
          <defs>
            <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#021428"/><stop offset="100%" stopColor="#011017"/></linearGradient>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>

          {/* simple grid / latlon lines */}
          {[ -60, -30, 0, 30, 60 ].map((lat,i)=>(
            <line key={'lat'+i} x1={0} x2={W} y1={(90-lat)/180*H} y2={(90-lat)/180*H} stroke="rgba(255,255,255,0.03)" />
          ))}

          {[ -120, -60, 0, 60, 120 ].map((lon,i)=>(
            <line key={'lon'+i} x1={(lon+180)/360*W} x2={(lon+180)/360*W} y1={0} y2={H} stroke="rgba(255,255,255,0.03)" />
          ))}

          {/* server targets (right side) */}
          <circle cx={W-80} cy={H/2} r={8} fill="#00c3ff" className="neon-border" />
          <text x={W-72} y={H/2+4} fill="#9aa4b2" fontSize="12">SOC</text>

          {/* animated connections */}
          {events.map((e, idx)=>{
            const p = project(e.lat, e.lon, W, H);
            const to = { x: W-80, y: H/2 };
            const dx = to.x - p.x, dy = to.y - p.y;
            const mid = { x: p.x + dx*0.45 + (idx%3)*6, y: p.y + dy*0.45 - (idx%3)*6 };
            const color = e.sev==='high' ? '#ff3b3b' : e.sev==='low' ? '#00ff9f' : '#ffd166';
            return (
              <g key={e.id}>
                <path className="dash-anim" d={`M ${p.x} ${p.y} Q ${mid.x} ${mid.y} ${to.x} ${to.y}`} fill="none" stroke={color} strokeWidth={1.6} strokeOpacity={0.9} strokeDasharray="6 6" />
                <circle cx={p.x} cy={p.y} r={4} fill={color} filter="url(#glow)"
                  onMouseEnter={(ev)=>{ ev.stopPropagation(); setHover({e, p, idx}); }}
                  onMouseLeave={()=> setHover(null)} />
                <circle cx={p.x} cy={p.y} r={10} fill={color} opacity={0.12} className="pulse" />
                <text x={p.x+8} y={p.y-6} fontSize="11" fill="#cfeff6" opacity={0.9}>{e.ip}</text>
              </g>
            );
          })}
        </svg>

        {/* tooltip */}
        {hover && (()=>{
          const screen = getScreenPos(hover.p);
          return (
            <div style={{position:'fixed', left:screen.left+12, top:screen.top-6, pointerEvents:'none'}}>
              <div className="bg-black/80 text-xs p-2 rounded neon-border">
                <div className="font-semibold">{hover.e.ip || 'unknown'}</div>
                <div className="muted text-[11px]">Severity: {hover.e.sev}</div>
              </div>
            </div>
          );
        })()}

        </div>

        <div className="absolute right-4 top-4 bg-black/40 p-2 rounded neon-border text-sm muted">Live attacks: {events.length}</div>
      </div>
    </div>
  );
}
