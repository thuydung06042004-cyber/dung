"use client";

import { useState, useCallback, useEffect } from 'react';
import NoteSection from './NoteSection';
import AITutor from './AITutor';

type Props = {
  productId: string;
  moduleId: string;
  initialNote: string;
  slug: string;
  moduleType: string;
  isCompleted: boolean;
  nextModuleId: string | null;
};

export default function KittySidebar({ 
  productId, 
  moduleId, 
  initialNote,
  slug,
  moduleType,
  isCompleted,
  nextModuleId
}: Props) {
  const [activeTab, setActiveTab] = useState<'none' | 'notes' | 'ai' | 'feedback' | 'focus'>('none');
  const [focusActive, setFocusActive] = useState(false);

  const tabs = [
    { id: 'focus', icon: 'fullscreen', label: 'FOCUS MODE', color: 'bg-black text-white' },
    { id: 'ai', icon: 'smart_toy', label: 'TUTOR AI', color: 'bg-[#EECB4D]' },
    { id: 'notes', icon: 'edit_note', label: 'SỔ TAY', color: 'bg-[#FF3000] text-white' },
    { id: 'feedback', icon: 'chat_bubble', label: 'FEEDBACK', color: 'bg-[#9EC6DF]' },
  ];

  const toggleTab = (id: any) => {
    if (id === 'focus') {
        enterFocus();
        return;
    }
    setActiveTab(activeTab === id ? 'none' : id);
  };

  const enterFocus = () => {
    document.documentElement.classList.add("focus-mode-active");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setFocusActive(true);
  };

  const exitFocus = useCallback(() => {
    document.documentElement.classList.remove("focus-mode-active");
    setFocusActive(false);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") exitFocus();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [exitFocus]);

  return (
    <>
      {/* Vertical Action Bar (Right Sidebar) */}
      {!focusActive && (
        <div className="fixed right-0 top-1/2 -translate-y-1/2 z-[100] flex flex-col gap-2 p-2 bg-black border-l-4 border-black shadow-[-4px_0_0_0_#000]">
            {tabs.map((tab) => (
            <button
                key={tab.id}
                onClick={() => toggleTab(tab.id)}
                className={`w-12 h-12 border-2 border-black flex flex-col items-center justify-center transition-all hover:-translate-x-1 hover:shadow-[4px_0_0_0_#000] group relative ${
                activeTab === tab.id ? 'translate-x-[-8px] shadow-[4px_0_0_0_#000] ' + tab.color : 'bg-white'
                } ${activeTab !== 'none' && activeTab !== tab.id ? 'opacity-50' : ''}`}
                title={tab.label}
            >
                <span className={`material-symbols-outlined text-2xl font-black ${activeTab === tab.id ? '' : 'text-black'}`}>
                {tab.icon}
                </span>
                <span className="absolute right-14 bg-black text-white px-3 py-1 text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border-2 border-white pointer-events-none">
                {tab.label}
                </span>
            </button>
            ))}
        </div>
      )}

      {/* Pop-out Drawers */}
      <div className={`fixed top-0 right-0 h-full bg-white border-l-8 border-black z-[110] transition-all duration-300 ease-out transform shadow-[-20px_0_60px_rgba(0,0,0,0.2)] ${
        activeTab !== 'none' ? 'translate-x-0 w-full md:w-[450px]' : 'translate-x-full w-0'
      }`}>
        <div className="h-full flex flex-col p-8 pt-24 overflow-y-auto no-scrollbar relative">
          
          {/* Header */}
          <div className="flex justify-between items-center mb-8 border-b-4 border-black pb-4">
             <div className="flex items-center gap-3">
                <div className={`w-10 h-10 border-4 border-black flex items-center justify-center shadow-[4px_4px_0_0_#000] ${
                  tabs.find(t => t.id === activeTab)?.color
                }`}>
                   <span className="material-symbols-outlined text-xl font-black">
                     {tabs.find(t => t.id === activeTab)?.icon}
                   </span>
                </div>
                <h2 className="text-xl font-black uppercase tracking-tighter">
                  {tabs.find(t => t.id === activeTab)?.label}
                </h2>
             </div>
             <button onClick={() => setActiveTab('none')} className="hover:rotate-90 transition-transform">
                <span className="material-symbols-outlined text-2xl font-black">close</span>
             </button>
          </div>

          {/* Tab Content */}
          <div className="flex-grow">
            {activeTab === 'notes' && (
              <div className="h-full">
                <NoteSection productId={productId} moduleId={moduleId} initialContent={initialNote} isDrawer={true} />
              </div>
            )}
            
            {activeTab === 'ai' && (
              <div className="h-full -mx-8 -mb-8">
                <AITutor isEmbedded={true} />
              </div>
            )}

            {activeTab === 'feedback' && (
              <div className="space-y-6">
                <p className="font-bold text-gray-500 uppercase tracking-widest text-xs">Phản hồi của bạn giúp Ms. Kitty hoàn thiện hơn!</p>
                <textarea className="w-full h-40 border-4 border-black p-4 focus:outline-none focus:ring-0 text-sm font-medium" placeholder="Bạn thấy bài học này thế nào?..." />
                <button className="w-full bg-black text-white p-4 font-black uppercase tracking-widest hover:bg-[#FF3000] transition-colors">
                   GỬI PHẢN HỒI
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Focus Mode Bottom Bar Overlay */}
      {focusActive && (
        <div className="fixed bottom-0 left-0 right-0 z-[200] bg-black border-t-2 border-white/20 px-6 py-4 flex items-center justify-between gap-4">
           <button
            onClick={exitFocus}
            className="flex items-center gap-2 text-white/60 hover:text-white text-xs font-black uppercase tracking-widest transition-colors"
          >
            <span className="material-symbols-outlined text-base">fullscreen_exit</span>
            THOÁT FOCUS (ESC)
          </button>
          <div className="text-white text-[10px] font-black uppercase tracking-widest animate-pulse">
             ĐANG TRONG CHẾ ĐỘ TẬP TRUNG CAO ĐỘ ⚡
          </div>
        </div>
      )}

      {/* Overlay to close when clicking outside */}
      {activeTab !== 'none' && (
        <div 
          onClick={() => setActiveTab('none')}
          className="fixed inset-0 bg-black/10 backdrop-blur-sm z-[105]" 
        />
      )}
    </>
  );
}
