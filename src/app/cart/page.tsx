'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import Navigation from '@/components/Navigation';

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, total } = useCart();

  return (
    <div className="min-h-screen bg-white text-black flex flex-col">
      {/* Navigation - simplified for cart */}
      <Navigation />

      <main className="flex-grow flex flex-col md:flex-row relative">
        <div className="absolute inset-0 dot-matrix pointer-events-none opacity-30"></div>
        
        {/* Cart Items Section */}
        <div className="w-full md:w-2/3 p-4 md:p-16 relative z-10 border-b md:border-b-0 md:border-r border-black">
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-12">
            GIỎ HÀNG <span className="text-[var(--color-brand-blue)]">CỦA BẠN</span>
          </h1>

          {items.length === 0 ? (
            <div className="border-2 border-black p-8 bg-gray-50 flex flex-col items-center justify-center text-center">
              <span className="material-symbols-outlined text-4xl mb-4 text-gray-400">shopping_cart</span>
              <p className="font-bold uppercase tracking-widest text-sm text-gray-500 mb-6">Giỏ hàng của bạn đang trống.</p>
              <Link href="/#materials" className="bg-black text-white px-8 py-4 font-bold tracking-widest text-xs uppercase hover:bg-[#FF3000] transition-colors">
                XEM TÀI LIỆU NGAY
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {items.map((item) => (
                <div key={item.product.id} className="border-2 border-black p-4 md:p-6 bg-white flex flex-col sm:flex-row justify-between sm:items-center gap-4 lg:gap-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <div className="flex-1">
                    <span className="text-[10px] font-bold border-2 border-black px-2 py-1 text-black inline-block mb-2">
                       {item.product.type}
                    </span>
                    <h3 className="text-lg md:text-xl font-bold uppercase tracking-tight">{item.product.name}</h3>
                    <p className="text-[#FF3000] font-black mt-2 text-lg">{item.product.price.toLocaleString('vi-VN')}đ</p>
                  </div>
                  
                  <div className="flex items-center gap-4 md:gap-8 justify-between sm:justify-end">
                    <div className="flex items-center border-2 border-black">
                      <button 
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="px-3 py-1 hover:bg-black hover:text-white transition-colors"
                      >
                        -
                      </button>
                      <span className="px-4 py-1 font-bold border-x-2 border-black">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className="px-3 py-1 hover:bg-black hover:text-white transition-colors"
                      >
                        +
                      </button>
                    </div>
                    
                    <button 
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-gray-400 hover:text-[#FF3000] transition-colors"
                      title="Xóa khỏi giỏ hàng"
                    >
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Summary Section */}
        <div className="w-full md:w-1/3 p-4 md:p-16 relative z-10 bg-white">
          <div className="border-2 border-black p-6 md:p-8 sticky top-24 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white">
            <h2 className="text-2xl font-black uppercase tracking-tight mb-8 border-b-2 border-black pb-4">TỔNG ĐƠN HÀNG</h2>
            
            <div className="flex justify-between items-center mb-4 text-sm font-semibold text-gray-600">
              <span className="uppercase tracking-widest">Tạm tính</span>
              <span>{total.toLocaleString('vi-VN')}đ</span>
            </div>
            
            <div className="flex justify-between items-center mb-8 text-sm font-semibold text-gray-600">
              <span className="uppercase tracking-widest">Giảm giá</span>
              <span>0đ</span>
            </div>
            
            <div className="flex justify-between items-center mb-8 pb-8 border-b-2 border-black border-dashed">
              <span className="font-black uppercase tracking-widest">Tổng cộng</span>
              <span className="text-3xl font-black text-[#FF3000]">{total.toLocaleString('vi-VN')}đ</span>
            </div>
            
            <Link 
              href="/checkout"
              className={`block text-center border-2 border-black p-5 font-black uppercase tracking-widest text-sm transition-all w-full ${items.length === 0 ? 'bg-gray-200 text-gray-400 cursor-not-allowed pointer-events-none' : 'bg-[#FF3000] text-white hover:bg-black border-[#FF3000] hover:border-black'}`}
            >
              THANH TOÁN
            </Link>
            
            <Link 
              href="/"
              className="mt-4 block text-center border-2 border-black p-4 font-black uppercase tracking-widest text-sm transition-all w-full bg-white text-black hover:bg-gray-100"
            >
              TIẾP TỤC MUA SẮM
            </Link>
            
            <p className="text-center text-[10px] uppercase font-bold tracking-widest mt-6 text-gray-400">
              Bảo mật 100% qua SSL
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
