"use client";

import { useState } from "react";

interface FlashcardProps {
  front: string;
  back: string;
  hint?: string;
}

export default function Flashcard({ front, back, hint }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className="perspective-1000 w-full max-w-[300px] h-[200px] cursor-pointer group"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div className={`relative w-full h-full transition-transform duration-500 preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
        {/* Front */}
        <div className="absolute inset-0 backface-hidden border-4 border-black bg-white flex flex-col items-center justify-center p-6 shadow-[8px_8px_0_0_#000] group-hover:shadow-[4px_4px_0_0_#000] group-hover:translate-x-1 group-hover:translate-y-1 transition-all">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2">QUYẾN RŨ</span>
          <h3 className="text-2xl font-black text-center uppercase tracking-tight">{front}</h3>
          <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="material-symbols-outlined text-[#FF3000]">touch_app</span>
          </div>
        </div>

        {/* Back */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 border-4 border-black bg-black text-white flex flex-col items-center justify-center p-6 shadow-[8px_8px_0_0_#FF3000]">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#FF3000] mb-2">BÍ KÍP</span>
          <h3 className="text-xl font-black text-center uppercase tracking-tight">{back}</h3>
          {hint && (
            <p className="mt-2 text-xs font-bold text-gray-400 text-center italic">({hint})</p>
          )}
        </div>
      </div>
    </div>
  );
}
