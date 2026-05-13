'use client';

import { useState } from 'react';
import { MessageSquare, Bot } from 'lucide-react';
import FeedbackWidget from './FeedbackWidget';
import AITutor from './AITutor';

export default function VerticalToolbar() {
  const [activeTab, setActiveTab] = useState<'feedback' | 'ai' | null>(null);

  const toggleTab = (tab: 'feedback' | 'ai') => {
    setActiveTab(activeTab === tab ? null : tab);
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-[90] flex flex-col items-center bg-white dark:bg-[#1A1A1A] border-2 border-black shadow-[6px_6px_0_0_#000] w-14">
        <button
          onClick={() => toggleTab('ai')}
          className={`relative w-full py-4 flex items-center justify-center transition-all duration-200 border-b-2 border-black hover:bg-[var(--color-brand-gold)] dark:hover:bg-yellow-900/50 group ${
            activeTab === 'ai' ? 'bg-[var(--color-brand-gold)] dark:bg-yellow-900/50' : ''
          }`}
          aria-label="Mở trợ lý AI"
        >
          <Bot size={24} strokeWidth={2.5} className="text-black dark:text-white" />
          {/* Tooltip */}
          <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-black text-white px-2 py-1 text-[10px] font-black uppercase tracking-wider whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-[2px_2px_0_0_rgba(0,0,0,0.5)]">
            Trợ lý AI
            <div className="absolute top-1/2 -right-1 -translate-y-1/2 w-0 h-0 border-y-4 border-y-transparent border-l-4 border-l-black"></div>
          </div>
        </button>

        <button
          onClick={() => toggleTab('feedback')}
          className={`relative w-full py-4 flex items-center justify-center transition-all duration-200 hover:bg-[#FF2A2A] hover:text-white dark:hover:bg-[#FF2A2A]/80 group ${
            activeTab === 'feedback' ? 'bg-[#FF2A2A] text-white dark:bg-[#FF2A2A]/80' : 'text-black dark:text-white'
          }`}
          aria-label="Mở form góp ý"
        >
          <MessageSquare size={24} strokeWidth={2.5} />
          {/* Tooltip */}
          <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-black text-white px-2 py-1 text-[10px] font-black uppercase tracking-wider whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-[2px_2px_0_0_rgba(0,0,0,0.5)]">
            Góp ý
            <div className="absolute top-1/2 -right-1 -translate-y-1/2 w-0 h-0 border-y-4 border-y-transparent border-l-4 border-l-black"></div>
          </div>
        </button>
      </div>

      <FeedbackWidget 
        isOpen={activeTab === 'feedback'} 
        onClose={() => setActiveTab(null)} 
      />
      <AITutor 
        isOpen={activeTab === 'ai'} 
        onClose={() => setActiveTab(null)} 
      />
    </>
  );
}
