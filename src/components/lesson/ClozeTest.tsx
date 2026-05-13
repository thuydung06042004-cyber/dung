"use client";

import { useState } from "react";

interface ClozeTestProps {
  sentence: string; // e.g., "I [go] to school every day."
  answer: string;
  explanation?: string;
}

export default function ClozeTest({ sentence, answer, explanation }: ClozeTestProps) {
  const [userInput, setUserInput] = useState("");
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showExplanation, setShowExplanation] = useState(false);

  // Split sentence by [target]
  const parts = sentence.split(/\[.*?\]/);

  const checkAnswer = () => {
    if (userInput.trim().toLowerCase() === answer.toLowerCase()) {
      setStatus('correct');
      setShowExplanation(true);
    } else {
      setStatus('wrong');
    }
  };

  return (
    <div className="border-4 border-black bg-white p-6 md:p-8 shadow-[8px_8px_0_0_#000] my-8">
      <div className="flex items-center gap-2 mb-6">
        <span className="material-symbols-outlined text-[var(--color-brand-blue)]">edit_note</span>
        <span className="text-xs font-black uppercase tracking-widest text-gray-400">THỬ THÁCH ĐIỀN TỪ</span>
      </div>

      <div className="text-xl font-bold leading-relaxed mb-8 flex flex-wrap items-center gap-2">
        {parts[0]}
        <input
          type="text"
          value={userInput}
          onChange={(e) => {
            setUserInput(e.target.value);
            setStatus('idle');
          }}
          className={`border-b-4 border-black px-2 py-1 w-32 text-center outline-none transition-colors ${
            status === 'correct' ? 'text-green-600 border-green-600' : 
            status === 'wrong' ? 'text-red-600 border-red-600' : 'text-black'
          }`}
          placeholder="..."
        />
        {parts[1]}
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <button
          onClick={checkAnswer}
          className="w-full md:w-auto bg-black text-white px-8 py-3 font-black uppercase tracking-widest text-sm hover:bg-[#FF3000] transition-all shadow-[4px_4px_0_0_#555] active:translate-y-1 active:shadow-none"
        >
          KIỂM TRA
        </button>
        
        {status === 'wrong' && (
          <p className="text-red-600 font-black text-xs uppercase animate-bounce">Sai rồi, thử lại nhé! 🔥</p>
        )}
      </div>

      {showExplanation && explanation && (
        <div className="mt-8 p-6 bg-blue-50 border-2 border-black border-dashed">
          <p className="text-xs font-black uppercase tracking-widest text-blue-600 mb-2">BÍ KÍP GIẢI THÍCH:</p>
          <p className="text-sm font-bold text-gray-700">{explanation}</p>
        </div>
      )}
    </div>
  );
}
