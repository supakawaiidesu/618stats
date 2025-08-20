'use client';

import { useState } from 'react';

interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface TabContainerProps {
  tabs: Tab[];
  children: React.ReactNode[];
}

export default function TabContainer({ tabs, children }: TabContainerProps) {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="glass rounded-xl overflow-hidden">
      {/* Tab Headers */}
      <div className="border-b border-white/10">
        <div className="flex space-x-1 p-1">
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(index)}
              className={`
                flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all
                ${activeTab === index 
                  ? 'bg-white/10 text-white tab-active' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                }
              `}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {children[activeTab]}
      </div>
    </div>
  );
}