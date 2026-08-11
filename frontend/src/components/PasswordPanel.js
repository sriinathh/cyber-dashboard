import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

export default function PasswordPanel({data}){
  const total = data.reduce((s,v)=>s+v.value,0) || 1;
  return (
    <div className="p-4 rounded-xl glass neon-border">
      <div className="font-bold neon-text mb-2">Password Health</div>
      <div style={{height:180}}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={48} outerRadius={70} startAngle={90} endAngle={-270}>
              {data.map((entry, idx)=>(<Cell key={idx} fill={entry.color}/>))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 text-center">
        <div className="text-xl font-bold neon-text">{Math.round(((data.find(d=>d.name==='secure')?.value||0)/total)*100)}%</div>
        <div className="text-xs muted">Secure passwords</div>
      </div>
    </div>
  );
}
