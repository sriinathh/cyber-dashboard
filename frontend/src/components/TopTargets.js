import React from 'react';

export default function TopTargets({targets=[]}){
  return (
    <div className="p-4 rounded-xl glass neon-border">
      <div className="font-bold neon-text mb-2">Top Attack Targets</div>
      <div className="space-y-3">
        {targets.map((t,i)=> (
          <div key={i}>
            <div className="flex justify-between text-sm muted"><div>{t.name}</div><div>{t.percent}%</div></div>
            <div className="h-3 bg-black/30 rounded overflow-hidden mt-1">
              <div style={{width:`${t.percent}%`, background:`linear-gradient(90deg,#00c3ff,#8b5cf6)`}} className="h-full rounded"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
