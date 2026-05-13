import { createClient } from '@/utils/supabase/server';
import Navigation from '@/components/Navigation';
import Image from 'next/image';

export default async function LeaderboardPage() {
  const supabase = await createClient();

  // Lấy thời điểm đầu tháng này
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  // Query lấy Top 10 học sinh bằng RPC (để vượt qua RLS và tính toán nhanh hơn)
  const { data: topStudents, error } = await supabase.rpc('get_leaderboard_this_month');

  const sortedLeaders = topStudents?.map((leader: any) => ({
    id: leader.user_id,
    name: leader.full_name || `Học viên ẩn danh #${leader.user_id.substring(0, 4).toUpperCase()}`,
    avatar: leader.avatar_url || '',
    count: leader.completed_count
  })) || [];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-black flex flex-col">
      <Navigation />
      
      <main className="flex-grow container mx-auto px-4 md:px-8 py-12 md:py-20">
        <div className="max-w-4xl mx-auto">
          
          {/* Header */}
          <div className="text-center mb-16">
            <span className="inline-block text-[10px] font-black uppercase tracking-[4px] border-2 border-black bg-[var(--color-brand-gold)] px-4 py-2 mb-6">
              Vinh Danh Học Viên Chăm Chỉ
            </span>
            <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-tight mb-4">
              BẢNG XẾP HẠNG
            </h1>
            <p className="text-lg font-medium text-gray-500 uppercase tracking-widest">
              Tháng {now.getMonth() + 1} / {now.getFullYear()}
            </p>
          </div>

          {/* Leaders Table */}
          <div className="bg-white border-4 border-black shadow-[12px_12px_0_0_#000] overflow-hidden">
            <div className="grid grid-cols-[80px_1fr_120px] md:grid-cols-[100px_1fr_150px_150px] border-b-4 border-black bg-black text-white p-4 md:p-6 font-black uppercase tracking-widest text-xs md:text-sm">
              <div className="text-center">Hạng</div>
              <div>Học Viên</div>
              <div className="text-center">Bài Học</div>
              <div className="hidden md:block text-right">Danh Hiệu</div>
            </div>

            <div className="divide-y-2 divide-black">
              {sortedLeaders.length > 0 ? sortedLeaders.map((leader: any, index: number) => (
                <div key={leader.id} className={`grid grid-cols-[80px_1fr_120px] md:grid-cols-[100px_1fr_150px_150px] items-center p-4 md:p-6 transition-colors hover:bg-gray-50 ${index < 3 ? 'bg-yellow-50/30' : ''}`}>
                  {/* Rank */}
                  <div className="flex justify-center">
                    {index === 0 && <span className="text-3xl">🥇</span>}
                    {index === 1 && <span className="text-3xl">🥈</span>}
                    {index === 2 && <span className="text-3xl">🥉</span>}
                    {index > 2 && <span className="text-2xl font-black italic">{index + 1}</span>}
                  </div>

                  {/* Student Info */}
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 md:w-12 md:h-12 border-2 border-black bg-gray-100 relative overflow-hidden flex-shrink-0">
                      {leader.avatar ? (
                        <Image src={leader.avatar} alt={leader.name} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-black text-gray-300">
                          {leader.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-black uppercase tracking-tight text-sm md:text-lg leading-none">{leader.name}</h3>
                      <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">Học viên KittyEnglish</p>
                    </div>
                  </div>

                  {/* Count */}
                  <div className="text-center">
                    <span className="text-xl md:text-2xl font-black">{leader.count}</span>
                    <span className="text-[10px] font-bold text-gray-400 block uppercase">Bài đã xong</span>
                  </div>

                  {/* Title */}
                  <div className="hidden md:block text-right">
                    <span className={`text-[10px] font-black px-3 py-1 border-2 border-black inline-block tracking-widest ${
                      index === 0 ? 'bg-[#FF3000] text-white shadow-[2px_2px_0_0_#000] rotate-[-2deg]' : 
                      index < 3 ? 'bg-black text-white shadow-[2px_2px_0_0_#FF3000] rotate-[1deg]' : 'bg-white text-black shadow-[2px_2px_0_0_#000]'
                    }`}>
                      {index === 0 ? 'ĐỈNH CHÓP' : index < 3 ? 'KẺ SĂN ĐIỂM' : 'MÁY CÀY'}
                    </span>
                  </div>
                </div>
              )) : (
                <div className="p-20 text-center">
                   <span className="material-symbols-outlined text-6xl text-gray-200 mb-4">leaderboard</span>
                   <p className="font-black text-gray-300 uppercase tracking-widest">Chưa có dữ liệu xếp hạng tháng này</p>
                </div>
              )}
            </div>
          </div>

          {/* Motivation Footer */}
          <div className="mt-12 text-center">
            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">
              Cập nhật lúc {new Date().toLocaleTimeString('vi-VN')} • Mỗi bài học hoàn thành là một bước gần hơn đến mục tiêu!
            </p>
            <Link href="/dashboard" className="inline-flex items-center gap-3 bg-black text-white px-8 py-4 font-black text-sm uppercase tracking-widest border-4 border-black hover:bg-[#FF3000] hover:border-[#FF3000] shadow-[8px_8px_0_0_rgba(0,0,0,0.2)] transition-all">
              BẮT ĐẦU HỌC NGAY <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
          </div>

        </div>
      </main>
    </div>
  );
}

import Link from 'next/link';
