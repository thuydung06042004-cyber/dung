'use client';

import Link from 'next/link';
import { login } from './actions';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function LoginContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-white text-black">
      <div className="flex flex-col p-8 md:p-16 justify-between border-b md:border-b-0 md:border-r border-black relative overflow-hidden">
        {/* brutalist background */}
        <div className="absolute inset-0 dot-matrix pointer-events-none opacity-50"></div>
        <div className="relative z-10 hidden md:block">
          <Link href="/" className="font-semibold text-xl tracking-tight">
            MS<span className="text-[#FF3000]">KITTY</span>
          </Link>
        </div>
        <div className="relative z-10 my-16 md:my-0">
          <h1 className="text-[12vw] md:text-[6vw] font-black leading-none tracking-tighter uppercase mb-6">
            LOGIN
            <br />
            <span className="text-[var(--color-brand-blue)]">SYSTEM</span>
          </h1>
          <p className="font-bold uppercase tracking-widest text-sm max-w-sm">
            Truy cập không gian học tập của bạn.
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-center p-8 md:p-24 bg-white relative">
        <Link href="/" className="md:hidden font-semibold text-xl tracking-tight mb-12 absolute top-8 left-8">
          MS<span className="text-[#FF3000]">KITTY</span>
        </Link>
        <div className="w-full max-w-md mx-auto">
          <form className="flex flex-col gap-6 w-full mt-12 md:mt-0">
            {error && (
              <div className="bg-[#FF3000] text-white p-4 font-bold text-sm border-2 border-black">
                <p className="uppercase tracking-widest">ĐĂNG NHẬP THẤT BẠI</p>
                <p className="mt-1 normal-case text-xs font-medium tracking-normal opacity-90">{decodeURIComponent(error)}</p>
              </div>
            )}
            
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="font-bold uppercase tracking-widest text-xs">Email</label>
              <input 
                id="email" 
                name="email" 
                type="email" 
                required 
                className="border-2 border-black p-4 outline-none focus:border-[#FF3000] transition-colors font-bold text-sm"
                placeholder="YOUR@EMAIL.COM"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="font-bold uppercase tracking-widest text-xs">Password</label>
              <input 
                id="password" 
                name="password" 
                type="password" 
                required 
                className="border-2 border-black p-4 outline-none focus:border-[#FF3000] transition-colors font-bold text-sm"
                placeholder="••••••••"
              />
            </div>
            
            <button 
              formAction={login}
              type="submit"
              className="bg-black text-white p-5 font-black uppercase tracking-widest text-sm hover:bg-[#FF3000] border-2 border-black hover:border-[#FF3000] transition-all mt-4 w-full flex justify-center items-center gap-2"
            >
              LOG IN <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </form>

          <div className="mt-12 text-center">
            <p className="font-bold text-xs uppercase tracking-widest text-gray-500">
              Chưa có tài khoản?{' '}
              <Link href="/signup" className="text-black hover:text-[#FF3000] underline decoration-2 underline-offset-4">
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <LoginContent />
    </Suspense>
  );
}
