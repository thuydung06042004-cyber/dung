"use client";

import Navigation from '@/components/Navigation';
import { createClient } from '@/utils/supabase/client';
import { useSearchParams, useRouter } from 'next/navigation';
import { useState, Suspense } from 'react';

const pathOptions = [
  { weeks: 8,  label: 'CHUẨN 8 TUẦN', desc: 'Lộ trình tiêu chuẩn, phù hợp cho học sinh có nền tảng sơ bộ. Mỗi tuần học 5-6 tiếng.', icon: 'trending_up', color: '#FF3000' },
  { weeks: 12, label: 'CHẬM RÃI 12 TUẦN', desc: 'Dành cho bạn muốn học chắc từng bước. Mỗi tuần chỉ cần 3-4 tiếng.', icon: 'self_improvement', color: 'var(--color-brand-blue)' },
  { weeks: 16, label: 'THOẢI MÁI 16 TUẦN', desc: 'Không vội, mỗi tuần dành 2-3 tiếng. Phù hợp khi còn nhiều thời gian trước kỳ thi.', icon: 'spa', color: 'var(--color-brand-gold)' },
  { weeks: 20, label: 'TỪ TỪ 20 TUẦN', desc: 'Kế hoạch 5 tháng, mỗi tuần chỉ cần 1.5-2 tiếng. Phù hợp học song song nhiều môn.', icon: 'balance', color: 'var(--color-brand-pink)' },
  { weeks: 52, label: 'MARATHON 1 NĂM', desc: 'Dành cho bạn chuẩn bị sớm. Mỗi tuần chỉ cần 1 tiếng, kiên trì cực cao.', icon: 'emoji_events', color: '#000' },
];

function SetupPathContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const productId = searchParams.get('productId');
  const [selectedWeeks, setSelectedWeeks] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedWeeks || !productId) return;
    setIsSubmitting(true);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      router.push('/login');
      return;
    }

    const { error } = await supabase
      .from('user_learning_path')
      .upsert({
        user_id: user.id,
        product_id: productId,
        target_weeks: selectedWeeks,
        start_date: new Date().toISOString().split('T')[0],
      }, { onConflict: 'user_id,product_id' });

    if (error) {
      console.error(error);
      alert('Có lỗi xảy ra. Vui lòng thử lại!');
    } else {
      router.push(`/dashboard/course/${productId}`);
    }
    setIsSubmitting(false);
  };

  if (!productId) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <p className="font-black uppercase tracking-widest text-gray-400">Thiếu thông tin sản phẩm</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-black flex flex-col">
      <Navigation />
      <main className="flex-grow container mx-auto px-4 md:px-8 py-8 md:py-16 max-w-4xl">
        <div className="text-center mb-12">
          <span className="material-symbols-outlined text-6xl text-[var(--color-brand-blue)] mb-4 block">route</span>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-4">
            CHỌN LỘ TRÌNH HỌC
          </h1>
          <p className="text-gray-500 font-medium text-lg max-w-xl mx-auto">
            Mỗi người có tốc độ học khác nhau. Hãy chọn lộ trình phù hợp với lịch trình và năng lực hiện tại của bạn.
          </p>
        </div>

        <div className="space-y-4 mb-12">
          {pathOptions.map(opt => (
            <button
              key={opt.weeks}
              onClick={() => setSelectedWeeks(opt.weeks)}
              className={`w-full text-left border-2 p-6 md:p-8 flex items-center gap-6 transition-all hover:-translate-y-0.5 ${
                selectedWeeks === opt.weeks
                  ? 'border-black bg-white shadow-[8px_8px_0_0_#000] scale-[1.02]'
                  : 'border-gray-200 bg-white hover:border-black'
              }`}
            >
              <span
                className="material-symbols-outlined text-4xl flex-shrink-0"
                style={{ color: opt.color }}
              >
                {opt.icon}
              </span>
              <div className="flex-1">
                <h3 className="text-lg md:text-xl font-black uppercase tracking-tight">{opt.label}</h3>
                <p className="text-sm text-gray-600 font-medium mt-1">{opt.desc}</p>
              </div>
              <div className={`w-6 h-6 border-2 border-black flex-shrink-0 flex items-center justify-center transition-colors ${
                selectedWeeks === opt.weeks ? 'bg-[#FF3000]' : 'bg-white'
              }`}>
                {selectedWeeks === opt.weeks && (
                  <span className="material-symbols-outlined text-white text-sm">check</span>
                )}
              </div>
            </button>
          ))}
        </div>

        <button
          onClick={handleSubmit}
          disabled={!selectedWeeks || isSubmitting}
          className={`w-full p-5 font-black uppercase tracking-widest text-sm flex justify-center items-center gap-2 border-2 border-black transition-all ${
            selectedWeeks && !isSubmitting
              ? 'bg-black text-white hover:bg-[#FF3000] hover:border-[#FF3000] shadow-[4px_4px_0_0_#FF3000]'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {isSubmitting ? 'ĐANG LƯU...' : 'BẮT ĐẦU HỌC NGAY'} <span className="material-symbols-outlined text-sm">arrow_forward</span>
        </button>
      </main>
    </div>
  );
}

export default function SetupPathPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAFA]" />}>
      <SetupPathContent />
    </Suspense>
  );
}
