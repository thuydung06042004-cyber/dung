"use client";

import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';

type OrderItem = {
  product_id: string;
  products: { name: string; price: number; product_type: string };
};
type Order = {
  id: string;
  user_id: string;
  user_email: string;
  total_amount: number;
  status: string;
  created_at: string;
  order_items: OrderItem[];
};
type ComboChild = { child_id: string };

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('pending_transfer');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const PAGE_SIZE = 20;
  const supabase = createClient();

  const fetchOrders = async (isLoadMore = false) => {
    if (isLoadMore) setLoadingMore(true);
    else {
      setLoading(true);
      setPage(0);
    }

    const currentPage = isLoadMore ? page + 1 : 0;
    const from = currentPage * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    let query = supabase
      .from('orders')
      .select('id, user_id, user_email, total_amount, status, created_at, order_items(product_id, products(name, price, product_type))')
      .order('created_at', { ascending: false })
      .range(from, to);

    if (statusFilter !== 'all') query = query.eq('status', statusFilter);

    const { data, error } = await query;
    if (error) {
      console.error(error);
    } else {
      const newOrders = data as unknown as Order[];
      if (isLoadMore) {
        setOrders(prev => [...prev, ...newOrders]);
      } else {
        setOrders(newOrders);
      }
      setHasMore(newOrders.length === PAGE_SIZE);
      if (isLoadMore) setPage(currentPage);
    }
    
    setLoading(false);
    setLoadingMore(false);
  };

  useEffect(() => { fetchOrders(); }, [statusFilter]);

  const approveOrder = async (order: Order) => {
    if (!order.user_id) {
      alert('Lỗi: Đơn hàng này không có ID người dùng (user_id). Vui lòng kiểm tra lại dữ liệu.');
      return;
    }
    if (!confirm(`Xác nhận đã nhận tiền cho đơn hàng của ${order.user_email}?`)) return;
    setProcessingId(order.id);

    // 1. Cập nhật trạng thái đơn hàng → paid
    const { error } = await supabase.from('orders').update({ status: 'paid' }).eq('id', order.id);
    if (error) { alert('Lỗi: ' + error.message); setProcessingId(null); return; }

    // 2. Tự động mở khóa sản phẩm con nếu có Combo
    for (const item of order.order_items) {
      if (item.products?.product_type === 'combo') {
        // Lấy danh sách sản phẩm con của combo này
        const { data: children } = await supabase
          .from('combo_products')
          .select('child_id')
          .eq('combo_id', item.product_id);

        if (children && children.length > 0) {
          // Tạo đơn hàng "ảo" đã thanh toán cho từng sản phẩm con
          for (const child of children as ComboChild[]) {
            // Kiểm tra nếu chưa có đơn cho sản phẩm con này
            const { data: existing } = await supabase
              .from('orders')
              .select('id')
              .eq('user_id', order.user_id)
              .eq('status', 'paid')
              .limit(1);

            // Tạo order record ảo cho sản phẩm con
            const { data: childOrder } = await supabase
              .from('orders')
              .insert([{
                user_id: order.user_id,
                user_email: order.user_email,
                total_amount: 0, // Đã trả qua combo
                status: 'paid',
              }])
              .select()
              .single();

            if (childOrder) {
              await supabase.from('order_items').insert([{
                order_id: childOrder.id,
                product_id: child.child_id,
                quantity: 1,
                unit_price: 0,
              }]);
            }
          }
        }
      }
    }

    setProcessingId(null);
    fetchOrders();
  };

  const cancelOrder = async (id: string) => {
    if (!confirm('Hủy đơn hàng này?')) return;
    await supabase.from('orders').update({ status: 'cancelled' }).eq('id', id);
    fetchOrders();
  };

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight flex items-center gap-2">
            <span className="material-symbols-outlined text-[var(--color-brand-pink)] text-3xl">receipt_long</span>
            Quản Lý Đơn Hàng
          </h1>
          <p className="text-xs text-gray-500 mt-1 font-bold uppercase tracking-widest">Duyệt combo sẽ tự động mở khóa sản phẩm con</p>
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="border-2 border-black p-2.5 font-bold uppercase tracking-widest text-sm bg-white focus:outline-none">
          <option value="pending_transfer">Chờ chuyển khoản</option>
          <option value="paid">Đã thanh toán</option>
          <option value="cancelled">Đã hủy</option>
          <option value="all">Tất cả</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 justify-center text-gray-400">
          <span className="material-symbols-outlined animate-spin">progress_activity</span>
          <span className="font-bold uppercase tracking-widest text-sm">Đang tải...</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="border-2 border-dashed border-gray-300 p-16 text-center text-gray-400 font-bold uppercase tracking-widest text-sm">
          Không có đơn hàng nào ở trạng thái này
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map(order => {
            const hasCombo = order.order_items?.some(i => i.products?.product_type === 'combo');
            return (
              <div key={order.id} className="bg-white border-2 border-black shadow-[8px_8px_0_0_#000] overflow-hidden">
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b-2 border-gray-100 bg-gray-50">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-[10px] font-black uppercase tracking-widest border border-gray-400 px-2 py-1 text-gray-500">
                      #{order.id.split('-')[0].toUpperCase()}
                    </span>
                    <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 ${
                      order.status === 'paid' ? 'bg-green-100 text-green-700 border border-green-700' :
                      order.status === 'pending_transfer' ? 'bg-yellow-100 text-yellow-700 border border-yellow-700' :
                      'bg-red-100 text-red-700 border border-red-700'
                    }`}>
                      {order.status === 'paid' ? '✓ ĐÃ THANH TOÁN' : order.status === 'pending_transfer' ? '⏳ CHỜ CHUYỂN KHOẢN' : '✕ ĐÃ HỦY'}
                    </span>
                    {hasCombo && (
                      <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-pink-100 text-pink-700 border border-pink-300">
                        🎁 COMBO
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-400 font-bold">{new Date(order.created_at).toLocaleString('vi-VN')}</span>
                </div>

                <div className="flex flex-col md:flex-row">
                  {/* Order Detail */}
                  <div className="flex-1 p-6">
                    <h3 className="text-base font-black text-black mb-1">{order.user_email}</h3>
                    <div className="mt-4 space-y-2">
                      {order.order_items?.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm py-1 border-b border-gray-100 last:border-0">
                          <div className="flex items-center gap-2">
                            {item.products?.product_type === 'combo' && <span className="text-[10px] bg-pink-100 text-pink-700 px-1.5 py-0.5 font-black uppercase">COMBO</span>}
                            {item.products?.product_type === 'exam_set' && <span className="text-[10px] bg-yellow-100 text-yellow-700 px-1.5 py-0.5 font-black uppercase">ĐỀ THI</span>}
                            <span className="font-bold text-gray-800">{item.products?.name || 'Sản phẩm không xác định'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    {hasCombo && order.status === 'pending_transfer' && (
                      <p className="mt-4 text-xs text-pink-600 font-bold border border-pink-200 bg-pink-50 px-3 py-2">
                        ⚡ Duyệt đơn này sẽ tự động mở khóa TẤT CẢ sản phẩm trong combo cho học sinh.
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="md:w-56 p-6 flex flex-col justify-between gap-4 border-t-2 md:border-t-0 md:border-l-2 border-dashed border-gray-200">
                    <div className="text-right">
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">TỔNG TIỀN</p>
                      <p className="text-3xl font-black text-black mt-1">{Number(order.total_amount).toLocaleString('vi-VN')}đ</p>
                    </div>

                    <div className="space-y-2">
                      {order.status === 'pending_transfer' && (
                        <button onClick={() => approveOrder(order)} disabled={processingId === order.id}
                          className="w-full bg-[#FF3000] text-white border-2 border-black font-black text-xs px-4 py-3 uppercase tracking-widest hover:bg-black transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
                          {processingId === order.id
                            ? <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                            : <span className="material-symbols-outlined text-sm">check_circle</span>}
                          {processingId === order.id ? 'Đang xử lý...' : 'Đã nhận tiền'}
                        </button>
                      )}
                      {order.status !== 'cancelled' && order.status !== 'paid' && (
                        <button onClick={() => cancelOrder(order.id)}
                          className="w-full bg-white text-gray-500 border-2 border-gray-200 font-bold text-xs px-4 py-2 uppercase tracking-widest hover:border-black hover:text-black transition-colors">
                          Hủy đơn
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {hasMore && (
            <div className="pt-4 flex justify-center">
              <button
                onClick={() => fetchOrders(true)}
                disabled={loadingMore}
                className="px-8 py-3 bg-white border-2 border-black font-black uppercase tracking-widest text-xs hover:bg-black hover:text-white transition-all shadow-[4px_4px_0_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50"
              >
                {loadingMore ? 'Đang tải...' : 'Tải thêm đơn hàng'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
