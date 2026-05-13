import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import Navigation from '@/components/Navigation';
import Link from 'next/link';
import ModuleList from './ModuleList';

export default async function CoursePage({ 
  params,
  searchParams
}: { 
  params: Promise<{ slug: string }>,
  searchParams: Promise<{ view?: string }>
}) {
  const [resolvedParams, resolvedSearchParams] = await Promise.all([params, searchParams]);
  const showAll = resolvedSearchParams.view === 'all';
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // 1. Tìm sản phẩm theo slug HOẶC ID (để redirect)
  const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(resolvedParams.slug);
  
  const { data: product } = await supabase
    .from('products')
    .select('id, name, type, price, description, slug')
    .or(isUUID ? `id.eq.${resolvedParams.slug},slug.eq.${resolvedParams.slug}` : `slug.eq.${resolvedParams.slug}`)
    .single();

  if (!product) {
    redirect('/dashboard');
  }

  // 2. Nếu URL đang dùng ID, redirect sang SLUG cho đẹp
  if (isUUID && product.slug && resolvedParams.slug !== product.slug) {
    redirect(`/dashboard/course/${product.slug}${showAll ? '?view=all' : ''}`);
  }

  // 3. Kiểm tra quyền sở hữu khóa học (Dùng ID thật)
  const { data: ownership } = await supabase
    .from('user_products')
    .select('id')
    .eq('user_id', user.id)
    .eq('product_id', product.id)
    .single();

  const isOwner = !!ownership;

  // 4. Lấy danh sách module (Dùng ID thật)
  const { data: allModules, error: modulesError } = await supabase
    .from('product_modules')
    .select('id, product_id, module_id, title, module_type, order_index, is_free, description')
    .eq('product_id', product.id)
    .order('order_index', { ascending: true });

  console.log('DEBUG: productId:', product.id);
  console.log('DEBUG: modules count:', allModules?.length);
  console.log('DEBUG: modules error:', modulesError);

  if (!allModules || allModules.length === 0) {
    return (
      <div className="min-h-screen bg-[#F9F6ED] text-black flex flex-col">
        <Navigation />
        <main className="flex-grow container mx-auto px-4 py-16 text-center">
          <div className="bg-white border-4 border-black p-12 shadow-[12px_12px_0_0_#000] inline-block max-w-lg">
            <span className="text-6xl mb-4 block">📦</span>
            <h1 className="text-3xl font-black uppercase mb-4 tracking-tighter">ĐANG CẬP NHẬT...</h1>
            <p className="font-bold text-gray-500 mb-8 uppercase tracking-widest text-xs">Kho hành trình này hiện đang được Ms. Kitty chuẩn bị. Quay lại sau nhé!</p>
            
            {/* Debug Info for Admin */}
            <div className="mt-8 p-4 bg-gray-50 border-2 border-black border-dashed text-left text-[10px] font-mono overflow-auto">
              <p>ID: {resolvedParams.slug}</p>
              <p>Count: {allModules?.length || 0}</p>
              {modulesError && <p className="text-red-500">Error: {JSON.stringify(modulesError)}</p>}
            </div>

            <Link href="/dashboard" className="inline-block mt-8 border-4 border-black bg-black text-white px-10 py-4 font-black uppercase tracking-widest hover:bg-[#FF3000] transition-all hover:-rotate-2">
              QUAY LẠI TRẠM
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // 4. Lấy tiến độ user (chỉ cần nếu là owner)
  const { data: progress } = isOwner ? await supabase
    .from('user_progress')
    .select('module_id, module_type, is_completed')
    .eq('user_id', user.id)
    .eq('product_id', product.id) : { data: [] };

  // 5. Lấy lộ trình
  const { data: learningPath } = isOwner ? await supabase
    .from('user_learning_path')
    .select('start_date, end_date, target_weeks')
    .eq('user_id', user.id)
    .eq('product_id', product.id)
    .single() : { data: null };

  // 6. Lấy danh sách yêu thích
  const { data: favorites } = isOwner ? await supabase
    .from('user_favorites')
    .select('module_id')
    .eq('user_id', user.id)
    .eq('product_id', product.id) : { data: [] };

  const favoriteArray = favorites?.map(f => f.module_id) || [];

  const totalModulesCount = allModules.length;
  const completedModulesCount = progress?.filter(p => p.is_completed).length || 0;
  const overallPct = totalModulesCount > 0 ? Math.round((completedModulesCount / totalModulesCount) * 100) : 0;

  // Logic chia Chặng (Tuần)
  let currentWeekNum = 1;
  let totalWeeks = learningPath?.target_weeks || 8; // Default 8 chặng nếu chưa set
  let modulesPerWeek = Math.ceil(totalModulesCount / totalWeeks);
  
  if (learningPath) {
    const startDate = new Date(learningPath.start_date);
    const today = new Date();
    const diffTime = today.getTime() - startDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    currentWeekNum = Math.max(1, Math.min(totalWeeks, Math.floor(diffDays / 7) + 1));
  }

  // Lọc module cho chặng hiện tại
  const startIndex = (currentWeekNum - 1) * modulesPerWeek;
  const endIndex = Math.min(startIndex + modulesPerWeek, totalModulesCount);
  const weekModules = allModules.slice(startIndex, endIndex);

  const displayModules = showAll ? allModules : weekModules;

  // Tính tiến độ chặng hiện tại
  const weekCompletedCount = weekModules.filter(m => 
    progress?.some(p => p.module_id === m.module_id && p.is_completed)
  ).length;
  const weekPct = weekModules.length > 0 ? Math.round((weekCompletedCount / weekModules.length) * 100) : 0;

  const grammarModules = displayModules.filter(m => m.module_type === 'grammar' || m.module_type === 'theory');
  const vocabModules = displayModules.filter(m => m.module_type === 'vocab' || m.module_type === 'vocabulary');
  const examModules = displayModules.filter(m => m.module_type === 'exam');

  const completedArray = progress?.filter(p => p.is_completed).map(p => p.module_id) || [];

  return (
    <div className="min-h-screen bg-[#F9F6ED] text-black flex flex-col font-black">
      <Navigation />
      <main className="flex-grow container mx-auto px-4 md:px-8 py-8 md:py-16">

        {/* Back Button */}
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-gray-400 hover:text-black transition-colors mb-12 group">
          <span className="material-symbols-outlined text-sm group-hover:-translate-x-1 transition-transform">arrow_back</span> QUAY LẠI TRẠM CHÍNH
        </Link>

        {/* Course Header */}
        <div className="bg-white border-4 border-black p-8 md:p-12 shadow-[12px_12px_0_0_#000] mb-12 relative overflow-hidden">
           {/* Decorative elements */}
           <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF3000] translate-x-16 -translate-y-16 rotate-45 border-4 border-black hidden md:block" />
           
          <div className="flex flex-col md:flex-row justify-between items-start gap-8 relative z-10">
            <div className="max-w-2xl">
              <span className="text-[10px] font-black border-2 border-black px-4 py-1.5 tracking-[0.3em] uppercase bg-white inline-block mb-4">{product.type}</span>
              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-[0.9]">{product.name}</h1>
              
              {isOwner && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-10">
                  <div className="border-l-4 border-black pl-4">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">HOÀN THÀNH</p>
                    <p className="text-2xl font-black">{completedModulesCount} / {totalModulesCount}</p>
                  </div>
                  <div className="border-l-4 border-black pl-4">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">CHẶNG HIỆN TẠI</p>
                    <p className="text-2xl font-black">STG {Math.floor(overallPct / 20) + 1}</p>
                  </div>
                  <div className="col-span-2 md:col-span-1 bg-black text-white p-4 shadow-[4px_4px_0_0_#FF3000]">
                    <p className="text-[9px] font-black opacity-60 uppercase tracking-widest mb-1">BÀI HỌC TIẾP THEO</p>
                    {(() => {
                      const next = allModules.find(m => !completedArray.includes(m.module_id));
                      return next ? (
                        <Link href={`/dashboard/course/${product.slug}/module/${next.module_id}`} className="group flex items-center justify-between gap-2">
                          <span className="text-xs font-bold uppercase tracking-tight truncate">{next.title}</span>
                          <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
                        </Link>
                      ) : <span className="text-xs font-bold uppercase">PHÁ ĐẢO RỒI! 👑</span>;
                    })()}
                  </div>
                </div>
              )}
            </div>

            {isOwner && (
              <div className="text-center md:text-right shrink-0">
                <p className="text-7xl md:text-8xl font-black text-[#FF3000] tracking-tighter leading-none">{overallPct}%</p>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mt-2">CHỈ SỐ SỨC MẠNH</p>
              </div>
            )}
          </div>

          {/* Stage Map Section (Premium UI) */}
          {isOwner && (
            <div className="mt-12">
              <p className="text-xs font-black uppercase tracking-[0.2em] mb-6 text-gray-400">BẢN ĐỒ HÀNH TRÌNH</p>
              
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { id: 1, label: 'KHỞI ĐỘNG', units: 'Unit 1-3', color: 'var(--color-brand-blue)' },
                  { id: 2, label: 'TĂNG TỐC', units: 'Unit 4-6', color: 'var(--color-brand-gold)' },
                  { id: 3, label: 'CHINH PHỤC', units: 'Unit 7-9', color: 'var(--color-brand-pink)' },
                  { id: 4, label: 'VỀ ĐÍCH', units: 'Unit 10-12', color: '#FF3000' },
                  { id: 5, label: 'VINH QUANG', units: 'Chiến thuật & Đề', color: '#000' },
                ].map((stage, idx) => {
                  const stageMinPct = idx * 20;
                  const stageMaxPct = (idx + 1) * 20;
                  const isCurrent = overallPct >= stageMinPct && overallPct < stageMaxPct;
                  const isPast = overallPct >= stageMaxPct;
                  const isLastStage = idx === 4 && overallPct === 100;
                  const active = isCurrent || (idx === 4 && overallPct === 100);
                  
                  return (
                    <div key={stage.id} className={`relative p-4 border-4 transition-all ${
                      active ? 'border-black bg-white shadow-[8px_8px_0_0_#000] z-10 scale-105' : 
                      isPast ? 'border-gray-200 bg-gray-50 opacity-60' : 
                      'border-gray-100 bg-white opacity-40'
                    }`}>
                      {active && (
                        <div className="absolute -top-3 -right-3 w-8 h-8 bg-[#FF3000] text-white rounded-full flex items-center justify-center animate-bounce border-2 border-black">
                          <span className="material-symbols-outlined text-sm font-black">rocket</span>
                        </div>
                      )}
                      <p className="text-[9px] font-black tracking-widest text-gray-400 mb-1">{stage.units}</p>
                      <h4 className="text-[11px] font-black uppercase tracking-tighter truncate" style={{ color: active ? stage.color : 'inherit' }}>
                        {stage.label}
                      </h4>
                      {active && (
                        <div className="mt-3 h-1.5 w-full bg-gray-100 border border-black overflow-hidden">
                          <div className="h-full bg-black" style={{ width: `${weekPct}%` }} />
                        </div>
                      )}
                      {isPast && (
                        <div className="mt-3 flex justify-end">
                          <span className="material-symbols-outlined text-green-500 text-sm font-black">check_circle</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Overall Progress Bar */}
              <div className="mt-12 pt-8 border-t-4 border-black border-dashed">
                <div className="flex justify-between items-end mb-3">
                  <p className="text-xs font-black uppercase tracking-[0.2em]">TIẾN ĐỘ TỔNG LỰC</p>
                  <p className="text-xl font-black text-[#FF3000]">{overallPct}%</p>
                </div>
                <div className="w-full bg-gray-100 h-12 border-4 border-black relative group overflow-hidden">
                  <div className="h-full bg-black transition-all duration-1000 ease-out" style={{ width: `${overallPct}%` }}>
                    <div className="absolute inset-0 opacity-20 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#fff_10px,#fff_20px)] animate-[shimmer_2s_infinite_linear]" />
                  </div>
                  <p className="absolute inset-0 flex items-center justify-center text-[10px] font-black uppercase tracking-[0.3em] text-white mix-blend-difference">
                    LEVEL {Math.floor(overallPct / 20) + 1}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Content Area */}
        {isOwner ? (
          <ModuleList
            productId={product.id}
            slug={product.slug}
            grammarModules={grammarModules}
            vocabModules={vocabModules}
            examModules={examModules}
            initialCompleted={completedArray}
            initialFavorites={favoriteArray}
            showAll={showAll}
          />
        ) : (
          <div className="space-y-12">
            {/* Guest View: Sales Pitch */}
            <div className="bg-[#FF3000] text-white border-4 border-black p-10 md:p-16 shadow-[12px_12px_0_0_#000] text-center transform -rotate-1">
              <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter mb-6">MỞ KHÓA HÀNH TRÌNH ĐỂ PHÁ ĐẢO TIẾNG ANH!</h2>
              <p className="text-lg font-bold mb-10 max-w-2xl mx-auto opacity-90">
                Bạn đang xem lộ trình ở chế độ khách. Đăng ký ngay để mở khóa toàn bộ {totalModulesCount} bí kíp, video bài giảng và hỗ trợ 1:1 từ Ms. Kitty!
              </p>
              <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
                <Link href={`/course/${product.slug}`} className="bg-white text-black border-4 border-black px-12 py-5 font-black uppercase tracking-widest text-lg hover:bg-black hover:text-white transition-all shadow-[8px_8px_0_0_#000] hover:shadow-none hover:translate-x-2 hover:translate-y-2">
                   ĐĂNG KÝ NGAY 🚀
                </Link>
                <div className="text-4xl font-black tracking-tighter">CHỈ {product.price?.toLocaleString('vi-VN')}đ</div>
              </div>
            </div>

            {/* Curriculum Preview */}
            <div className="space-y-6">
               <h3 className="text-2xl font-black uppercase tracking-widest text-center">NỘI DUNG SẼ ĐƯỢC MỞ KHÓA</h3>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60 grayscale pointer-events-none">
                  {['LÝ THUYẾT TRỌNG TÂM', 'TỪ VỰNG CHIẾN THUẬT', 'LUYỆN ĐỀ THỰC CHIẾN'].map(label => (
                    <div key={label} className="bg-white border-4 border-black p-8 text-center shadow-[8px_8px_0_0_#000]">
                      <span className="material-symbols-outlined text-4xl mb-4">lock</span>
                      <p className="font-black text-sm uppercase tracking-widest">{label}</p>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
