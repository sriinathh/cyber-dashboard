import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:4000';

function useTyping(lines){
  const [out, setOut] = useState([]);
  useEffect(()=>{
    let i=0;
    const id = setInterval(()=>{
      if(i<lines.length){ setOut(prev=>[lines[i], ...prev].slice(0,200)); i++; } else clearInterval(id);
    }, 300);
    return ()=> clearInterval(id);
  },[lines]);
  return out;
}

export default function HackerTerminal(){
  const [lines, setLines] = useState(['[INFO] Monitoring started']);
  const typed = useTyping(lines);

  useEffect(()=>{
    const s = io(SOCKET_URL);
    s.on('terminal', l=> setLines(prev=>[l, ...prev].slice(0,200)));
    s.on('alert', a=> setLines(prev=>[`[ALERT] ${a.message} (${a.ip})`, ...prev].slice(0,200)));
    return ()=> s.disconnect();
  },[]);

  return (
    <div className="p-4 rounded-xl glass neon-border" style={{maxHeight: '40vh', overflow:'auto'}}>
      <div className="font-bold neon-text mb-2">Hacker Terminal</div>
      <div className="font-mono text-xs text-green-300 space-y-1">
        {typed.map((l,i)=>(<div key={i}>{l} <span className="blinking-cursor">▌</span></div>))}
      </div>
      <style>{`.blinking-cursor{opacity:1;animation:blink 1s steps(2,start) infinite}@keyframes blink{50%{opacity:0}}`}</style>
    </div>
  );
}
