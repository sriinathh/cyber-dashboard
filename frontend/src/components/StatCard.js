import React from 'react';

function Sparkline({data,color='#00ff9f'}){
  if(!data || data.length===0) return null;
  const w = 100, h = 28;
  const max = Math.max(...data), min = Math.min(...data);
  const points = data.map((v,i)=> {
    const x = (i/(data.length-1))*w;
    const y = h - ((v-min)/(max-min||1))*h;
    return `${x},${y}`;
  }).join(' ');
  return (<svg width={w} height={h}><polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>);
}

export default function StatCard({title,value,trend,spark,color,onClick}){
  return (
    <div onClick={onClick} className="p-3 rounded-xl glass neon-border cursor-pointer hover:scale-[1.02] transition-transform" role="button">
      <div className="flex justify-between items-start">
        <div>
          <div className="text-sm muted">{title}</div>
          <div className="text-2xl font-bold neon-text">{value}</div>
        </div>
        <div className="text-sm" style={{color}}>{trend}</div>
      </div>
      <div className="mt-2">
        {spark && <Sparkline data={spark} color={color||'#00ff9f'} />}
      </div>
    </div>
  );
}
