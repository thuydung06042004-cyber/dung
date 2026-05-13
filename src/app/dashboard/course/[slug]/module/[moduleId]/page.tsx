import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import Navigation from '@/components/Navigation';
import Link from 'next/link';
import MarkCompleteButton from './MarkCompleteButton';
import FocusModeWrapper from '@/components/FocusModeWrapper';
import InteractiveLessonRenderer from '@/components/InteractiveLessonRenderer';
import KittySidebar from '@/components/KittySidebar';
import AIFlashcardGame from '@/components/AIFlashcardGame';

export default async function ModuleStudyPage({ params }: { params: Promise<{ slug: string; moduleId: string }> }) {
  const resolvedParams = await params;
  const { slug, moduleId } = resolvedParams;
  console.log('DEBUG: ModuleStudyPage hit:', { slug, moduleId });
  
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // 1. Lấy thông tin khóa học theo slug HOẶC ID (để lấy productId thật)
  const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
  
  const { data: product } = await supabase
    .from('products')
    .select('id, slug, name')
    .or(isUUID ? `id.eq.${slug},slug.eq.${slug}` : `slug.eq.${slug}`)
    .maybeSingle();

  if (!product) {
    return redirect('/dashboard');
  }
  
  const actualProductId = product.id;
  const courseSlug = product.slug || slug;

  // 2. Lấy thông tin bài học hiện tại
  const { data: currentModule } = await supabase
    .from('product_modules')
    .select('*')
    .eq('product_id', actualProductId)
    .eq('module_id', moduleId)
    .maybeSingle();

  if (!currentModule) {
    return redirect(`/dashboard/course/${courseSlug}`);
  }

  // 3. Lấy toàn bộ module để tìm Prev/Next
  const { data: allModules } = await supabase
    .from('product_modules')
    .select('module_id, order_index')
    .eq('product_id', actualProductId)
    .order('order_index', { ascending: true });

  const currentIndex = allModules?.findIndex(m => m.module_id === moduleId) ?? -1;
  const prevModuleId = currentIndex > 0 ? allModules![currentIndex - 1].module_id : null;
  const nextModuleId = currentIndex !== -1 && currentIndex < (allModules?.length ?? 0) - 1 ? allModules![currentIndex + 1].module_id : null;

  // 4. Kiểm tra tiến độ
  const { data: progress } = await supabase
    .from('user_progress')
    .select('is_completed')
    .eq('user_id', user.id)
    .eq('product_id', actualProductId)
    .eq('module_id', moduleId)
    .maybeSingle();

  const isCompleted = progress?.is_completed || false;

  // 5. Lấy ghi chú cá nhân
  const { data: noteRecord } = await supabase
    .from('user_notes')
    .select('content')
    .eq('user_id', user.id)
    .eq('module_id', moduleId)
    .maybeSingle();

  const initialNote = noteRecord?.content || '';

  // Hàm hỗ trợ nhúng video Youtube
  const getEmbedUrl = (url: string | null) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}`;
    }
    return url; // Trả về nguyên gốc nếu không phải dạng chuẩn (có thể là vimeo/iframe)
  };

  const embedUrl = getEmbedUrl(currentModule.video_url);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-black flex flex-col">
      <Navigation />
      
      {/* Top Header / Breadcrumbs */}
      <div className="bg-white border-b-2 border-black sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href={`/dashboard/course/${courseSlug}`} className="flex items-center gap-2 text-xs font-black uppercase tracking-widest hover:text-[#FF3000] transition-colors">
            <span className="material-symbols-outlined text-base">arrow_back</span>
            QUAY LẠI LỘ TRÌNH
          </Link>
          <div className="text-xs font-bold text-gray-500 uppercase tracking-widest hidden md:block">
            {product?.name || 'Khóa học'}
          </div>
        </div>
      </div>

      <main className="flex-grow container mx-auto px-4 md:px-8 py-8 max-w-5xl">
        
        {/* Tiêu đề bài học */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className={`text-[10px] font-black tracking-widest px-3 py-1 uppercase text-white ${
              (currentModule.module_type === 'grammar' || currentModule.module_type === 'theory') ? 'bg-[var(--color-brand-blue)]' : 
              (currentModule.module_type === 'vocab' || currentModule.module_type === 'vocabulary') ? 'bg-[var(--color-brand-gold)]' : 
              'bg-[var(--color-brand-pink)]'
            }`}>
              {(currentModule.module_type === 'grammar' || currentModule.module_type === 'theory') ? 'LÝ THUYẾT' : (currentModule.module_type === 'vocab' || currentModule.module_type === 'vocabulary') ? 'TỪ VỰNG' : 'ĐỀ THI'}
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest border border-gray-300 px-3 py-1 text-gray-500">
              BÀI {currentModule.order_index}
            </span>
          </div>
          
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-4">
            {currentModule.title}
          </h1>
          {currentModule.description && (
            <p className="text-gray-600 font-medium text-lg border-l-4 border-black pl-4 mb-8">
              {currentModule.description}
            </p>
          )}
        </div>

        {/* Content Area */}
        <div className="space-y-12">
            {/* File Viewer (If any) */}
            {currentModule.file_url && (
              <div className="bg-white border-4 border-black p-6 shadow-[8px_8px_0_0_#000]">
                <div className="flex items-center gap-4 mb-6">
                  <span className="material-symbols-outlined text-4xl text-[#FF3000]">
                    {currentModule.file_url.includes('.pdf') ? 'picture_as_pdf' : 'description'}
                  </span>
                  <div>
                    <h3 className="font-black uppercase tracking-tight text-lg">Tài liệu học tập</h3>
                    <p className="text-gray-500 text-sm font-medium">Tài liệu chỉ được xem trực tiếp để bảo vệ bản quyền.</p>
                  </div>
                </div>
                
                <div className="w-full h-[600px] border-2 border-gray-300 relative bg-gray-100 flex items-center justify-center">
                  {/* Overlay to prevent right click / easy inspection */}
                  <div className="absolute inset-0 z-10" onContextMenu={(e) => e.preventDefault()} style={{ pointerEvents: 'none' }}></div>
                  
                  {currentModule.file_url.includes('.pdf') ? (
                    <iframe 
                      src={`${currentModule.file_url}#toolbar=0&navpanes=0&scrollbar=0`} 
                      className="w-full h-full border-0"
                      style={{ pointerEvents: 'auto' }}
                      title="PDF Viewer"
                    />
                  ) : (
                    <iframe 
                      src={`https://docs.google.com/gview?url=${encodeURIComponent(currentModule.file_url)}&embedded=true`} 
                      className="w-full h-full border-0"
                      style={{ pointerEvents: 'auto' }}
                      title="Word Viewer"
                    />
                  )}
                </div>
              </div>
            )}

            {/* Video Player (If any) */}
            {currentModule.video_url && (
              <div className="aspect-video bg-black border-4 border-black shadow-[12px_12px_0_0_#000] relative group">
                {getEmbedUrl(currentModule.video_url) ? (
                  <iframe 
                    src={getEmbedUrl(currentModule.video_url)!}
                    className="w-full h-full"
                    allowFullScreen
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white">
                    <p className="font-black uppercase tracking-widest">Video bài giảng đang được tải...</p>
                  </div>
                )}
              </div>
            )}

            {/* Lesson Body */}
            <div className="bg-white border-4 border-black p-8 md:p-12 shadow-[12px_12px_0_0_#000] prose prose-lg max-w-none prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tighter prose-p:font-medium prose-strong:font-black">
               <InteractiveLessonRenderer html={currentModule.content || ''} />
            </div>

            {/* AI Flashcard Game for Vocab Modules */}
            {(currentModule.module_type === 'vocab' || currentModule.module_type === 'vocabulary') && currentModule.content && (
              <AIFlashcardGame moduleId={currentModule.id} contentHtml={currentModule.content} />
            )}

            {/* Complete Button */}
            <div className="flex justify-center py-8">
               <MarkCompleteButton 
                  productId={actualProductId}
                  slug={courseSlug}
                  moduleType={currentModule.module_type}
                  moduleId={moduleId}
                  isCompleted={isCompleted}
                  nextModuleId={nextModuleId}
               />
            </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-8 border-t-2 border-gray-200">
          
          <div className="w-full md:w-auto">
            {prevModuleId ? (
              <Link 
                href={`/dashboard/course/${courseSlug}/module/${prevModuleId}`}
                className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-500 hover:text-black transition-colors"
              >
                <span className="material-symbols-outlined text-sm">arrow_back</span> BÀI TRƯỚC
              </Link>
            ) : (
              <span className="text-xs font-black uppercase tracking-widest text-gray-300">BÀI ĐẦU TIÊN</span>
            )}
          </div>

          <div className="w-full md:w-auto flex justify-center">
            <MarkCompleteButton 
              productId={actualProductId}
              slug={courseSlug}
              moduleType={currentModule.module_type}
              moduleId={moduleId}
              isCompleted={isCompleted}
              nextModuleId={nextModuleId}
            />
          </div>

          <div className="w-full md:w-auto text-right">
            {nextModuleId ? (
              <Link 
                href={`/dashboard/course/${courseSlug}/module/${nextModuleId}`}
                className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-500 hover:text-black transition-colors"
              >
                BÀI TIẾP THEO <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            ) : (
              <span className="text-xs font-black uppercase tracking-widest text-gray-300">BÀI CUỐI CÙNG</span>
            )}
          </div>

        </div>
        
      </main>

      {/* Kitty Tool Sidebar (Hợp nhất AI, Note, Feedback, Focus) */}
      <KittySidebar 
        productId={actualProductId} 
        moduleId={moduleId} 
        initialNote={initialNote} 
        slug={courseSlug}
        moduleType={currentModule.module_type}
        isCompleted={isCompleted}
        nextModuleId={nextModuleId}
      />
    </div>
  );
}
