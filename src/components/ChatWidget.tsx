'use client';

import { useState, useRef, useEffect } from 'react';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);

  // Thay bằng link Zalo / Messenger thật của trung tâm
  const zaloLink = "https://zalo.me/0909090909"; 
  const messLink = "https://m.me/mskittyenglish";

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (widgetRef.current && !widgetRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div ref={widgetRef} className="fixed bottom-4 left-4 md:bottom-6 md:left-6 z-[100] flex flex-col items-start gap-3">
      {/* Options Dropup */}
      <div className="flex flex-col gap-3">
        <a 
          href={zaloLink} 
          target="_blank" 
          rel="noopener noreferrer"
          aria-label="Chat qua Zalo"
          className={`flex items-center gap-3 bg-white border-2 border-black p-2 pr-4 shadow-[4px_4px_0_0_#000] hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[6px_6px_0_0_#000] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF3000] transition-all duration-300 origin-bottom group ${
            isOpen ? 'opacity-100 scale-100 translate-y-0 delay-[50ms]' : 'opacity-0 scale-50 translate-y-10 pointer-events-none delay-0'
          }`}
        >
          <div className="w-10 h-10 bg-[#0068FF] rounded-none flex items-center justify-center font-black text-white text-xl border-2 border-black">
            Z
          </div>
          <span className="font-black uppercase tracking-widest text-sm">Chat Zalo</span>
        </a>

        <a 
          href={messLink} 
          target="_blank" 
          rel="noopener noreferrer"
          aria-label="Chat qua Messenger"
          className={`flex items-center gap-3 bg-white border-2 border-black p-2 pr-4 shadow-[4px_4px_0_0_#000] hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[6px_6px_0_0_#000] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF3000] transition-all duration-300 origin-bottom group ${
            isOpen ? 'opacity-100 scale-100 translate-y-0 delay-[100ms]' : 'opacity-0 scale-50 translate-y-10 pointer-events-none delay-0'
          }`}
        >
          <div className="w-10 h-10 bg-[#00B2FF] rounded-none flex items-center justify-center font-black text-white text-xl border-2 border-black">
            M
          </div>
          <span className="font-black uppercase tracking-widest text-sm">Messenger</span>
        </a>
      </div>

      {/* Main Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Đóng menu chat" : "Mở menu chat"}
        className="w-14 h-14 md:w-16 md:h-16 bg-[#FF3000] border-4 border-black shadow-[6px_6px_0_0_#000] flex items-center justify-center hover:bg-[var(--color-brand-gold)] hover:-translate-y-2 hover:-translate-x-2 hover:shadow-[10px_10px_0_0_#000] focus:outline-none focus-visible:ring-4 focus-visible:ring-black transition-all duration-200 group relative"
      >
        {isOpen ? (
          <span className="material-symbols-outlined text-white group-hover:text-black text-2xl md:text-3xl transition-transform group-hover:rotate-90">
            close
          </span>
        ) : (
          <span className="material-symbols-outlined text-white group-hover:text-black text-2xl md:text-3xl transition-transform group-hover:scale-110 group-hover:-rotate-12">
            forum
          </span>
        )}
        
        {/* Tooltip */}
        {!isOpen && (
          <div className="hidden md:block absolute left-full ml-4 top-1/2 -translate-y-1/2 bg-white border-2 border-black px-3 py-1 font-black text-[10px] uppercase tracking-widest whitespace-nowrap shadow-[4px_4px_0_0_#000] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            CẦN HỖ TRỢ?
            {/* Tam giác chỉ vào nút */}
            <div className="absolute top-1/2 -left-[6px] -translate-y-1/2 w-0 h-0 border-y-[6px] border-y-transparent border-r-[6px] border-r-black"></div>
          </div>
        )}
      </button>
    </div>
  );
}
