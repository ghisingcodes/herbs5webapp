// components/Tabs.tsx
'use client';

import { useState, ReactNode } from 'react';

interface TabsProps {
  tabs: { id: string; label: string; content: ReactNode }[];
}

export default function Tabs({ tabs }: TabsProps) {
  const [active, setActive] = useState(tabs[0].id);

  return (
    <div>
      <div className="tabs">
        {tabs.map(tab => (
          <button key={tab.id} className={`tab ${active === tab.id ? 'active' : ''}`} onClick={() => setActive(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.find(t => t.id === active)?.content}
    </div>
  );
}