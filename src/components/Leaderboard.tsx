import { createClient } from '@/utils/supabase/server';

export default async function Leaderboard() {
  const supabase = await createClient();

  // Lấy top 10 học sinh chăm chỉ (dựa trên số module hoàn thành)
  const { data: leaderboardData, error } = await supabase
    .from('user_progress')
    .select('user_id, is_completed')
    .eq('is_completed', true);

  if (error) return null;

  // Group and count
  const counts: Record<string, number> = {};
  leaderboardData.forEach(p => {
    counts[p.user_id] = (counts[p.user_id] || 0) + 1;
  });

  const topUsers = Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return (
    <div className="bg-white border-4 border-black p-6 shadow-[8px_8px_0_0_#000]">
      <div className="flex items-center gap-2 mb-6">
        <span className="material-symbols-outlined text-[var(--color-brand-pink)]">leaderboard</span>
        <h2 className="text-xl font-black uppercase tracking-tight">BẢNG VÀNG TUẦN</h2>
      </div>

      <div className="space-y-4">
        {topUsers.length > 0 ? (
          topUsers.map(([userId, count], index) => (
            <div key={userId} className="flex items-center gap-4 p-3 border-2 border-black hover:bg-gray-50 transition-colors">
              <span className={`w-8 h-8 flex items-center justify-center font-black border-2 border-black ${
                index === 0 ? 'bg-[var(--color-brand-gold)]' : 
                index === 1 ? 'bg-gray-200' : 
                index === 2 ? 'bg-[#CD7F32]' : 'bg-white'
              }`}>
                {index + 1}
              </span>
              <div className="flex-1">
                <p className="text-xs font-black uppercase tracking-widest text-gray-400">STUDENT</p>
                <p className="font-bold text-sm">Học sinh #{userId.slice(0, 4)}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black uppercase text-gray-400">MODULES</p>
                <p className="font-black text-lg">{count}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-400 text-xs font-bold text-center py-4 italic uppercase">Đang cập nhật bảng vàng...</p>
        )}
      </div>

      <div className="mt-6 pt-4 border-t-2 border-black border-dashed">
        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest text-center">
          Học như chơi, chơi như học. Cố lên bạn ơi! 🔥
        </p>
      </div>
    </div>
  );
}
