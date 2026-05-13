import { createClient } from '@/utils/supabase/server';
import { notFound } from 'next/navigation';
import Navigation from '@/components/Navigation';
import BuyNowButton from '@/components/BuyNowButton';
import ProductTabs from '@/components/ProductTabs';
import { Product } from '@/context/CartContext';

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const supabase = await createClient();
  
  // Try finding by slug first, then fall back to finding by id
  let product = null;
  const { data: bySlug } = await supabase
    .from('products')
    .select('*')
    .eq('slug', resolvedParams.slug)
    .single();
  
  if (bySlug) {
    product = bySlug;
  } else {
    const { data: byId } = await supabase
      .from('products')
      .select('*')
      .eq('id', resolvedParams.slug)
      .single();
    product = byId;
  }

  if (!product) {
    notFound();
  }

  // Cast product to our Context Product type
  const typedProduct: Product = {
    id: product.id,
    name: product.name,
    price: product.price,
    type: product.type,
    slug: product.slug
  };

  return (
    <div className="min-h-screen bg-white text-black flex flex-col">
      <Navigation />
      
      <main className="flex-grow relative border-b border-gray-200 bg-[#FAFAFA]">
        <div className="absolute inset-0 dot-matrix pointer-events-none opacity-30"></div>
        <div className="container mx-auto px-4 md:px-8 py-12 md:py-24 relative z-10 grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* Image Side */}
          <div className="md:col-span-5 sticky top-32 aspect-[3/4] bg-white border-2 border-black flex items-center justify-center p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-2 transition-transform duration-300">
             {product.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
             ) : (
                <div className="text-gray-400 font-bold tracking-widest uppercase text-sm text-center flex flex-col items-center">
                  <span className="material-symbols-outlined text-6xl mb-4 opacity-50">menu_book</span>
                  [CHƯA CÓ ẢNH BÌA]
                </div>
             )}
          </div>
          
          {/* Info Side */}
          <div className="md:col-span-7 flex flex-col relative w-full pt-4 md:pt-0">
            <div className="flex items-center gap-4 mb-6">
              <span className="text-xs font-bold border-2 border-black bg-white px-4 py-2 text-black tracking-widest shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                {product.type}
              </span>
            </div>
            
            <h1 className="text-5xl md:text-6xl lg:text-[5.5rem] font-black uppercase tracking-tighter leading-[0.9] mb-8 text-black drop-shadow-sm break-words">
              {product.name}
            </h1>
            
            <div className="bg-white border-2 border-black p-6 md:p-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mb-12">
              <p className="text-lg md:text-xl text-gray-800 font-medium leading-relaxed">
                {product.description}
              </p>
            </div>
            
            <div className="bg-[var(--color-brand-blue)] border-2 border-black p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex flex-col">
                <span className="text-sm font-black uppercase tracking-widest text-black/60 mb-2">Giá cực sốc</span>
                <span className="text-5xl md:text-6xl font-black text-black">
                  {product.price.toLocaleString('vi-VN')}đ
                </span>
              </div>
              <div className="w-full md:w-auto md:min-w-[300px]">
                <BuyNowButton product={typedProduct} />
              </div>
            </div>
            
            <div className="mt-8 grid grid-cols-2 gap-6 opacity-60 px-2">
               <div>
                  <span className="block text-[10px] font-black tracking-widest uppercase mb-1">Mã tham chiếu</span>
                  <span className="font-bold text-sm tracking-wide">{product.id.split('-')[0].toUpperCase()}</span>
               </div>
               <div>
                  <span className="block text-[10px] font-black tracking-widest uppercase mb-1">Cập nhật lúc</span>
                  <span className="font-bold text-sm tracking-wide">{new Date(product.created_at).toLocaleDateString("vi-VN")}</span>
               </div>
            </div>

            {/* Custom Tabs defined below */}
            <ProductTabs
              slug={product.slug}
              productType={(product as any).product_type || 'core'}
              province={(product as any).province || ''}
            />
            
          </div>
          
        </div>
      </main>
    </div>
  );
}
