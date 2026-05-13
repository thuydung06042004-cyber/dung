import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import Navigation from '@/components/Navigation';
import Link from 'next/link';
import Leaderboard from '@/components/Leaderboard';
import Badges from '@/components/Badges';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Kiểm tra xem có phải Admin không
  const { data: roleData } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .single();

  if (roleData?.role === 'admin') {
    redirect('/admin');
  }

  // Lấy danh sách đơn hàng đã thanh toán của user
  const { data: paidOrders } = await supabase
    .from('orders')
    .select('id, created_at, order_items(product_id, products(id, name, slug, type, product_type, price))')
    .or(`user_id.eq.${user!.id},user_email.eq.${user!.email}`)
    .eq('status', 'paid');

  // Lấy lộ trình cá nhân
  const { data: learningPaths } = await supabase
    .from('user_learning_path')
    .select('product_id, start_date, end_date, target_weeks')
    .eq('user_id', user!.id);

  // Lấy tiến độ
  const { data: progressData } = await supabase
    .from('user_progress')
    .select('product_id, module_id, module_type, is_completed, completed_at')
    .eq('user_id', user!.id);

  // Lấy tổng số module theo từng sản phẩm
  const { data: allModules } = await supabase
    .from('product_modules')
    .select('product_id, module_id, module_type, title, order_index');

  // Tính "Tổng số ngày đã học" = số ngày unique có completed_at
  const studyDays = new Set(
    progressData
      ?.filter(p => p.is_completed && p.completed_at)
      .map(p => new Date(p.completed_at).toLocaleDateString('vi-VN'))
  ).size;

  // Tìm product IDs từ đơn hàng đã thanh toán
  const productIds = new Set<string>();
  paidOrders?.forEach(order => {
    const items = order.order_items as unknown as Array<{ product_id: string; products: { id: string; name: string; slug: string; type: string; product_type?: string; price: number } | null }>;
    items?.forEach(item => {
      if (item.products) {
        productIds.add(item.products.id);
      }
    });
  });

  // Tạo map dữ liệu cho mỗi sản phẩm
  const courseData = Array.from(productIds).map(pid => {
    const totalModules = allModules?.filter(m => m.product_id === pid).length || 0;
    const completedModules = progressData?.filter(p => p.product_id === pid && p.is_completed).length || 0;
    const percentage = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;
    const hasLearningPath = learningPaths?.some(lp => lp.product_id === pid);

    let productInfo: any = null;
    paidOrders?.forEach(order => {
      const items = order.order_items as unknown as Array<{ product_id: string; products: { id: string; name: string; slug: string; type: string; product_type?: string; price: number } | null }>;
      items?.forEach(item => {
        if (item.products && item.products.id === pid) {
          productInfo = item.products;
        }
      });
    });

    return { productId: pid, productInfo, totalModules, completedModules, percentage, hasLearningPath, learningPath: learningPaths?.find(lp => lp.product_id === pid) };
  });

  const totalCompleted = progressData?.filter(p => p.is_completed).length || 0;
  const totalModulesAll = courseData.reduce((s, c) => s + c.totalModules, 0);
  const overallPercentage = totalModulesAll > 0 ? Math.round((totalCompleted / totalModulesAll) * 100) : 0;
  const completedModuleIds = new Set(progressData?.filter(p => p.is_completed).map(p => p.module_id) || []);

  // "Các module tiếp theo cần học" — Chỉ lấy các module thuộc tuần hiện tại (hoặc bài chưa xong của tuần trước)
  const today = new Date();
  const nextModules = (allModules || [])
    .filter(m => {
      if (!productIds.has(m.product_id) || completedModuleIds.has(m.module_id)) return false;
      
      const lp = learningPaths?.find(lp => lp.product_id === m.product_id);
      if (!lp) return true; // Nếu chưa setup lộ trình, hiện tất cả module chưa xong

      const startDate = new Date(lp.start_date);
      const weeksPassed = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 7));
      const currentWeek = Math.max(1, weeksPassed + 1);
      
      const totalModules = allModules?.filter(mod => mod.product_id === m.product_id).length || 0;
      const modulesPerWeek = Math.ceil(totalModules / lp.target_weeks);
      
      // Chỉ hiện module có order_index <= (currentWeek * modulesPerWeek)
      return m.order_index <= (currentWeek * modulesPerWeek);
    })
    .sort((a, b) => a.order_index - b.order_index)
    .slice(0, 10)
    .map(m => ({
      ...m,
      slug: courseData.find(c => c.productId === m.product_id)?.productInfo?.slug || m.product_id
    }));

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-black flex flex-col">
      <Navigation />
      <main className="flex-grow container mx-auto px-4 md:px-8 py-8 md:py-16">

        {/* Welcome Header */}
        <div className="mb-12">
          <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">DASHBOARD</p>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight">
            Xin chào, <span className="text-[var(--color-brand-blue)]">{user.email?.split('@')[0]}</span>
          </h1>
          <p className="text-gray-500 font-medium mt-2">
            {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white border-2 border-black p-6 shadow-[4px_4px_0_0_#000]">
            <span className="material-symbols-outlined text-[var(--color-brand-blue)] text-3xl mb-2">school</span>
            <p className="text-xs font-black uppercase tracking-widest text-gray-400 mt-2">TIẾN ĐỘ TỔNG THỂ</p>
            <p className="text-4xl font-black mt-1 text-black">{overallPercentage}%</p>
            <div className="w-full bg-gray-200 h-3 mt-3 border border-black">
              <div className="h-full bg-[#FF3000] transition-all duration-500" style={{ width: `${overallPercentage}%` }}></div>
            </div>
          </div>
          <div className="bg-white border-2 border-black p-6 shadow-[4px_4px_0_0_#000]">
            <span className="material-symbols-outlined text-[var(--color-brand-gold)] text-3xl mb-2">check_circle</span>
            <p className="text-xs font-black uppercase tracking-widest text-gray-400 mt-2">MODULE ĐÃ HOÀN THÀNH</p>
            <p className="text-4xl font-black mt-1">{totalCompleted}<span className="text-lg text-gray-400">/{totalModulesAll}</span></p>
          </div>
          <div className="bg-white border-2 border-black p-6 shadow-[4px_4px_0_0_#000]">
            <span className="material-symbols-outlined text-[var(--color-brand-pink)] text-3xl mb-2">calendar_month</span>
            <p className="text-xs font-black uppercase tracking-widest text-gray-400 mt-2">TỔNG SỐ NGÀY ĐÃ HỌC</p>
            <p className="text-4xl font-black mt-1">{studyDays} <span className="text-lg text-gray-400">ngày</span></p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Main Column */}
          <div className="flex-1">
            {/* Các module tiếp theo cần học */}
            {nextModules.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl font-black uppercase tracking-tight mb-6 flex items-center gap-2">
                  <span className="material-symbols-outlined">playlist_play</span> CẦN LÀM TIẾP THEO
                </h2>
                <div className="bg-white border-2 border-black shadow-[4px_4px_0_0_#000] divide-y-2 divide-gray-100">
                  {nextModules.map((mod, idx) => (
                    <Link 
                      key={mod.module_id} 
                      href={`/dashboard/course/${mod.slug}/module/${mod.module_id}`}
                      className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
                    >
                      <span className="font-black text-gray-300 text-lg w-8 text-center">{String(idx + 1).padStart(2, '0')}</span>
                      <span className={`material-symbols-outlined text-lg ${
                        mod.module_type === 'grammar' ? 'text-[var(--color-brand-blue)]' :
                        mod.module_type === 'vocab' ? 'text-[var(--color-brand-gold)]' :
                        'text-[var(--color-brand-pink)]'
                      }`}>
                        {mod.module_type === 'grammar' ? 'auto_stories' : mod.module_type === 'vocab' ? 'translate' : 'quiz'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm tracking-wide truncate">{mod.title}</h4>
                        <span className="text-[10px] font-black tracking-widest text-gray-400 uppercase">
                          {mod.module_type === 'grammar' ? 'NGỮ PHÁP' : mod.module_type === 'vocab' ? 'TỪ VỰNG' : 'ĐỀ THI'}
                        </span>
                      </div>
                      <span className="text-[10px] font-black tracking-widest px-3 py-1 bg-gray-100 text-gray-400">CHƯA LÀM</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

        {/* Course List */}
        <div className="mb-8">
          <h2 className="text-2xl font-black uppercase tracking-tight mb-6 flex items-center gap-2">
            <span className="material-symbols-outlined">library_books</span> KHÓA HỌC CỦA BẠN
          </h2>

          {courseData.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-gray-300 p-12 text-center">
              <span className="material-symbols-outlined text-6xl text-gray-300 mb-4">shopping_cart</span>
              <p className="font-bold text-gray-400 uppercase tracking-widest text-sm">Bạn chưa mua khóa học nào</p>
              <Link href="/#materials" className="inline-block mt-6 bg-black text-white px-6 py-3 font-black uppercase tracking-widest text-sm hover:bg-[#FF3000] transition-colors">
                XEM TÀI LIỆU
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {courseData.map(course => (
                <div key={course.productId} className="bg-white border-2 border-black p-8 shadow-[8px_8px_0_0_#000] hover:-translate-y-1 transition-transform">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[10px] font-black border-2 border-black px-3 py-1 tracking-widest">
                      {course.productInfo?.type || 'PDF'}
                    </span>
                    <span className={`text-sm font-black px-3 py-1 ${course.percentage === 100 ? 'bg-green-100 text-green-700' : 'bg-[var(--color-brand-gold)]/20 text-[var(--color-brand-gold)]'}`}>
                      {course.percentage}%
                    </span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight mb-4">
                    {course.productInfo?.name || 'Khóa học'}
                  </h3>

                  {/* Progress bars by category */}
                  <div className="space-y-2 mb-6">
                    {['grammar', 'vocab', 'exam'].map(type => {
                      const typeTotal = allModules?.filter(m => m.product_id === course.productId && m.module_id.startsWith(type)).length || 0;
                      const typeDone = progressData?.filter(p => p.product_id === course.productId && p.module_type === type && p.is_completed).length || 0;
                      const typePct = typeTotal > 0 ? Math.round((typeDone / typeTotal) * 100) : 0;
                      return (
                        <div key={type} className="flex items-center gap-3">
                          <span className="text-[10px] font-black uppercase tracking-widest w-16 text-gray-400">
                            {type === 'grammar' ? 'NGỮ PHÁP' : type === 'vocab' ? 'TỪ VỰNG' : 'ĐỀ THI'}
                          </span>
                          <div className="flex-1 bg-gray-200 h-2 border border-gray-300">
                            <div className="h-full bg-black transition-all duration-500" style={{ width: `${typePct}%` }}></div>
                          </div>
                          <span className="text-xs font-bold w-8 text-right">{typePct}%</span>
                        </div>
                      );
                    })}
                  </div>

                  {course.hasLearningPath ? (
                    <Link
                      href={`/dashboard/course/${course.productInfo?.slug || course.productId}`}
                      className="block w-full bg-black text-white p-4 font-black uppercase tracking-widest text-sm text-center hover:bg-[#FF3000] transition-colors"
                    >
                      TIẾP TỤC HỌC →
                    </Link>
                  ) : (
                    <Link
                      href={`/dashboard/setup-path?productId=${course.productId}`}
                      className="block w-full bg-[var(--color-brand-blue)] text-black p-4 font-black uppercase tracking-widest text-sm text-center border-2 border-black hover:bg-[#FF3000] hover:text-white transition-colors"
                    >
                      CHỌN LỘ TRÌNH HỌC →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sidebar (Gamification) */}
      <aside className="w-full lg:w-80 space-y-8">
        <Leaderboard />
        <Badges progressData={progressData || []} />
      </aside>
    </div>
  </main>
</div>
  );
}
