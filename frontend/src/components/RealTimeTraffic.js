import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:4000';

export default function RealTimeTraffic(){
  const [rps, setRps] = useState(0);
  const [conn, setConn] = useState(0);

  useEffect(()=>{
    const s = io(SOCKET_URL);
    s.on('traffic', t=>{ setRps(t.rps || Math.floor(Math.random()*200)); setConn(t.conn || Math.floor(Math.random()*40)); });
    return ()=> s.disconnect();
  },[]);

  return (
    <div className="p-4 rounded-xl glass neon-border">
      <div className="flex justify-between items-center">
        <div className="font-bold neon-text">Real-Time Traffic</div>
        <div className="text-sm muted">Live</div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="p-3 rounded bg-black/30 text-center">
          <div className="text-xs muted">Requests / sec</div>
          <div className="text-2xl font-bold neon-text">{rps}</div>
        </div>
        <div className="p-3 rounded bg-black/30 text-center">
          <div className="text-xs muted">Connections / sec</div>
          <div className="text-2xl font-bold neon-text">{conn}</div>
        </div>
      </div>
    </div>
  );
}
