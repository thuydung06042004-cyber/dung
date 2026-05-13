"use client";

import { useCart, Product } from '@/context/CartContext';
import { useRouter } from 'next/navigation';

export default function AddToCartButton({ product, className = "" }: { product: Product, className?: string }) {
  const { addToCart } = useCart();
  const router = useRouter();

  const handleAdd = () => {
    addToCart(product);
    router.push('/cart');
  };

  return (
    <button 
      onClick={handleAdd}
      className={`bg-black text-white px-6 py-4 font-bold tracking-widest text-xs uppercase hover:bg-[#FF3000] focus:ring-4 focus:ring-[#FF3000]/50 transition-all w-full flex items-center justify-center gap-2 cursor-pointer z-20 relative ${className}`}
    >
      THÊM VÀO GIỎ <span className="material-symbols-outlined text-sm">shopping_cart</span>
    </button>
  );
}
