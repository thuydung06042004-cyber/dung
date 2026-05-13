"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

type Props = {
  productId: string;
  slug: string;
  moduleId: string;
  moduleType: string;
  isCompleted: boolean;
  nextModuleId: string | null;
};

export default function FocusModeWrapper({ productId, slug, moduleId, moduleType, isCompleted, nextModuleId }: Props) {
  const [focusMode, setFocusMode] = useState(false);
  const [marking, setMarking] = useState(false);
  const [done, setDone] = useState(isCompleted);
  const router = useRouter();

  // Thoát Focus Mode bằng ESC
  const exitFocus = useCallback(() => {
    setFocusMode(false);
    document.documentElement.classList.remove("focus-mode-active");
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") exitFocus();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [exitFocus]);

  const enterFocus = () => {
    setFocusMode(true);
    document.documentElement.classList.add("focus-mode-active");
    // Scroll lên đầu nội dung
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const markComplete = async () => {
    setMarking(true);
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_id: productId,
        module_type: moduleType,
        module_id: moduleId,
        is_completed: true,
      }),
    });
    if (res.ok) {
      setDone(true);
      router.refresh();
      if (nextModuleId) {
        setTimeout(() => {
          router.push(`/dashboard/course/${slug}/module/${nextModuleId}`);
        }, 800);
      }
    }
    setMarking(false);
    exitFocus();
  };

  return (
    <>
      {/* Nút FOCUS MODE — hiện trong trang bình thường */}
      {!focusMode && (
        <button
          onClick={enterFocus}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-black text-white border-2 border-black px-5 py-3 font-black text-xs uppercase tracking-widest hover:bg-[#FF3000] hover:border-[#FF3000] transition-all shadow-[4px_4px_0_0_rgba(0,0,0,0.3)] dark:bg-white dark:text-black dark:border-white"
          title="Vào chế độ học tập tập trung"
        >
          <span className="material-symbols-outlined text-base">fullscreen</span>
          FOCUS MODE
        </button>
      )}

      {/* Focus Mode Bottom Bar */}
      {focusMode && (
        <div className="fixed bottom-0 left-0 right-0 z-[200] bg-black border-t-2 border-white/20 px-6 py-4 flex items-center justify-between gap-4">
          <button
            onClick={exitFocus}
            className="flex items-center gap-2 text-white/60 hover:text-white text-xs font-black uppercase tracking-widest transition-colors"
          >
            <span className="material-symbols-outlined text-base">fullscreen_exit</span>
            THOÁT FOCUS (ESC)
          </button>

          <div className="flex items-center gap-2 text-white/40 text-[10px] font-bold uppercase tracking-widest hidden md:flex">
            <span className="material-symbols-outlined text-sm">keyboard</span>
            Nhấn ESC để thoát
          </div>

          <button
            onClick={markComplete}
            disabled={marking || done}
            className={`flex items-center gap-2 px-6 py-3 font-black text-xs uppercase tracking-widest border-2 transition-all ${
              done
                ? "bg-green-600 border-green-600 text-white cursor-default"
                : "bg-[#FF3000] border-[#FF3000] text-white hover:bg-white hover:text-black hover:border-white"
            } disabled:opacity-60`}
          >
            {marking ? (
              <><span className="material-symbols-outlined text-base animate-spin">progress_activity</span> ĐANG LƯU...</>
            ) : done ? (
              <><span className="material-symbols-outlined text-base">check_circle</span> ĐÃ HOÀN THÀNH</>
            ) : (
              <><span className="material-symbols-outlined text-base">task_alt</span> HOÀN THÀNH BÀI NÀY</>
            )}
          </button>
        </div>
      )}

      {/* Focus mode padding bottom khi đang active */}
      {focusMode && <div className="h-20" />}
    </>
  );
}
