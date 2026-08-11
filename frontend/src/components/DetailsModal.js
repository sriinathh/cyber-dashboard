import React from 'react';

export default function DetailsModal({item,onClose}){
  if(!item) return null;
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-black/80 p-6 rounded-xl glass neon-border max-w-xl w-full" onClick={e=>e.stopPropagation()}>
        <div className="flex justify-between items-center">
          <div className="text-lg font-bold neon-text">{item.title || item.name}</div>
          <button onClick={onClose} className="px-2 py-1 rounded bg-white/5">Close</button>
        </div>
        <div className="mt-4">
          <pre className="text-sm muted whitespace-pre-wrap">{JSON.stringify(item, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}
