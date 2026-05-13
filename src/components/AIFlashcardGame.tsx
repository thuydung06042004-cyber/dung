"use client";

import { useState, useEffect } from "react";
import confetti from "canvas-confetti";

interface Flashcard {
  word: string;
  definition: string;
  example: string;
  options?: string[]; // Trả về từ AI
}

interface Props {
  moduleId: string;
  contentHtml: string;
}

export default function AIFlashcardGame({ moduleId, contentHtml }: Props) {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  
  // Các phase của game: 'learn' (lật thẻ) -> 'quiz' (trắc nghiệm) -> 'completed'
  const [phase, setPhase] = useState<'learn' | 'quiz' | 'completed'>('learn');
  const [quizScore, setQuizScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);

  const startGame = async () => {
    if (cards.length > 0) {
      setGameStarted(true);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai-flashcard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moduleId, contentHtml }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate flashcards");
      
      setCards(data.flashcards);
      setGameStarted(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNextFlashcard = () => {
    setIsFlipped(false);
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Chuyển sang phase Quiz
      setPhase('quiz');
      setCurrentIndex(0);
    }
  };

  const handleSelectOption = (option: string) => {
    if (selectedOption !== null) return; // Đã chọn rồi thì không cho chọn lại
    
    setSelectedOption(option);
    const correct = option === cards[currentIndex].definition;
    setIsAnswerCorrect(correct);
    
    if (correct) {
      setQuizScore(prev => prev + 1);
    }

    // Đợi 1.5s rồi tự động qua câu tiếp theo
    setTimeout(() => {
      if (currentIndex < cards.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setSelectedOption(null);
        setIsAnswerCorrect(null);
      } else {
        setPhase('completed');
        confetti({
          particleCount: 200,
          spread: 90,
          origin: { y: 0.6 },
          colors: ["#FF3000", "#FFD700", "#000000", "#FFFFFF"]
        });
      }
    }, 1500);
  };

  if (!gameStarted) {
    return (
      <div className="bg-[#FF3000] border-4 border-black p-8 text-center text-white shadow-[8px_8px_0_0_#000] my-8 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 text-[120px] opacity-20 material-symbols-outlined">style</div>
        <h3 className="text-3xl font-black uppercase tracking-tight mb-4">🎮 Ôn Tập Từ Vựng AI</h3>
        <p className="text-lg font-bold mb-6 max-w-2xl mx-auto opacity-90">
          Kitty AI sẽ tự động đọc bài học này và tạo ra một bộ thẻ Flashcard tương tác giúp bạn ghi nhớ từ vựng nhanh hơn!
        </p>
        <button
          onClick={startGame}
          disabled={loading}
          className="px-8 py-4 bg-black text-white border-4 border-white font-black uppercase tracking-widest text-lg hover:bg-white hover:text-black hover:border-black transition-all shadow-[6px_6px_0_0_rgba(255,255,255,0.5)] disabled:opacity-70 flex items-center gap-2 mx-auto"
        >
          {loading ? (
            <span className="material-symbols-outlined animate-spin">sync</span>
          ) : (
            <span className="material-symbols-outlined">play_arrow</span>
          )}
          {loading ? "ĐANG TẠO FLASHCARD..." : "BẮT ĐẦU CHƠI"}
        </button>
        {error && <p className="mt-4 text-white font-bold bg-black/30 p-2 inline-block">❌ {error}</p>}
      </div>
    );
  }

  if (phase === 'completed') {
    return (
      <div className="bg-[var(--color-brand-gold)] border-4 border-black p-12 text-center shadow-[8px_8px_0_0_#000] my-8">
        <span className="material-symbols-outlined text-6xl text-black mb-4">workspace_premium</span>
        <h3 className="text-3xl font-black uppercase tracking-tight mb-4">HOÀN THÀNH XUẤT SẮC! 🎉</h3>
        <p className="text-lg font-bold mb-2">Bạn đã ôn tập xong toàn bộ từ vựng.</p>
        <p className="text-xl font-black mb-8 text-[#FF3000]">Điểm Quiz: {quizScore} / {cards.length}</p>
        <button
          onClick={() => {
            setCurrentIndex(0);
            setIsFlipped(false);
            setPhase('learn');
            setQuizScore(0);
            setSelectedOption(null);
            setIsAnswerCorrect(null);
          }}
          className="px-8 py-4 bg-black text-white border-2 border-black font-black uppercase tracking-widest hover:bg-[#FF3000] hover:border-[#FF3000] transition-colors"
        >
          CHƠI LẠI TỪ ĐẦU
        </button>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  if (phase === 'quiz') {
    // Đảm bảo options tồn tại, nếu không có (do AI gen lỗi), tạo mảng fallback
    const options = currentCard.options || [currentCard.definition, "Lựa chọn sai 1", "Lựa chọn sai 2", "Lựa chọn sai 3"];

    return (
      <div className="bg-white border-4 border-black p-6 md:p-12 shadow-[8px_8px_0_0_#000] my-8 flex flex-col items-center relative overflow-hidden">
        <div className="flex justify-between w-full max-w-2xl mb-8 text-xs font-black uppercase tracking-widest text-gray-500">
          <span>AI QUIZ TEST</span>
          <span>Câu {currentIndex + 1} / {cards.length}</span>
        </div>

        <h4 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4 text-center">{currentCard.word}</h4>
        <p className="text-gray-500 italic mb-8 text-center max-w-lg">"{currentCard.example}"</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
          {options.map((opt, idx) => {
            let btnClass = "border-2 border-black p-4 text-center font-bold hover:bg-gray-100 transition-colors cursor-pointer text-lg";
            
            if (selectedOption) {
              btnClass = "border-2 p-4 text-center font-bold transition-colors text-lg opacity-60 cursor-not-allowed";
              if (opt === currentCard.definition) {
                btnClass = "border-2 border-green-600 bg-green-100 text-green-800 p-4 text-center font-bold text-lg shadow-[4px_4px_0_0_#16a34a]"; // Đáp án đúng
              } else if (opt === selectedOption) {
                btnClass = "border-2 border-red-600 bg-red-100 text-red-800 p-4 text-center font-bold text-lg shadow-[4px_4px_0_0_#dc2626]"; // Chọn sai
              }
            }

            return (
              <div 
                key={idx} 
                className={btnClass}
                onClick={() => handleSelectOption(opt)}
              >
                {opt}
              </div>
            );
          })}
        </div>

        {selectedOption !== null && (
          <div className="mt-8 text-center animate-bounce">
            {isAnswerCorrect ? (
              <span className="text-green-600 font-black uppercase flex items-center gap-2 justify-center"><span className="material-symbols-outlined">check_circle</span> Chính xác! Đang qua câu tiếp...</span>
            ) : (
              <span className="text-red-600 font-black uppercase flex items-center gap-2 justify-center"><span className="material-symbols-outlined">cancel</span> Sai rồi! Đang qua câu tiếp...</span>
            )}
          </div>
        )}
      </div>
    );
  }

  // Phase 'learn' (Mặc định)
  return (
    <div className="bg-gray-100 border-4 border-black p-6 md:p-12 shadow-[8px_8px_0_0_#000] my-8 flex flex-col items-center">
      <div className="flex justify-between w-full max-w-2xl mb-4 text-xs font-black uppercase tracking-widest text-gray-500">
        <span>AI FLASHCARD</span>
        <span>{currentIndex + 1} / {cards.length}</span>
      </div>

      <div 
        className="w-full max-w-2xl aspect-[3/2] [perspective:1000px] cursor-pointer relative"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className={`w-full h-full transition-transform duration-500 [transform-style:preserve-3d] relative ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}>
          {/* Front */}
          <div className="absolute w-full h-full [backface-visibility:hidden] bg-white border-4 border-black shadow-[8px_8px_0_0_#000] flex flex-col items-center justify-center p-8 text-center">
            <span className="text-5xl md:text-6xl font-black uppercase tracking-tight mb-2 text-[#FF3000]">{currentCard.word}</span>
            <span className="material-symbols-outlined text-gray-300 mt-4 animate-bounce">touch_app</span>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mt-2">Nhấn để lật</p>
          </div>
          
          {/* Back */}
          <div className="absolute w-full h-full [backface-visibility:hidden] bg-black border-4 border-black shadow-[8px_8px_0_0_#FF3000] flex flex-col items-center justify-center p-8 text-center [transform:rotateY(180deg)] text-white">
            <h4 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-4 text-[var(--color-brand-gold)]">{currentCard.definition}</h4>
            <div className="w-12 h-1 bg-white/20 mb-4"></div>
            <p className="text-lg font-medium italic opacity-90 max-w-md">"{currentCard.example}"</p>
          </div>
        </div>
      </div>

      <div className="mt-12 flex gap-4 w-full max-w-2xl justify-between">
        <button
          onClick={() => {
            setIsFlipped(false);
            if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
          }}
          disabled={currentIndex === 0}
          className="px-6 py-3 border-2 border-black font-black uppercase tracking-widest disabled:opacity-30 hover:bg-gray-200 transition-colors bg-white flex items-center gap-2"
        >
          <span className="material-symbols-outlined">arrow_back</span>
          Quay lại
        </button>

        {isFlipped ? (
           <button
            onClick={(e) => {
              e.stopPropagation();
              handleNextFlashcard();
            }}
            className="px-8 py-3 bg-[#FF3000] text-white border-2 border-black font-black uppercase tracking-widest hover:bg-black hover:text-white transition-colors shadow-[4px_4px_0_0_#000] flex items-center gap-2"
          >
            {currentIndex === cards.length - 1 ? 'Chuyển sang Luyện Tập' : 'Tiếp Theo'}
            <span className="material-symbols-outlined">{currentIndex === cards.length - 1 ? 'sports_esports' : 'arrow_forward'}</span>
          </button>
        ) : (
          <div className="px-8 py-3 text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center">
            Lật thẻ để tiếp tục
          </div>
        )}
      </div>
    </div>
  );
}
