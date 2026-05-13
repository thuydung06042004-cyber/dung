'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useCart } from '@/context/CartContext';
import { Menu, X, ShoppingBag, Trophy, LogOut, BookOpen } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import NotificationBell from '@/components/NotificationBell';

export default function Navigation() {
  const pathname = usePathname();
  const [session, setSession] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { items } = useCart();
  const supabase = createClient();

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }: any) => {
      setSession(session);
      if (session?.user) {
        const { data } = await supabase.from('user_roles').select('role').eq('user_id', session.user.id).single();
        setIsAdmin(data?.role === 'admin');
      }
    });
    
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event: any, session: any) => {
      setSession(session);
      if (session?.user) {
        const { data } = await supabase.from('user_roles').select('role').eq('user_id', session.user.id).single();
        setIsAdmin(data?.role === 'admin');
      } else {
        setIsAdmin(false);
      }
    });
    return () => listener?.subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const navItems = [
    { name: 'TRANG CHỦ', href: '/' },
    { name: 'TÀI LIỆU', href: '/#materials' },
    { name: 'XẾP HẠNG', href: '/leaderboard', icon: <Trophy size={14} /> },
    { name: 'MIỄN PHÍ', href: '/freebies', className: 'text-emerald-600' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-[#0D0D0D] border-b-4 border-black dark:border-white/20 transition-colors">
      <div className="container mx-auto px-4 py-3 md:py-4 flex justify-between items-center">
        
        {/* LEFT: Logo & Main Nav */}
        <div className="flex items-center gap-12">
          <Link href="/" className="text-2xl md:text-3xl font-black uppercase tracking-tighter hover:scale-110 hover:-rotate-2 transition-transform duration-200 inline-block origin-left">
            MS<span className="text-[#FF3000]">KITTY</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`font-black uppercase tracking-widest text-[11px] hover:text-[#FF3000] hover:scale-110 hover:-rotate-2 transition-all duration-200 inline-block flex items-center gap-1.5 ${
                  pathname === item.href ? 'text-[#FF3000]' : item.className || 'text-black dark:text-white'
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* RIGHT: Cart, Auth, Theme */}
        <div className="hidden md:flex items-center gap-6">
          {/* Cart Icon */}
          <Link href="/cart" className="relative p-2 group bg-gray-50 dark:bg-white/5 border-2 border-transparent hover:border-black hover:-rotate-3 hover:scale-110 transition-all duration-200">
            <ShoppingBag size={20} className="group-hover:text-[#FF3000] transition-colors" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#FF3000] text-white text-[9px] font-black w-5 h-5 flex items-center justify-center border-2 border-black dark:border-white rounded-none">
                {cartCount}
              </span>
            )}
          </Link>

          <div className="h-8 w-[2px] bg-black/10 dark:bg-white/10" />

          {!session ? (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="border-2 border-black dark:border-white px-5 py-2 font-black uppercase text-[11px] tracking-widest hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-200 shadow-[4px_4px_0_0_#000] dark:shadow-[4px_4px_0_0_rgba(255,255,255,0.2)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none hover:-rotate-2 bg-white dark:bg-transparent"
              >
                ĐĂNG NHẬP
              </Link>
              <Link
                href="/signup"
                className="bg-[#FF3000] text-white px-5 py-2 font-black uppercase text-[11px] tracking-widest hover:bg-black hover:text-white transition-all duration-200 shadow-[4px_4px_0_0_rgba(0,0,0,0.3)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none border-2 border-black hover:rotate-2"
              >
                ĐĂNG KÝ
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <NotificationBell userId={session.user.id} />
              <div className="h-8 w-[2px] bg-black/10 dark:bg-white/10 mx-2" />
              {isAdmin ? (
                <Link
                  href="/admin"
                  className="bg-[var(--color-brand-pink)] text-black px-5 py-2 font-black uppercase text-[11px] tracking-widest border-2 border-black flex items-center gap-2 hover:bg-black hover:text-white transition-all duration-200 shadow-[4px_4px_0_0_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_#000] hover:-rotate-2"
                >
                  <BookOpen size={16} />
                  ADMIN PANEL
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  className="bg-[var(--color-brand-blue)] text-blue-900 px-5 py-2 font-black uppercase text-[11px] tracking-widest border-2 border-black flex items-center gap-2 hover:bg-black hover:text-white transition-all duration-200 shadow-[4px_4px_0_0_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_#000] hover:-rotate-2"
                >
                  <BookOpen size={16} />
                  KHOÁ HỌC CỦA BẠN
                </Link>
              )}
              <button 
                onClick={handleSignOut}
                className="p-2 border-2 border-black bg-white dark:bg-white/10 hover:bg-red-50 transition-all duration-200 group hover:rotate-6 hover:scale-110"
                title="Đăng xuất"
              >
                <LogOut size={20} className="text-gray-400 group-hover:text-[#FF3000]" />
              </button>
            </div>
          )}
          
          <ThemeToggle />
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden flex items-center gap-3">
           <ThemeToggle />
           <Link href="/cart" className="relative p-2 border-2 border-black">
              <ShoppingBag size={20} />
              {cartCount > 0 && <span className="absolute -top-2 -right-2 bg-[#FF3000] text-white text-[9px] font-black w-5 h-5 flex items-center justify-center border-2 border-black">{cartCount}</span>}
           </Link>
           <button
            className="p-2 border-2 border-black bg-black text-white dark:bg-white dark:text-black"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-black border-t-4 border-black dark:border-gray-700 p-6 flex flex-col gap-6 animate-in slide-in-from-top duration-300">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`font-black uppercase tracking-widest text-lg flex items-center gap-3 ${
                pathname === item.href ? 'text-[#FF3000]' : 'text-black dark:text-white'
              }`}
            >
              {item.name}
            </Link>
          ))}
          
          {!session ? (
            <div className="flex flex-col gap-4 pt-4 border-t-2 border-black/10">
              <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="border-4 border-black text-center py-4 font-black uppercase bg-white text-black">ĐĂNG NHẬP</Link>
              <Link href="/signup" onClick={() => setMobileMenuOpen(false)} className="bg-[#FF3000] text-white text-center py-4 font-black uppercase border-4 border-black">ĐĂNG KÝ</Link>
            </div>
          ) : (
            <div className="flex flex-col gap-4 pt-4 border-t-2 border-black/10">
              {isAdmin ? (
                <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="bg-[var(--color-brand-pink)] text-black text-center py-4 font-black uppercase border-4 border-black flex items-center justify-center gap-2">
                  <BookOpen size={20} /> ADMIN PANEL
                </Link>
              ) : (
                <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="bg-[var(--color-brand-blue)] text-blue-900 text-center py-4 font-black uppercase border-4 border-black flex items-center justify-center gap-2">
                  <BookOpen size={20} /> KHOÁ HỌC CỦA BẠN
                </Link>
              )}
              <button onClick={handleSignOut} className="border-4 border-black text-center py-4 font-black uppercase bg-gray-100 flex items-center justify-center gap-2">
                <LogOut size={20} /> ĐĂNG XUẤT
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
