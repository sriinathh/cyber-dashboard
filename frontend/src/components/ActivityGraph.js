import React from 'react';
import { ComposedChart, Area, Bar, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function ActivityGraph({data}){
  return (
    <div className="p-4 rounded-xl glass neon-border">
      <div className="font-bold neon-text mb-2">Activity Overview</div>
      <div style={{height:260}}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <defs>
              <linearGradient id="gradSafe" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#00ff9f" stopOpacity={0.6}/><stop offset="100%" stopColor="#00ff9f" stopOpacity={0.05}/></linearGradient>
              <linearGradient id="gradThreat" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff3b3b" stopOpacity={0.6}/><stop offset="100%" stopColor="#ff3b3b" stopOpacity={0.05}/></linearGradient>
            </defs>
            <XAxis dataKey="name" stroke="#9aa4b2" />
            <YAxis stroke="#9aa4b2" />
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
            <Tooltip />
            <Area type="monotone" dataKey="safe" fill="url(#gradSafe)" stroke="#00ff9f" />
            <Bar dataKey="threat" barSize={12} fill="#ff3b3b" />
            <Line type="monotone" dataKey="total" stroke="#00c3ff" strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
