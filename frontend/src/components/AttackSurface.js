import React from 'react';
import AttackMap from './AttackMap';
import BlockedIPs from './BlockedIPs';

export default function AttackSurface({ alerts = [], blocked = [] }){
  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-bold neon-text">Attack Surface</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <AttackMap alerts={alerts} />
        </div>
        <div>
          <BlockedIPs blocked={blocked} />
        </div>
      </div>
    </div>
  );
}
