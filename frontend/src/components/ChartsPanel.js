import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const COLORS = ['#ef4444','#f97316','#10b981','#3b82f6'];

export default function ChartsPanel({alerts = [], traffic = [], types = {}}){
  const trend = [];
  // build simple trend from last alerts (safe when alerts is empty)
  for(let i=0;i<20;i++) trend.push({ t: i, attacks: (alerts || []).slice(0,20-i).length });

  const typeData = Object.keys(types || {}).map((k, i)=> ({ name: k.toUpperCase(), value: types[k], color: COLORS[i%COLORS.length] }));
  const severityData = [ { name:'high', value: (alerts || []).filter(a=>a.severity==='high').length }, { name:'medium', value: (alerts || []).filter(a=>a.severity==='medium').length }, { name:'low', value: (alerts || []).filter(a=>a.severity==='low').length } ];

  return (
    <div className="charts-panel rounded-xl panel">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="col-span-2 h-64">
          <div className="font-bold neon-text mb-2">Attack Trends</div>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend}><XAxis dataKey="t" /><YAxis /><Tooltip /><Line type="monotone" dataKey="attacks" stroke="#f97316" strokeWidth={2} dot={false} /></LineChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-4">
          <div className="h-28 card">
            <div className="font-bold neon-text mb-2">Attack Types</div>
            <ResponsiveContainer width="100%" height="100%"><BarChart data={typeData}><XAxis dataKey="name" /><Tooltip /><Bar dataKey="value" fill="#3b82f6" /></BarChart></ResponsiveContainer>
          </div>

          <div className="h-28 card">
            <div className="font-bold neon-text mb-2">Severity</div>
            <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={severityData} dataKey="value" outerRadius={50}><Cell fill="#ef4444" /><Cell fill="#f97316" /><Cell fill="#10b981" /></Pie></PieChart></ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
