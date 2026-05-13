"use client";

import Image from 'next/image';
import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { useCart, Product } from '@/context/CartContext';
import { createClient } from '@/utils/supabase/client';
import Navigation from '@/components/Navigation';
import AddToCartButton from '@/components/AddToCartButton';
import LeadMagnetPopup from '@/components/LeadMagnetPopup';

export default function Home() {
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showLeadPopup, setShowLeadPopup] = useState(false);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const { addToCart } = useCart();
  const [session, setSession] = useState<any>(null);
  const [hasCourses, setHasCourses] = useState(false);

  useEffect(() => {
    const checkCourses = async () => {
      if (session?.user?.id) {
        const supabase = createClient();
        const { data } = await supabase.from('user_products').select('id').eq('user_id', session.user.id).limit(1);
        if (data && data.length > 0) {
          setHasCourses(true);
        }
      }
    };
    checkCourses();
  }, [session]);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }: any) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    async function loadProducts() {
      const supabase = createClient();
      const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: true });
      if (data) {
        setProducts(data);
      }
      setIsLoadingProducts(false);
    }
    loadProducts();
  }, []);

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  return (
    <>
      {/* Navigation Component */}
      <Navigation />

      <main>
        {/* Hero Section */}
        <section className="border-b border-gray-200 grid grid-cols-1 md:grid-cols-12 bg-white relative overflow-hidden flex-col-reverse md:flex-row">
          <div className="absolute inset-0 dot-matrix pointer-events-none"></div>
          
          <div className="md:col-span-8 p-6 md:p-16 flex flex-col justify-between border-b md:border-b-0 border-r-0 md:border-r border-gray-200 z-10 min-h-[50vh] md:min-h-[60vh] order-2 md:order-1 text-left items-start">
            <div>
              <span className="inline-block bg-[var(--color-brand-gold)] text-white px-3 py-1 md:px-4 md:py-1.5 text-[10px] font-bold tracking-widest uppercase mb-6 md:mb-8 rounded-none">
                Ref. 2025_V1
              </span>
              <h1 className="text-6xl md:text-[6vw] leading-[0.95] font-black tracking-tighter text-black mb-6 md:mb-8 uppercase">
                KITTY ENGLISH<br/><span className="text-[var(--color-brand-pink)]">NỀN TẢNG TIẾNG ANH</span><br/>BÀI BẢN.
              </h1>
            </div>
            <div className="max-w-xl text-left">
              <p className="text-lg md:text-xl font-medium text-gray-800 tracking-wide leading-relaxed mb-8 md:mb-10">
                Lộ trình 8 tuần – 15 chuyên đề – 30 đề thi thử theo cấu trúc từng tỉnh.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                {hasCourses ? (
                  <Link href="/dashboard" className="bg-[#FF3000] text-white px-6 py-4 md:px-8 md:py-5 text-sm md:text-base font-black uppercase tracking-widest hover:bg-[var(--color-brand-gold)] hover:text-black transition-all duration-200 flex items-center justify-center gap-3 rounded-none w-full sm:w-auto border-4 border-black shadow-[8px_8px_0_0_#000] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-[2px_2px_0_0_#000] hover:-rotate-2 hover:scale-105 group relative overflow-hidden">
                    <div className="absolute inset-0 bg-white/20 transform -translate-x-full group-hover:translate-x-full transition-transform duration-500 skew-x-12"></div>
                    VÀO KHOÁ HỌC CỦA BẠN 
                    <span className="text-2xl inline-block transition-transform duration-300 group-hover:translate-x-6 group-hover:-translate-y-2 group-hover:animate-bounce origin-bottom">🐈</span>
                  </Link>
                ) : (
                  <>
                    <Link href="#materials" className="bg-black text-white px-6 py-4 md:px-8 md:py-5 text-sm md:text-base font-bold uppercase tracking-widest hover:bg-[#FF3000] focus:ring-4 focus:ring-[#FF3000]/50 transition-all flex items-center justify-center gap-3 rounded-none w-full sm:w-auto border-2 border-black hover:border-transparent">
                      KHÁM PHÁ BỘ ĐỀ <span className="material-symbols-outlined">south_east</span>
                    </Link>
                    <button
                      onClick={() => setShowLeadPopup(true)}
                      className="bg-[var(--color-brand-gold)] text-black px-6 py-4 md:px-8 md:py-5 text-sm md:text-base font-bold uppercase tracking-widest hover:bg-[#FF3000] hover:text-white border-2 border-black hover:border-transparent focus:ring-4 focus:ring-[#FF3000]/50 transition-all flex items-center justify-center gap-3 rounded-none w-full sm:w-auto"
                    >
                      <span className="material-symbols-outlined">download</span> TẢI ĐỀ THI THỬ MIỄN PHÍ
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="md:col-span-4 bg-blue-50/30 relative group overflow-hidden flex items-center justify-center p-0 md:p-8 order-1 md:order-2 border-b md:border-b-0 border-gray-200 aspect-square md:aspect-auto">
            {/* Soft decorative elements to match the logo vibe */}
            <div className="absolute top-10 left-10 w-32 h-32 bg-[var(--color-brand-pink)] rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-blob"></div>
            <div className="absolute top-10 right-10 w-32 h-32 bg-[var(--color-brand-blue)] rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-20 left-20 w-32 h-32 bg-[var(--color-brand-gold)] rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-blob animation-delay-4000"></div>

            <video 
              ref={videoRef}
              src="/logo-animated.mp4"
              autoPlay
              loop
              muted={isMuted}
              playsInline
              className="relative z-10 w-full h-full md:h-auto max-h-full object-contain animate-float drop-shadow-[0_20px_20px_rgba(0,0,0,0.15)] cursor-pointer"
              onClick={toggleMute}
            />
            
            <button 
              onClick={toggleMute}
              className="absolute bottom-4 right-4 z-20 w-10 h-10 bg-black/30 hover:bg-black/60 text-white rounded-full backdrop-blur-sm transition-all flex items-center justify-center shadow-lg"
              title={isMuted ? "Bat am thanh" : "Tat am thanh"}
            >
              <span className="material-symbols-outlined text-sm">
                {isMuted ? 'volume_off' : 'volume_up'}
              </span>
            </button>
            <div className="absolute bottom-0 left-0 bg-[var(--color-brand-pink)] text-white p-2 md:p-3 vertical-text font-medium tracking-widest text-[10px] md:text-xs z-10 opacity-90">
              001_SYSTEM_CORE
            </div>
          </div>
        </section>

        {/* Intro Section */}
        <section className="bg-white border-b border-gray-200 p-8 md:p-16 flex justify-start">
          <div className="max-w-4xl text-left">
            <p className="text-lg md:text-xl text-gray-700 font-medium leading-relaxed break-words">
              Tài liệu tiếng Anh được thiết kế theo giáo trình có cấu trúc, phù hợp với học sinh cấp 2, cấp 3. Mỗi bài học đi kèm flashcard, dictation, và bài tập thực hành – giúp bạn xây dựng nền tảng vững chắc.
            </p>
          </div>
        </section>

        {/* Section 01: Materials — 3 tầng sản phẩm */}
        <section id="materials" className="border-b border-gray-200 bg-white/50 py-16 md:py-24 px-6 md:px-16">
          <div className="max-w-7xl mx-auto space-y-20">

            {/* --- TẦNG 1: KHÓA HỌC CỐT LÕI --- */}
            <div>
              <div className="flex items-end gap-6 mb-8 pb-4 border-b-2 border-black">
                <div>
                  <span className="text-[var(--color-brand-gold)] font-bold text-lg">01.</span>
                  <h2 className="text-4xl md:text-5xl font-black tracking-tight uppercase mt-1">Khóa Học Cốt Lõi</h2>
                </div>
                <p className="text-sm text-gray-500 font-medium pb-1 hidden md:block">Lộ trình từ mất gốc đến điểm cao — có cấu trúc, có bài giảng, có bài tập</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {isLoadingProducts ? (
                  <div className="col-span-2 p-12 text-center text-gray-400 font-bold tracking-widest uppercase text-sm">Đang tải...</div>
                ) : products.filter(p => (p as any).product_type === 'core' || !(p as any).product_type).map(product => (
                  <div key={product.id} className="p-6 border-2 border-black flex flex-col justify-between min-h-[320px] bg-white group hover:-translate-y-1 transition-transform shadow-[4px_4px_0px_0px_#000]">
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-[10px] font-black border-2 border-black px-3 py-1 bg-[var(--color-brand-blue)] text-black uppercase tracking-widest">KHÓA HỌC</span>
                        <span className="material-symbols-outlined text-[var(--color-brand-blue)]">school</span>
                      </div>
                      <Link href={`/san-pham/${product.slug || product.id}`} className="hover:text-[#FF3000] transition-colors">
                        <h3 className="text-2xl font-black uppercase tracking-tight text-black leading-snug">{product.name}</h3>
                      </Link>
                      <p className="mt-3 text-sm text-gray-600 font-medium leading-relaxed">{product.description}</p>
                    </div>
                    <div className="flex flex-col gap-4 mt-8">
                      <span className="text-3xl font-black text-[#FF3000]">{product.price.toLocaleString('vi-VN')}đ</span>
                      <div className="flex gap-2">
                        <Link href={`/san-pham/${product.slug || product.id}`} className="flex-1 bg-transparent text-black px-4 py-3 font-bold tracking-widest text-xs uppercase hover:bg-black hover:text-white border-2 border-black transition-all flex items-center justify-center gap-2">
                          XEM <span className="material-symbols-outlined text-sm">visibility</span>
                        </Link>
                        <AddToCartButton product={product} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* --- TẦNG 2: BỘ ĐỀ THI --- */}
            {products.some(p => (p as any).product_type === 'exam_set') && (
              <div>
                <div className="flex items-end gap-6 mb-8 pb-4 border-b-2 border-black">
                  <div>
                    <span className="text-[var(--color-brand-pink)] font-bold text-lg">02.</span>
                    <h2 className="text-4xl md:text-5xl font-black tracking-tight uppercase mt-1">Bộ Đề Thi Thử</h2>
                  </div>
                  <p className="text-sm text-gray-500 font-medium pb-1 hidden md:block">30 đề thi thử chọn lọc theo từng tỉnh thành — cập nhật liên tục</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {products.filter(p => (p as any).product_type === 'exam_set').map(product => (
                    <div key={product.id} className="p-5 border-2 border-black bg-white hover:-translate-y-1 transition-transform shadow-[4px_4px_0px_0px_#000] flex flex-col gap-4">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-black border-2 border-black px-2 py-1 bg-yellow-100 text-yellow-800 uppercase tracking-widest">
                          {(product as any).province || 'Bộ đề'}
                        </span>
                        <span className="material-symbols-outlined text-yellow-500">quiz</span>
                      </div>
                      <div className="flex-1">
                        <Link href={`/san-pham/${product.slug || product.id}`}>
                          <h3 className="text-lg font-black uppercase tracking-tight text-black hover:text-[#FF3000] transition-colors">{product.name}</h3>
                        </Link>
                        <p className="mt-2 text-xs text-gray-500 font-medium">{product.description}</p>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-gray-100 gap-4">
                        <div className="bg-red-50 dark:bg-red-900/20 px-3 py-1 rounded-lg border border-red-200 dark:border-red-800/50">
                          <span className="text-xl font-black text-[#FF3000]">{product.price.toLocaleString('vi-VN')}đ</span>
                        </div>
                        <div className="flex-shrink-0">
                          <AddToCartButton product={product} className="!w-auto !px-4 !py-2 text-[10px]" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* --- TẦNG 3: COMBO TRỌN GÓI --- */}
            {products.some(p => (p as any).product_type === 'combo') && (
              <div>
                <div className="flex items-end gap-6 mb-8 pb-4 border-b-2 border-black">
                  <div>
                    <span className="text-[var(--color-brand-gold)] font-bold text-lg">03.</span>
                    <h2 className="text-4xl md:text-5xl font-black tracking-tight uppercase mt-1">Combo Trọn Gói</h2>
                  </div>
                  <p className="text-sm text-gray-500 font-medium pb-1 hidden md:block">Tiết kiệm hơn khi mua cả bộ — tự động mở khóa tất cả khóa học bên trong</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {products.filter(p => (p as any).product_type === 'combo').map(product => (
                    <div key={product.id} className="relative p-6 border-2 border-black bg-black text-white hover:-translate-y-1 transition-transform shadow-[6px_6px_0px_0px_var(--color-brand-pink)] flex flex-col gap-4">
                      <div className="absolute -top-3 -right-3 bg-[#FF3000] text-white text-[10px] font-black px-3 py-1 uppercase tracking-widest border-2 border-black">
                        TIẾT KIỆM NHẤT
                      </div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-black border-2 border-white px-2 py-1 uppercase tracking-widest">
                          {(product as any).province ? `COMBO ${(product as any).province}` : 'COMBO'}
                        </span>
                        <span className="material-symbols-outlined text-[var(--color-brand-gold)]">redeem</span>
                      </div>
                      <div className="flex-1">
                        <Link href={`/san-pham/${product.slug || product.id}`}>
                          <h3 className="text-xl font-black uppercase tracking-tight hover:text-[var(--color-brand-gold)] transition-colors">{product.name}</h3>
                        </Link>
                        <p className="mt-2 text-xs text-gray-400 font-medium">{product.description}</p>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-white/20 gap-4">
                        <div className="bg-white/10 px-4 py-1.5 rounded-lg border border-white/10">
                          <span className="text-2xl font-black text-[var(--color-brand-gold)]">{product.price.toLocaleString('vi-VN')}đ</span>
                        </div>
                        <div className="flex-shrink-0">
                          <AddToCartButton product={product} className="!w-auto !px-4 !py-2 text-[10px]" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </section>

        {/* Section 02: Core Values */}
        <section id="values" className="bg-[var(--color-brand-blue)] text-white border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/20">
            <div className="p-10 md:p-16 flex flex-col items-center justify-center text-center group cursor-default">
              <span className="text-[var(--color-brand-gold)] opacity-0 group-hover:opacity-100 font-bold mb-4 transition-opacity duration-500 material-symbols-outlined">diamond</span>
              <span className="text-lg md:text-xl font-bold uppercase tracking-widest leading-snug">
                CHẤT LƯỢNG ĐỈNH CAO
              </span>
            </div>
            <div className="p-10 md:p-16 flex flex-col items-center justify-center text-center group cursor-default">
              <span className="text-[var(--color-brand-gold)] opacity-0 group-hover:opacity-100 font-bold mb-4 transition-opacity duration-500 material-symbols-outlined">architecture</span>
              <span className="text-lg md:text-xl font-bold uppercase tracking-widest leading-snug">
                BÀI BẢN - CÓ CẤU TRÚC
              </span>
            </div>
            <div className="p-10 md:p-16 flex flex-col items-center justify-center text-center group cursor-default">
              <span className="text-[var(--color-brand-gold)] opacity-0 group-hover:opacity-100 font-bold mb-4 transition-opacity duration-500 material-symbols-outlined">verified</span>
              <span className="text-lg md:text-xl font-bold uppercase tracking-widest leading-snug">
                CAM KẾT ĐẦU RA
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white p-6 md:p-16 flex flex-col gap-8 md:gap-12 text-black">
        <div className="text-[15vw] md:text-[11vw] font-black leading-[0.8] tracking-tighter select-none pointer-events-none opacity-5">
          MSKITTY
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 border-t-2 border-black pt-8 md:pt-12">
          {/* Navigation Links */}
          <div className="md:col-span-2 flex flex-col gap-4">
            <span className="font-black uppercase text-[10px] tracking-widest text-[#FF3000]">ĐIỀU HƯỚNG</span>
            <Link href="#materials" className="font-bold text-sm hover:text-[#FF3000] uppercase tracking-widest transition-colors w-max">TÀI LIỆU</Link>
            <Link href="#" className="font-bold text-sm hover:text-[#FF3000] uppercase tracking-widest transition-colors w-max">VỀ CHÚNG TÔI</Link>
          </div>

          <div className="md:col-span-2 flex flex-col gap-4">
            <span className="font-black uppercase text-[10px] tracking-widest text-[#FF3000]">PHÁP LÝ</span>
            <Link href="#" className="font-bold text-sm hover:text-[#FF3000] uppercase tracking-widest transition-colors w-max">QUYỀN RIÊNG TƯ</Link>
            <Link href="#" className="font-bold text-sm hover:text-[#FF3000] uppercase tracking-widest transition-colors w-max">ĐIỀU KHOẢN</Link>
          </div>

          {/* Contact & Subscribe Form */}
          <div className="md:col-span-8 flex flex-col md:items-end md:text-right">
            <div>
              <span className="font-black uppercase text-[10px] tracking-widest text-[#FF3000]">LIÊN HỆ</span>
              <a href="mailto:mskittydaytienganh@gmail.com" className="block font-bold text-lg md:text-xl hover:text-[#FF3000] transition-colors mt-2 tracking-tight">
                mskittydaytienganh@gmail.com
              </a>
            </div>
            
            <div className="flex flex-col sm:flex-row w-full md:w-auto mt-8">
              <input 
                type="email" 
                placeholder="NHẬP EMAIL CỦA BẠN" 
                className="border-2 border-black px-4 py-4 sm:py-3 md:w-80 outline-none focus:border-[#FF3000] rounded-none font-bold placeholder-gray-400 text-sm focus:ring-0 transition-colors"
                required
              />
              <button className="bg-black text-white px-8 py-4 sm:py-3 font-bold tracking-widest text-sm uppercase hover:bg-[#FF3000] transition-colors rounded-none mt-4 sm:mt-0 sm:-ml-0.5 border-2 border-black hover:border-[#FF3000]">
                ĐĂNG KÝ
              </button>
            </div>
            
            <div className="mt-12 opacity-50 uppercase tracking-widest text-[10px] font-bold">
              <p>© 2025 MS KITTY ENGLISH.</p>
              <p className="mt-1">Built with Structure.</p>
            </div>
          </div>
        </div>
      </footer>
      {/* Lead Magnet Popup */}
      {showLeadPopup && <LeadMagnetPopup onClose={() => setShowLeadPopup(false)} />}
    </>
  );
}
