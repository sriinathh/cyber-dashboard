import React, { useEffect, useState } from 'react';

export default function StatsCard({title,value}){
  const [display, setDisplay] = useState(value || 0);

  useEffect(()=>{
    let start = Number(display || 0);
    const end = Number(value || 0);
    if(start === end) return;
    const step = Math.max(1, Math.round((end - start) / 30));
    const id = setInterval(()=>{
      start += step;
      if((step>0 && start >= end) || (step<0 && start <= end)){ start = end; clearInterval(id); }
      setDisplay(start);
    }, 25);
    return ()=> clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[value]);

  return (
    <div className="p-4 rounded-xl glass neon-border">
      <div className="text-sm muted">{title}</div>
      <div className="text-2xl font-semibold neon-text">{display}</div>
    </div>
  );
}
