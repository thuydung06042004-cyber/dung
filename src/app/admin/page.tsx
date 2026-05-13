import { createClient } from '@/utils/supabase/server';

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  // Thống kê tổng số lượng
  const { count: productCount } = await supabase.from('products').select('*', { count: 'exact', head: true });
  const { count: moduleCount } = await supabase.from('product_modules').select('*', { count: 'exact', head: true });
  const { count: orderCount } = await supabase.from('orders').select('*', { count: 'exact', head: true });
  
  // Đơn hàng đang chờ duyệt
  const { count: pendingCount } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending_transfer');

  // Tổng doanh thu (chỉ tính đơn đã thanh toán)
  const { data: paidOrders } = await supabase
    .from('orders')
    .select('total_amount')
    .eq('status', 'paid');
    
  const totalRevenue = paidOrders?.reduce((sum, order) => sum + Number(order.total_amount), 0) || 0;

  return (
    <div>
      <h1 className="text-3xl font-black uppercase tracking-tight mb-8">Tổng Quan Hệ Thống</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Doanh thu */}
        <div className="border-2 border-black p-6 bg-[var(--color-brand-blue)] text-black shadow-[4px_4px_0_0_#000]">
          <p className="text-xs font-black uppercase tracking-widest text-black/70 mb-2">TỔNG DOANH THU</p>
          <p className="text-3xl font-black">{totalRevenue.toLocaleString('vi-VN')}đ</p>
        </div>

        {/* Đơn hàng */}
        <div className="border-2 border-black p-6 bg-white shadow-[4px_4px_0_0_#000]">
          <p className="text-xs font-black uppercase tracking-widest text-gray-500 mb-2">ĐƠN CHỜ DUYỆT</p>
          <p className="text-3xl font-black text-[#FF3000]">{pendingCount || 0} <span className="text-sm text-black">/ {orderCount || 0} tổng</span></p>
        </div>

        {/* Sản phẩm */}
        <div className="border-2 border-black p-6 bg-white shadow-[4px_4px_0_0_#000]">
          <p className="text-xs font-black uppercase tracking-widest text-gray-500 mb-2">TỔNG SẢN PHẨM</p>
          <p className="text-3xl font-black">{productCount || 0}</p>
        </div>

        {/* Bài học */}
        <div className="border-2 border-black p-6 bg-white shadow-[4px_4px_0_0_#000]">
          <p className="text-xs font-black uppercase tracking-widest text-gray-500 mb-2">TỔNG BÀI HỌC (MODULES)</p>
          <p className="text-3xl font-black">{moduleCount || 0}</p>
        </div>

      </div>

      <div className="mt-12 bg-gray-50 border-2 border-gray-200 p-8 text-center">
        <span className="material-symbols-outlined text-4xl text-gray-400 mb-4">analytics</span>
        <h3 className="text-lg font-bold text-gray-600 mb-2">Chào mừng đến với Admin Dashboard</h3>
        <p className="text-sm text-gray-500">Sử dụng menu bên trái để quản lý Sản phẩm, Bài học và Duyệt đơn hàng.</p>
      </div>
    </div>
  );
}
