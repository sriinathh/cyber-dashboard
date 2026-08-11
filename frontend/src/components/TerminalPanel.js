import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:4000';

export default function TerminalPanel(){
  const [lines, setLines] = useState([]);

  useEffect(()=>{
    const s = io(SOCKET_URL);
    s.on('terminal', (line)=>{ setLines(prev=>[line, ...prev].slice(0,200)); });
    s.on('alert', (a)=>{ setLines(prev=>[`${a.timestamp} ${a.message} ${a.ip}`, ...prev].slice(0,200)); });
    return ()=> s.disconnect();
  },[]);

  return (
    <div className="p-4 rounded-xl glass" style={{maxHeight: '40vh', overflow:'auto'}}>
      <div className="font-bold neon mb-2">Real-Time Terminal</div>
      <div className="font-mono text-xs text-green-300 space-y-1">
        {lines.map((l,i)=>(<div key={i}>{l}</div>))}
      </div>
    </div>
  );
}
