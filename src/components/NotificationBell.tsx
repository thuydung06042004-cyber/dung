'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Bell } from 'lucide-react';
import Link from 'next/link';

export default function NotificationBell({ userId }: { userId: string }) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [hasBoughtCourse, setHasBoughtCourse] = useState(false);
  const supabase = createClient();
  const fetchNotifications = useCallback(async () => {
    // Lấy thông báo (của mình hoặc hệ thống null)
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .or(`user_id.eq.${userId},user_id.is.null`)
      .order('created_at', { ascending: false })
      .limit(10);

    if (data) {
      setNotifications(data);
      setUnreadCount(data.filter((n: any) => !n.is_read).length);
    }
  }, [supabase, userId]);

  useEffect(() => {
    if (!userId) return;

    // Kiểm tra xem user có khóa học nào không hoặc có phải admin không
    const checkUserCourse = async () => {
      // Check admin
      const { data: roleData } = await supabase.from('user_roles').select('role').eq('user_id', userId).single();
      const isAdmin = roleData?.role === 'admin';

      const { count } = await supabase
        .from('user_products')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);
      
      if (isAdmin || (count && count > 0)) {
        setHasBoughtCourse(true);
        fetchNotifications();
      }
    };

    checkUserCourse();
  }, [userId, supabase, fetchNotifications]);

  const markAsRead = async () => {
    if (unreadCount === 0) return;
    
    // Đánh dấu tất cả của user hiện tại là đã đọc (hoặc hệ thống thì tạo bản ghi đã đọc riêng)
    // Tạm thời update những cái có user_id
    const unreadIds = notifications.filter(n => !n.is_read && n.user_id === userId).map(n => n.id);
    
    if (unreadIds.length > 0) {
      await supabase.from('notifications').update({ is_read: true }).in('id', unreadIds);
    }
    
    setUnreadCount(0);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  if (!hasBoughtCourse) return null; // Chỉ hiển thị nếu đã mua khóa

  return (
    <div className="relative">
      <button 
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) markAsRead();
        }}
        className="p-2 border-2 border-transparent hover:border-black hover:-rotate-3 hover:scale-110 transition-all duration-200 group relative bg-gray-50 dark:bg-white/5"
      >
        <Bell size={20} className="group-hover:text-[#FF3000] transition-colors" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-[#FF3000] text-white text-[9px] font-black w-5 h-5 flex items-center justify-center border-2 border-black rounded-none animate-bounce">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-4 w-80 bg-white border-2 border-black shadow-[8px_8px_0_0_#000] z-50 flex flex-col max-h-[400px]">
          <div className="p-4 border-b-2 border-black bg-[var(--color-brand-gold)] flex justify-between items-center">
            <h3 className="font-black uppercase tracking-widest text-sm">Thông Báo</h3>
            <button onClick={() => setIsOpen(false)} className="material-symbols-outlined text-lg hover:rotate-90 transition-transform">close</button>
          </div>
          
          <div className="overflow-y-auto flex-1">
            {notifications.length > 0 ? (
              <div className="divide-y-2 divide-gray-100">
                {notifications.map((n) => (
                  <Link href={n.link || '#'} key={n.id} className={`block p-4 hover:bg-gray-50 transition-colors ${!n.is_read ? 'bg-blue-50/30' : ''}`}>
                    <div className="flex gap-3">
                      <span className={`material-symbols-outlined mt-1 ${
                        n.type === 'system' ? 'text-[var(--color-brand-blue)]' : 
                        n.type === 'course' ? 'text-[#FF3000]' : 'text-gray-400'
                      }`}>
                        {n.type === 'system' ? 'campaign' : n.type === 'course' ? 'school' : 'notifications'}
                      </span>
                      <div>
                        <h4 className={`text-sm ${!n.is_read ? 'font-black' : 'font-bold'}`}>{n.title}</h4>
                        <p className="text-xs text-gray-600 mt-1">{n.content}</p>
                        <span className="text-[10px] text-gray-400 mt-2 block font-bold uppercase tracking-widest">
                          {new Date(n.created_at).toLocaleDateString('vi-VN')}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-gray-400">
                <span className="material-symbols-outlined text-4xl mb-2">notifications_paused</span>
                <p className="text-xs font-black uppercase tracking-widest">Bạn đã xem hết thông báo</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
