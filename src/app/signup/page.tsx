'use client';

import Link from 'next/link';
import { signup } from '../login/actions';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState, useRef } from 'react';

function SignupContent() {
  const searchParams = useSearchParams();
  const serverError = searchParams.get('error');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [clientError, setClientError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const passwordMinLength = 6;
  const isPasswordLongEnough = password.length >= passwordMinLength;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setClientError('');

    if (!email.trim()) {
      setClientError('Vui lòng nhập email.');
      return;
    }
    if (!isEmailValid) {
      setClientError('Email không đúng định dạng. Ví dụ: ten@gmail.com');
      return;
    }
    if (!isPasswordLongEnough) {
      setClientError(`Mật khẩu cần ít nhất ${passwordMinLength} ký tự.`);
      return;
    }

    setIsSubmitting(true);
    
    // Submit via server action
    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);
    
    try {
      await signup(formData);
    } catch {
      // redirect from server action throws, which is expected
    }
    setIsSubmitting(false);
  };

  const displayError = clientError || (serverError ? decodeURIComponent(serverError) : '');

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-white text-black">
      <div className="flex flex-col p-8 md:p-16 justify-between border-b md:border-b-0 md:border-r border-black relative overflow-hidden order-2 md:order-1">
        <div className="flex flex-col justify-center h-full bg-white relative z-10 w-full max-w-md mx-auto md:mx-0">
          <Link href="/" className="md:hidden font-semibold text-xl tracking-tight mb-12 absolute top-0 left-0">
            MS<span className="text-[#FF3000]">KITTY</span>
          </Link>
          <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-6 w-full mt-12 md:mt-0">
            {displayError && (
              <div className="bg-[#FF3000] text-white p-4 font-bold text-sm border-2 border-black">
                <p className="uppercase tracking-widest">ĐĂNG KÝ THẤT BẠI</p>
                <p className="mt-1 normal-case text-xs font-medium tracking-normal opacity-90">{displayError}</p>
              </div>
            )}
            
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="font-bold uppercase tracking-widest text-xs">Email</label>
              <input 
                id="email" 
                name="email" 
                type="email" 
                required 
                value={email}
                onChange={e => { setEmail(e.target.value); setClientError(''); }}
                className={`border-2 p-4 outline-none transition-colors font-bold text-sm ${
                  email && !isEmailValid ? 'border-[#FF3000] bg-red-50' : 'border-black focus:border-[#FF3000]'
                }`}
                placeholder="ten@gmail.com"
              />
              {email && !isEmailValid && (
                <span className="text-[#FF3000] text-xs font-bold">Email không đúng định dạng</span>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="font-bold uppercase tracking-widest text-xs">Mật khẩu</label>
              <input 
                id="password" 
                name="password" 
                type="password" 
                required 
                value={password}
                onChange={e => { setPassword(e.target.value); setClientError(''); }}
                className={`border-2 p-4 outline-none transition-colors font-bold text-sm ${
                  password && !isPasswordLongEnough ? 'border-[#FF3000] bg-red-50' : 'border-black focus:border-[#FF3000]'
                }`}
                placeholder="••••••••"
              />
              {/* Password requirements */}
              <div className="flex items-center gap-2 mt-1">
                <span className={`material-symbols-outlined text-sm ${isPasswordLongEnough ? 'text-green-500' : 'text-gray-300'}`}>
                  {isPasswordLongEnough ? 'check_circle' : 'radio_button_unchecked'}
                </span>
                <span className={`text-xs font-medium ${isPasswordLongEnough ? 'text-green-600' : 'text-gray-400'}`}>
                  Tối thiểu {passwordMinLength} ký tự (chữ, số, hoặc ký tự đặc biệt đều được)
                </span>
              </div>
            </div>
            
            <button 
              type="submit"
              disabled={isSubmitting || !isEmailValid || !isPasswordLongEnough}
              className={`p-5 font-black uppercase tracking-widest text-sm transition-all mt-4 w-full flex justify-center items-center gap-2 border-2 ${
                isSubmitting || !isEmailValid || !isPasswordLongEnough
                  ? 'bg-gray-300 text-gray-500 border-gray-300 cursor-not-allowed'
                  : 'bg-[#FF3000] text-white border-[#FF3000] hover:bg-black hover:border-black'
              }`}
            >
              {isSubmitting ? (
                <>ĐANG TẠO TÀI KHOẢN... <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span></>
              ) : (
                <>TẠO TÀI KHOẢN <span className="material-symbols-outlined text-[18px]">arrow_forward</span></>
              )}
            </button>
          </form>

          <div className="mt-12 text-center md:text-left">
            <p className="font-bold text-xs uppercase tracking-widest text-gray-500">
              Đã có tài khoản?{' '}
              <Link href="/login" className="text-black hover:text-[#FF3000] underline decoration-2 underline-offset-4">
                Đăng nhập
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col p-8 md:p-16 justify-between border-b md:border-b-0 border-black relative overflow-hidden order-1 md:order-2 bg-[var(--color-brand-gold)]">
        {/* brutalist background */}
        <div className="absolute inset-0 dot-matrix pointer-events-none opacity-30"></div>
        <div className="relative z-10 hidden md:block text-right">
          <Link href="/" className="font-semibold text-xl tracking-tight text-black">
            MS<span className="text-[#FF3000]">KITTY</span>
          </Link>
        </div>
        <div className="relative z-10 my-16 md:my-0 text-left md:text-right">
          <h1 className="text-[12vw] md:text-[6vw] font-black leading-none tracking-tighter uppercase mb-6 text-black">
            TẠO
            <br />
            <span className="text-white drop-shadow-[2px_2px_0px_#000]">TÀI KHOẢN</span>
          </h1>
          <p className="font-bold uppercase tracking-widest text-sm max-w-sm md:ml-auto text-black">
            Tham gia vào hệ thống học tập bài bản.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <SignupContent />
    </Suspense>
  );
}
