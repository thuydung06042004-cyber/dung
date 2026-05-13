"use client";

interface BadgeProps {
  id: string;
  name: string;
  description: string;
  icon: string;
  isUnlocked: boolean;
  color: string;
}

const BADGE_LIST = [
  { id: 'nerd', name: 'MỌT SÁCH', desc: 'Hoàn thành 5 bài Ngữ pháp', icon: 'menu_book', color: 'var(--color-brand-blue)' },
  { id: 'warrior', name: 'CHIẾN BINH', desc: 'Hoàn thành 5 Đề thi', icon: 'swords', color: 'var(--color-brand-pink)' },
  { id: 'king', name: 'KING OF GRAMMAR', desc: 'Hoàn thành 10 bài Ngữ pháp', icon: 'military_tech', color: 'var(--color-brand-gold)' },
  { id: 'streak', name: 'KIÊN TRÌ', desc: 'Học 3 ngày liên tiếp', icon: 'local_fire_department', color: '#FF3000' },
];

export default function Badges({ progressData }: { progressData: any[] }) {
  const grammarCount = progressData.filter(p => p.module_type === 'grammar' && p.is_completed).length;
  const examCount = progressData.filter(p => p.module_type === 'exam' && p.is_completed).length;

  const checkUnlocked = (id: string) => {
    if (id === 'nerd') return grammarCount >= 5;
    if (id === 'warrior') return examCount >= 5;
    if (id === 'king') return grammarCount >= 10;
    return false; // Streaks would need more date logic
  };

  return (
    <div className="bg-white border-4 border-black p-6 shadow-[8px_8px_0_0_#000]">
      <div className="flex items-center gap-2 mb-6">
        <span className="material-symbols-outlined text-[var(--color-brand-gold)]">workspace_premium</span>
        <h2 className="text-xl font-black uppercase tracking-tight">HUY HIỆU CỦA BẠN</h2>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {BADGE_LIST.map(badge => {
          const unlocked = checkUnlocked(badge.id);
          return (
            <div 
              key={badge.id} 
              className={`relative border-2 p-4 flex flex-col items-center text-center transition-all ${
                unlocked ? 'border-black bg-white scale-100' : 'border-gray-100 bg-gray-50 opacity-40 grayscale scale-95'
              }`}
            >
              <span 
                className="material-symbols-outlined text-3xl mb-2"
                style={{ color: unlocked ? badge.color : '#ccc' }}
              >
                {badge.icon}
              </span>
              <p className="text-[10px] font-black uppercase tracking-widest">{badge.name}</p>
              {unlocked && (
                <div className="absolute -top-2 -right-2 bg-green-500 text-white w-5 h-5 rounded-full flex items-center justify-center border-2 border-black">
                  <span className="material-symbols-outlined text-[10px] font-bold">check</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
