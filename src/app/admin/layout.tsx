import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Navigation from '@/components/Navigation';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Kiểm tra quyền admin
  const { data: roleData } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .single();

  if (!roleData || roleData.role !== 'admin') {
    redirect('/dashboard'); // Không phải admin thì đá về dashboard
  }

  // Đếm số lượng Feedback chưa đọc
  // Bỏ qua lỗi nếu cột is_read chưa được tạo (fallback: không hiện số)
  const { count: unreadFeedbackCount, error: countError } = await supabase
    .from('feedbacks')
    .select('*', { count: 'exact', head: true })
    .eq('is_read', false);

  const menuItems = [
    { name: 'Tổng quan', path: '/admin', icon: 'dashboard' },
    { name: 'Khóa học & Tài liệu', path: '/admin/products', icon: 'inventory_2' },
    { name: 'Bài học (Modules)', path: '/admin/modules', icon: 'auto_stories' },
    { name: 'Đơn hàng', path: '/admin/orders', icon: 'receipt_long' },
    { name: 'Thông báo', path: '/admin/notifications', icon: 'campaign' },
    { name: 'Góp ý (Feedback)', path: '/admin/feedbacks', icon: 'chat_bubble', badge: !countError && unreadFeedbackCount ? unreadFeedbackCount : 0 },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-black flex flex-col font-sans">
      <Navigation />
      
      <div className="flex-grow flex flex-col md:flex-row container mx-auto px-4 md:px-8 py-8 gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-64 flex-shrink-0">
          <div className="bg-white border-2 border-black p-6 shadow-[4px_4px_0_0_#000] sticky top-24">
            <h2 className="text-xl font-black uppercase tracking-tight mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-[var(--color-brand-pink)]">admin_panel_settings</span>
              ADMIN PANEL
            </h2>
            <nav className="flex flex-col space-y-2">
              {menuItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className="flex items-center justify-between p-3 border-2 border-transparent hover:border-black hover:bg-gray-50 transition-colors font-bold text-sm tracking-wide"
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-gray-500 text-lg">{item.icon}</span>
                    {item.name}
                  </div>
                  {item.badge ? (
                    <span className="bg-[#FF3000] text-white text-[10px] font-black px-2 py-0.5 rounded-full border border-black shadow-[2px_2px_0_0_#000]">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 bg-white border-2 border-black p-6 md:p-8 shadow-[8px_8px_0_0_#000] min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
