"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';

type Props = {
  productId: string;
  slug: string;
  moduleType: string;
  moduleId: string;
  isCompleted: boolean;
  nextModuleId?: string | null;
};

export default function MarkCompleteButton({ productId, slug, moduleType, moduleId, isCompleted, nextModuleId }: Props) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleAction = async () => {
    if (isCompleted) {
      // Nếu đã xong, bấm vào sẽ nhảy sang bài tiếp theo (hoặc về list)
      if (nextModuleId) {
        router.push(`/dashboard/course/${slug}/module/${nextModuleId}`);
      } else {
        router.push(`/dashboard/course/${slug}`);
      }
      return;
    }

    // Nếu chưa xong thì tiến hành lưu DB
    setLoading(true);
    const res = await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: productId,
        module_type: moduleType,
        module_id: moduleId,
        is_completed: true,
      }),
    });

    if (res.ok) {
      toast.success("Hoàn thành xuất sắc! 🎉");
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF3000', '#0068FF', '#00B2FF', '#FFD700', '#10B981']
      });

      setTimeout(() => {
        if (nextModuleId) {
          router.push(`/dashboard/course/${slug}/module/${nextModuleId}`);
        } else {
          router.push(`/dashboard/course/${slug}`);
        }
        router.refresh();
        setLoading(false);
      }, 500);
    } else {
      const errorData = await res.json().catch(() => null);
      toast.error(`Có lỗi xảy ra: ${errorData?.error || 'Không xác định'}`);
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleAction}
      disabled={loading}
      className={`w-full md:w-auto px-8 py-4 font-black uppercase tracking-widest text-sm flex items-center justify-center gap-2 border-2 border-black transition-all shadow-[4px_4px_0_0_#000] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_#000] active:scale-[0.98] ${
        isCompleted
          ? 'bg-green-500 text-white hover:bg-green-600'
          : 'bg-[#FF3000] text-white hover:bg-black'
      } ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
    >
      {loading ? (
        <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span>
      ) : isCompleted ? (
        <span className="material-symbols-outlined text-lg">arrow_forward</span>
      ) : (
        <span className="material-symbols-outlined text-lg">check_circle</span>
      )}
      {isCompleted 
        ? (nextModuleId ? 'CHUYỂN BÀI TIẾP THEO' : 'QUAY LẠI DANH SÁCH') 
        : (nextModuleId ? 'HOÀN THÀNH & HỌC BÀI TIẾP' : 'HOÀN THÀNH KHÓA HỌC')}
    </button>
  );
}

