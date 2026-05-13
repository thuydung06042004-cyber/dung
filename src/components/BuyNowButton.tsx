"use client";

import { useCart, Product } from '@/context/CartContext';
import { useRouter } from 'next/navigation';

export default function BuyNowButton({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const router = useRouter();

  const handleBuyNow = () => {
    addToCart(product);
    router.push('/checkout');
  };

  return (
    <button 
      onClick={handleBuyNow}
      className="bg-[#FF3000] text-white px-8 py-5 md:py-6 font-black tracking-widest text-sm md:text-base uppercase hover:bg-black transition-all w-full flex items-center justify-center gap-3 shadow-[4px_4px_0_0_#000] hover:translate-y-1 hover:shadow-none"
    >
      MUA NGAY <span className="material-symbols-outlined font-black">shopping_bag</span>
    </button>
  );
}
