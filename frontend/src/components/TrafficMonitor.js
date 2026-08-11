import React from 'react';

export default function TrafficMonitor({traffic}){
  const latest = traffic[traffic.length-1];
  return (
    <div className="p-4 rounded-xl mt-4" style={{background:'rgba(255,255,255,0.03)'}}>
      <div className="flex justify-between items-center mb-2"><div className="font-bold">Traffic Monitor</div><div className="text-sm text-gray-400">Live</div></div>
      <div className="w-full h-20 bg-white/5 rounded flex items-center justify-center text-2xl">{latest ? latest.value + ' req/s' : '—'}</div>
    </div>
  );
}
