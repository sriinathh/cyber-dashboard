import React from 'react';

export default function RiskGauge({value=65}){
  const angle = (value/100)*180 - 90; // -90 to +90
  return (
    <div className="p-4 rounded-xl glass neon-border flex flex-col items-center">
      <div className="font-bold neon-text mb-2">Risk Level</div>
      <div style={{width:160, height:90, position:'relative'}}>
        <svg viewBox="0 0 200 100" width="160" height="80">
          <defs>
            <linearGradient id="g1"><stop offset="0%" stopColor="#00ff9f"/><stop offset="50%" stopColor="#ffd166"/><stop offset="100%" stopColor="#ff3b3b"/></linearGradient>
          </defs>
          <path d="M10 90 A80 80 0 0 1 190 90" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="16" strokeLinecap="round" />
          <path d="M10 90 A80 80 0 0 1 190 90" fill="none" stroke="url(#g1)" strokeWidth="8" strokeLinecap="round" strokeDasharray="502" strokeDashoffset={502 - (value/100)*502} />
        </svg>
        <div style={{position:'absolute', left:'50%', top:'50%', transform:'translate(-50%,-10%)'}}>
          <div className="text-2xl font-bold neon-text">{value}%</div>
          <div className="text-xs muted text-center">Current risk</div>
        </div>
      </div>
    </div>
  );
}
