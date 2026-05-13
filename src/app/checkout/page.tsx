"use client";

import Navigation from '@/components/Navigation';
import { useCart } from '@/context/CartContext';
import { createClient } from '@/utils/supabase/client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [isPaid, setIsPaid] = useState(false);

  useEffect(() => {
    if (!orderConfirmed || !orderId || isPaid) return;

    const checkStatus = async () => {
      const supabase = createClient();
      const { data } = await supabase.from('orders').select('status').eq('id', orderId).single();
      if (data && data.status === 'paid') {
        setIsPaid(true);
      }
    };

    const intervalId = setInterval(checkStatus, 5000);
    return () => clearInterval(intervalId);
  }, [orderConfirmed, orderId, isPaid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if(items.length === 0) return;
    setIsSubmitting(true);
    
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      alert("Vui lòng đăng nhập để thực hiện đặt hàng!");
      setIsSubmitting(false);
      return;
    }
    
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        total_amount: total,
        status: 'pending_transfer',
        customer_name: name,
        customer_phone: phone,
        user_email: email || user.email
      })
      .select('id')
      .single();
      
    if (orderError || !orderData) {
      alert("Có lỗi xảy ra khi tạo đơn hàng. Vui lòng thử lại!");
      setIsSubmitting(false);
      console.error(orderError);
      return;
    }
    
    const orderItemsToInsert = items.map(item => ({
      order_id: orderData.id,
      product_id: item.product.id,
      price: item.product.price,
      quantity: item.quantity
    }));
    
    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItemsToInsert);
      
    if (!itemsError) {
      setOrderId(orderData.id);
      setOrderRef(orderData.id.split('-')[0].toUpperCase());
      setOrderConfirmed(true);
      clearCart();
    } else {
      alert("Có lỗi xảy ra khi lưu chi tiết đơn hàng.");
      console.error(itemsError);
    }
    
    setIsSubmitting(false);
  };


  if (orderConfirmed) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center py-12 md:py-24 px-4 font-sans">
        <div className="bg-white border-2 border-black max-w-xl w-full p-8 shadow-[8px_8px_0_0_#000]">
          <div className="flex flex-col items-center text-center">
            {isPaid ? (
              <>
                <span className="material-symbols-outlined text-[80px] text-green-500 mb-4 animate-bounce">celebration</span>
                <h1 className="text-3xl font-black uppercase tracking-tight mb-2 text-green-600">THANH TOÁN THÀNH CÔNG!</h1>
                <p className="text-gray-600 font-medium mb-8">
                  Hệ thống đã xác nhận khoản thanh toán của bạn. Tài khoản đã được kích hoạt.
                </p>
                <Link href="/dashboard" className="bg-[#FF3000] text-white px-8 py-4 font-black uppercase tracking-widest text-sm hover:bg-[var(--color-brand-gold)] hover:text-black transition-all duration-200 w-full border-4 border-black block shadow-[8px_8px_0_0_#000] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-[2px_2px_0_0_#000] hover:-rotate-2 hover:scale-105 group relative overflow-hidden">
                  <div className="absolute inset-0 bg-white/20 transform -translate-x-full group-hover:translate-x-full transition-transform duration-500 skew-x-12"></div>
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    VÀO HỌC NGAY <span className="text-2xl inline-block transition-transform duration-300 group-hover:translate-x-6 group-hover:-translate-y-2 group-hover:animate-bounce origin-bottom">🐈</span>
                  </span>
                </Link>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[80px] text-[var(--color-brand-blue)] mb-4 animate-pulse">hourglass_empty</span>
                <h1 className="text-3xl font-black uppercase tracking-tight mb-2">ĐẶT HÀNG THÀNH CÔNG</h1>
                <p className="text-gray-600 font-medium mb-4">
                  Mã đơn hàng của bạn là: <strong className="text-black bg-[var(--color-brand-gold)] px-2">{orderRef}</strong>
                </p>
                <p className="text-sm text-blue-600 font-bold bg-blue-50 py-2 px-4 rounded mb-8 animate-pulse">
                  Đang chờ hệ thống xác nhận thanh toán... (Tự động cập nhật)
                </p>
                
                <div className="w-full bg-gray-50 border-2 border-dashed border-gray-300 p-6 mb-8 text-left">
                  <h3 className="font-black uppercase tracking-widest text-sm mb-4">HƯỚNG DẪN THANH TOÁN</h3>
                  <p className="text-sm font-medium text-gray-700 mb-4 leading-relaxed">
                    Vui lòng chuyển khoản đến số tài khoản bên dưới. Sau khi hệ thống xác nhận thanh toán (thời gian làm việc 15-30 phút), chúng tôi sẽ mở quyền truy cập tài liệu và gửi Email cho bạn.
                  </p>
                  
                  <div className="bg-white border-2 border-black p-4 space-y-3 font-semibold text-lg">
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-sm uppercase tracking-widest text-gray-400">Ngân hàng</span>
                      <span>VIETCOMBANK (VCB)</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-sm uppercase tracking-widest text-gray-400">Số tài khoản</span>
                      <span className="text-xl font-black tracking-widest">1234567890</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-sm uppercase tracking-widest text-gray-400">Chủ tài khoản</span>
                      <span>NGUYEN THI KITTY</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm uppercase tracking-widest text-gray-400">Nội dung CK</span>
                      <span className="text-[#FF3000] font-black">{orderRef}</span>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-center">
                     <div className="w-48 h-48 border-4 border-black bg-white flex flex-col items-center justify-center p-2 relative overflow-hidden">
                        <span className="material-symbols-outlined text-[60px] text-gray-300 opacity-50 mb-2">qr_code_2</span>
                        <span className="text-[10px] font-black tracking-widest text-gray-400 uppercase text-center">[MÃ QR CỦA BẠN SẼ NẰM Ở ĐÂY]</span>
                     </div>
                  </div>
                </div>

                <Link href="/" className="bg-black text-white px-8 py-4 font-black uppercase tracking-widest text-sm hover:bg-[#FF3000] transition-colors w-full border-2 border-black block">
                  QUAY VỀ TRANG CHỦ
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-[#FAFAFA] text-black flex flex-col">
      <Navigation />
      
      <main className="flex-grow container mx-auto px-4 md:px-8 py-12 md:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-16 items-start">
        
        {/* Form Column */}
        <div className="md:col-span-7 bg-white border-2 border-black p-6 md:p-10 shadow-[8px_8px_0_0_#000]">
          <h1 className="text-3xl font-black uppercase tracking-tight mb-8 border-b-4 border-black pb-4 inline-block">
            THÔNG TIN NHẬN HÀNG
          </h1>
          
          <form id="checkout-form" onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-black uppercase tracking-widest mb-2">Họ và Tên</label>
              <input 
                required 
                value={name}
                onChange={e => setName(e.target.value)}
                type="text" 
                className="w-full border-2 border-black p-4 font-bold outline-none focus:border-[#FF3000] transition-colors bg-gray-50 focus:bg-white" 
                placeholder="Nguyễn Văn A" 
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-black uppercase tracking-widest mb-2">Số Điện Thoại</label>
                <input 
                  required 
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  type="tel" 
                  className="w-full border-2 border-black p-4 font-bold outline-none focus:border-[#FF3000] transition-colors bg-gray-50 focus:bg-white" 
                  placeholder="0912..." 
                />
              </div>
              <div>
                <label className="block text-sm font-black uppercase tracking-widest mb-2">Email (Tùy chọn)</label>
                <input 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  type="email" 
                  className="w-full border-2 border-black p-4 font-bold outline-none focus:border-[#FF3000] transition-colors bg-gray-50 focus:bg-white" 
                  placeholder="name@example.com" 
                />
              </div>
            </div>
            
            <div className="pt-6 border-t-2 border-gray-100">
               <p className="text-sm font-medium text-gray-500 bg-[var(--color-brand-blue)]/20 p-4 border border-[var(--color-brand-blue)] rounded-sm">
                 <strong className="text-black">Lưu ý quan trọng:</strong> Hệ thống sử dụng chế độ Thanh toán Chuyển khoản Thủ công. Bạn sẽ nhận được Thông tin Số Tài Khoản kèm Mã Nhận Diện sau khi xác nhận đặt hàng.
               </p>
            </div>
          </form>
        </div>

        {/* Order Summary Column */}
        <div className="md:col-span-5 bg-black text-white p-6 md:p-10 sticky top-32 shadow-[8px_8px_0_0_#FF3000]">
          <h2 className="text-2xl font-black uppercase tracking-tight mb-8 flex items-center gap-3">
             <span className="material-symbols-outlined text-[var(--color-brand-pink)]">shopping_bag</span>
             TÓM TẮT ĐƠN HÀNG
          </h2>
          
          <div className="space-y-4 mb-8">
            {items.map(item => (
              <div key={item.product.id} className="flex justify-between items-start border-b border-gray-800 pb-4">
                <div>
                   <h3 className="font-bold text-sm tracking-wide uppercase">{item.product.name}</h3>
                   <span className="text-[10px] tracking-widest text-gray-400 mt-1 block">SỐ LƯỢNG: {item.quantity}</span>
                </div>
                <span className="font-black text-[var(--color-brand-gold)]">
                  {(item.product.price * item.quantity).toLocaleString('vi-VN')}đ
                </span>
              </div>
            ))}
            
            {items.length === 0 && (
               <div className="text-center text-gray-500 py-4 font-bold text-sm">
                 GIỎ HÀNG TRỐNG
               </div>
            )}
          </div>
          
          <div className="flex justify-between items-end border-t-4 border-white pt-6 mb-8">
            <span className="text-sm font-black uppercase tracking-widest text-gray-400">TỔNG CỘNG</span>
            <span className="text-3xl font-black text-[#FF3000]">{total.toLocaleString('vi-VN')}đ</span>
          </div>
          
          <button 
            type="submit" 
            form="checkout-form"
            disabled={isSubmitting || items.length === 0}
            className={`w-full py-5 font-black uppercase tracking-widest text-sm flex justify-center items-center gap-2 border-2 ${isSubmitting || items.length === 0 ? 'bg-gray-800 text-gray-500 border-gray-800 cursor-not-allowed' : 'bg-white text-black border-white hover:bg-[#FF3000] hover:text-white hover:border-[#FF3000] transition-colors'}`}
          >
            {isSubmitting ? 'ĐANG XỬ LÝ...' : 'XÁC NHẬN ĐẶT HÀNG'} <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </div>

      </main>
    </div>
  );
}
