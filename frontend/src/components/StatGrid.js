import React from 'react';
import StatCard from './StatCard';

export default function StatGrid({stats, onCardClick}){
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((s,i)=>(
        <StatCard key={i} title={s.title} value={s.value} trend={s.trend} spark={s.spark} color={s.color} onClick={()=>onCardClick && onCardClick(s)} />
      ))}
    </div>
  );
}
