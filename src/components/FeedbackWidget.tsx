"use client";

import { useState, useEffect, useRef } from "react";

// ---- Confetti mini (canvas) ----
function Confetti({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = 320; canvas.height = 200;
    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * 320, y: Math.random() * -50,
      vx: (Math.random() - 0.5) * 3, vy: Math.random() * 3 + 1,
      color: ["#FF2A2A","#00E5BF","#FFD700","#FF69B4","#7C3AED"][Math.floor(Math.random()*5)],
      size: Math.random() * 6 + 3, rotation: Math.random() * 360, rv: (Math.random()-0.5)*8,
    }));
    let frame: number;
    const draw = () => {
      ctx.clearRect(0, 0, 320, 200);
      particles.forEach(p => {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation * Math.PI / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
        ctx.restore();
        p.x += p.vx; p.y += p.vy; p.rotation += p.rv;
      });
      frame = requestAnimationFrame(draw);
    };
    draw();
    const t = setTimeout(() => cancelAnimationFrame(frame), 2000);
    return () => { cancelAnimationFrame(frame); clearTimeout(t); };
  }, [active]);
  if (!active) return null;
  return (
    <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-10" style={{ borderRadius: 16 }} />
  );
}

// ---- Rating faces ----
const FACES = [
  { emoji: "😠", label: "Rất tệ", color: "#ef4444" },
  { emoji: "😐", label: "Bình thường", color: "#f97316" },
  { emoji: "🙂", label: "Ổn", color: "#eab308" },
  { emoji: "😍", label: "Rất thích", color: "#22c55e" },
  { emoji: "🤩", label: "Tuyệt vời!", color: "#8b5cf6" },
];

const TYPES = [
  { value: "bug", label: "Báo lỗi", icon: "🐛" },
  { value: "suggestion", label: "Đề xuất", icon: "💡" },
  { value: "other", label: "Khác", icon: "❤️" },
];

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

// ---- Main Widget ----
export default function FeedbackWidget({ isOpen, onClose }: Props) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<"form" | "success">("form");
  const [type, setType] = useState("suggestion");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confetti, setConfetti] = useState(false);
  const [btnShake, setBtnShake] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Đóng bằng ESC
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") closePopup(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  if (!mounted) return null;

  const activeRating = hoverRating || rating;

  const closePopup = () => { onClose(); setTimeout(() => { setStep("form"); setRating(0); setContent(""); setConfetti(false); }, 400); };

  const handleSubmit = async () => {
    if (!rating) { setError("Hãy chọn cảm xúc của bạn nhé! 😊"); return; }
    if (!content.trim()) { setError("Đừng để trống nội dung nha! ✨"); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, rating, content, page_url: window.location.pathname }),
      });
      const data = await res.json();
      if (data.success) {
        setStep("success");
        setConfetti(true);
        setTimeout(() => closePopup(), 2500);
      } else {
        setError(data.message || "Có lỗi, thử lại nha! 🙏");
      }
    } catch { setError("Lỗi kết nối, thử lại nhé! 🙏"); }
    finally { setLoading(false); }
  };

  const handleBtnHover = () => { setBtnShake(true); setTimeout(() => setBtnShake(false), 500); };

  return (
    <>
      {/* CSS animations */}
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px) scale(0.95); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes bounceIn {
          0%   { transform: scale(0.7); opacity: 0; }
          60%  { transform: scale(1.08); opacity: 1; }
          100% { transform: scale(1); }
        }
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20%     { transform: translateX(-4px); }
          40%     { transform: translateX(4px); }
          60%     { transform: translateX(-3px); }
          80%     { transform: translateX(3px); }
        }
        @keyframes faceBounce {
          0%,100% { transform: scale(1); }
          50%     { transform: scale(1.25) rotate(-5deg); }
        }
        @keyframes successPop {
          0%   { transform: scale(0.8); opacity: 0; }
          70%  { transform: scale(1.05); opacity: 1; }
          100% { transform: scale(1); }
        }
        @keyframes pulse-dot {
          0%,100% { opacity: 1; } 50% { opacity: 0.4; }
        }
        .feedback-popup { animation: slideUp 0.3s cubic-bezier(.34,1.56,.64,1) forwards; }
        .feedback-btn-bounce { animation: bounceIn 0.4s ease forwards; }
        .feedback-shake { animation: shake 0.4s ease; }
        .face-item { transition: transform 0.15s ease; cursor: pointer; }
        .face-item:hover { animation: faceBounce 0.3s ease; }
        .face-active { transform: scale(1.3) !important; }
        .success-pop { animation: successPop 0.5s cubic-bezier(.34,1.56,.64,1) forwards; }
        .pulse-dot { animation: pulse-dot 1.2s ease infinite; }
      `}</style>

      {/* BACKDROP */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[95] bg-black/40 backdrop-blur-[2px]"
          onClick={closePopup}
        />
      )}

      {/* POPUP */}
      {isOpen && (
        <div
          className="fixed bottom-6 right-[92px] z-[100] w-[340px] max-w-[calc(100vw-100px)] bg-white dark:bg-[#1A1A1A] border-2 border-black dark:border-white/30 shadow-[8px_8px_0_0_#000] dark:shadow-[8px_8px_0_0_rgba(255,255,255,0.2)] overflow-hidden feedback-popup"
          onClick={e => e.stopPropagation()}
          style={{ borderRadius: 0 }}
        >
          {/* Confetti overlay */}
          <div className="relative">
            <Confetti active={confetti} />
          </div>

          {step === "form" ? (
            <>
              {/* HEADER */}
              <div className="bg-gradient-to-r from-[#FF2A2A] to-[#FF6B00] px-5 py-4 flex items-center justify-between">
                <div>
                  <h3 className="font-black text-white text-sm uppercase tracking-widest leading-tight">
                    💬 Góp Ý Cho Ms Kitty
                  </h3>
                  <p className="text-white/70 text-[10px] font-medium mt-0.5">Mình luôn lắng nghe cậu! ✨</p>
                </div>
                <button onClick={closePopup} className="text-white/60 hover:text-white text-lg leading-none transition-colors ml-2">✕</button>
              </div>

              <div className="p-5 space-y-4">
                {/* TYPE */}
                <div className="flex gap-2">
                  {TYPES.map(t => (
                    <button
                      key={t.value}
                      onClick={() => setType(t.value)}
                      className={`flex-1 py-2 px-1 border-2 text-[10px] font-black uppercase tracking-wide transition-all flex flex-col items-center gap-1 ${
                        type === t.value
                          ? "border-[#FF2A2A] bg-[#FF2A2A]/10 text-[#FF2A2A]"
                          : "border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-400"
                      }`}
                    >
                      <span className="text-lg">{t.icon}</span>
                      {t.label}
                    </button>
                  ))}
                </div>

                {/* RATING FACES */}
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
                    Cảm xúc của cậu hôm nay? *
                  </p>
                  <div className="flex justify-between items-center">
                    {FACES.map((f, i) => {
                      const val = i + 1;
                      const isActive = activeRating === val;
                      return (
                        <div key={val} className="flex flex-col items-center gap-1">
                          <button
                            className={`face-item text-3xl transition-all ${isActive ? "face-active" : "opacity-50 hover:opacity-80"}`}
                            style={isActive ? { filter: `drop-shadow(0 0 8px ${f.color})` } : {}}
                            onClick={() => setRating(val)}
                            onMouseEnter={() => setHoverRating(val)}
                            onMouseLeave={() => setHoverRating(0)}
                            title={f.label}
                          >
                            {f.emoji}
                          </button>
                          {isActive && (
                            <span className="text-[9px] font-bold" style={{ color: f.color }}>{f.label}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* TEXTAREA */}
                <div>
                  <textarea
                    rows={3}
                    placeholder="Đừng ngại, góp ý gì cũng tốt ✨"
                    value={content}
                    onChange={e => { setContent(e.target.value); setError(""); }}
                    className="w-full border-2 border-gray-200 dark:border-gray-600 p-3 text-sm font-medium focus:outline-none focus:border-[#00E5BF] dark:bg-[#2A2A2A] dark:text-white resize-none transition-colors placeholder-gray-400"
                    maxLength={500}
                  />
                  <div className="flex justify-between mt-1">
                    {error && <p className="text-[10px] text-[#FF2A2A] font-bold">{error}</p>}
                    <p className="text-[10px] text-gray-400 font-medium ml-auto">{content.length}/500</p>
                  </div>
                </div>

                {/* SUBMIT BUTTON */}
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  onMouseEnter={handleBtnHover}
                  className={`w-full py-3.5 font-black text-sm uppercase tracking-widest text-white border-2 border-transparent transition-all ${
                    loading ? "opacity-60 cursor-not-allowed" : "hover:brightness-110"
                  } ${btnShake ? "feedback-shake" : ""}`}
                  style={{ background: "linear-gradient(135deg, #FF2A2A 0%, #FF6B00 100%)" }}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="inline-block w-2 h-2 bg-white rounded-full pulse-dot" />
                      Đang gửi...
                    </span>
                  ) : (
                    "🚀 Gửi Góp Ý Ngay"
                  )}
                </button>

                <p className="text-center text-[10px] text-gray-400 font-medium">
                  🔒 Góp ý ẩn danh. Ms Kitty đọc hết nha!
                </p>
              </div>
            </>
          ) : (
            /* SUCCESS STATE */
            <div className="p-8 text-center success-pop">
              <div className="text-6xl mb-4">💖</div>
              <h3 className="font-black text-lg uppercase tracking-tight mb-2">
                Cảm ơn cậu rất nhiều!
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                Góp ý của cậu sẽ giúp tụi mình<br />cải thiện nhiều lắm đó! 🌟
              </p>
              <div className="mt-4 flex items-center justify-center gap-1">
                {Array.from({length: rating}).map((_, i) => (
                  <span key={i} className="text-xl">{FACES[i]?.emoji}</span>
                ))}
              </div>
              <p className="text-[10px] text-gray-400 mt-4 font-bold uppercase tracking-widest">
                Tự đóng sau 2 giây...
              </p>
            </div>
          )}
        </div>
      )}
    </>
  );
}
