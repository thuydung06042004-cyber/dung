import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import Link from 'next/link';

export default async function AdminNotificationsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const resolvedSearchParams = await searchParams;
  const page = parseInt(resolvedSearchParams.page || '1');
  const PAGE_SIZE = 20;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  const supabase = await createClient();

  // Lấy danh sách thông báo đã gửi với phân trang
  const { data: notifications, count } = await supabase
    .from('notifications')
    .select('id, created_at, type, title, content, link', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  const totalPages = Math.ceil((count || 0) / PAGE_SIZE);

  // Action gửi thông báo mới
  async function sendNotification(formData: FormData) {
    'use server';
    const supabase = await createClient();
    
    const title = formData.get('title') as string;
    const content = formData.get('content') as string;
    const type = formData.get('type') as string;
    const link = formData.get('link') as string;

    // Gửi cho tất cả học viên (user_id = null)
    // Trên UI học viên, NotificationBell đã lọc chỉ những user có khóa học mới fetch
    await supabase.from('notifications').insert({
      user_id: null,
      title,
      content,
      type,
      link: link || null
    });

    revalidatePath('/admin/notifications');
  }

  return (
    <div>
      <div className="flex justify-between items-end mb-8">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">QUẢN LÝ</p>
          <h1 className="text-3xl font-black uppercase tracking-tight">THÔNG BÁO HỆ THỐNG</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form tạo thông báo */}
        <div className="lg:col-span-1">
          <form action={sendNotification} className="bg-white border-2 border-black p-6 shadow-[8px_8px_0_0_#000] sticky top-24">
            <h2 className="text-xl font-black uppercase tracking-tight mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-[var(--color-brand-pink)]">send</span>
              GỬI THÔNG BÁO
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Tiêu đề</label>
                <input required type="text" name="title" className="w-full border-2 border-black p-3 text-sm font-bold focus:border-[#FF3000] outline-none" placeholder="VD: Cập nhật tài liệu mới" />
              </div>
              
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Nội dung</label>
                <textarea required name="content" rows={3} className="w-full border-2 border-black p-3 text-sm font-medium focus:border-[#FF3000] outline-none" placeholder="Chi tiết thông báo..." />
              </div>
              
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Loại thông báo</label>
                <select name="type" className="w-full border-2 border-black p-3 text-sm font-bold focus:border-[#FF3000] outline-none">
                  <option value="system">Hệ thống (Tin tức, Chúc mừng)</option>
                  <option value="course">Khóa học (Cập nhật bài học)</option>
                  <option value="feedback">Phản hồi (Từ Admin)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Đường dẫn đính kèm (Link)</label>
                <input type="text" name="link" className="w-full border-2 border-black p-3 text-sm font-medium focus:border-[#FF3000] outline-none" placeholder="/dashboard" />
              </div>

              <div className="p-4 bg-gray-50 border-2 border-gray-200 mt-4">
                <p className="text-xs font-bold text-gray-500 flex items-start gap-2">
                  <span className="material-symbols-outlined text-sm">info</span>
                  Thông báo này sẽ được gửi đến tất cả các học viên đã mua khóa học.
                </p>
              </div>

              <button type="submit" className="w-full bg-black text-white p-4 font-black uppercase tracking-widest text-sm hover:bg-[#FF3000] border-2 border-black hover:-translate-y-1 hover:shadow-[4px_4px_0_0_#000] transition-all flex justify-center items-center gap-2 mt-4">
                PHÁT SÓNG NGAY
              </button>
            </div>
          </form>
        </div>

        {/* Lịch sử thông báo */}
        <div className="lg:col-span-2">
          <div className="bg-white border-2 border-black shadow-[4px_4px_0_0_#000]">
            <table className="w-full text-left">
              <thead className="bg-gray-100 border-b-2 border-black">
                <tr>
                  <th className="p-4 text-xs font-black uppercase tracking-widest">Thời gian</th>
                  <th className="p-4 text-xs font-black uppercase tracking-widest">Loại</th>
                  <th className="p-4 text-xs font-black uppercase tracking-widest">Nội dung</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-gray-100">
                {notifications && notifications.length > 0 ? notifications.map((n) => (
                  <tr key={n.id} className="hover:bg-gray-50">
                    <td className="p-4 text-xs font-bold whitespace-nowrap text-gray-500">
                      {new Date(n.created_at).toLocaleString('vi-VN')}
                    </td>
                    <td className="p-4">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 border border-black ${
                        n.type === 'system' ? 'bg-[var(--color-brand-blue)] text-black' : 
                        n.type === 'course' ? 'bg-[var(--color-brand-gold)] text-black' : 'bg-gray-200 text-black'
                      }`}>
                        {n.type}
                      </span>
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-sm">{n.title}</p>
                      <p className="text-xs text-gray-600 mt-1">{n.content}</p>
                      {n.link && <p className="text-[10px] text-blue-500 mt-1 uppercase tracking-widest font-black">Link: {n.link}</p>}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={3} className="p-12 text-center text-gray-400 font-bold uppercase tracking-widest">
                      Chưa gửi thông báo nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination UI */}
            {totalPages > 1 && (
              <div className="p-4 border-t-2 border-black flex items-center justify-between bg-gray-50">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Trang {page} / {totalPages}</p>
                <div className="flex gap-2">
                  {page > 1 && (
                    <Link
                      href={`/admin/notifications?page=${page - 1}`}
                      className="px-4 py-2 border-2 border-black font-black text-[10px] uppercase tracking-widest hover:bg-black hover:text-white transition-colors"
                    >
                      Trang trước
                    </Link>
                  )}
                  {page < totalPages && (
                    <Link
                      href={`/admin/notifications?page=${page + 1}`}
                      className="px-4 py-2 border-2 border-black font-black text-[10px] uppercase tracking-widest hover:bg-black hover:text-white transition-colors"
                    >
                      Trang sau
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
