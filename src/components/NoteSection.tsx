"use client";

import { useState, useEffect } from 'react';

type NoteSectionProps = {
  productId: string;
  moduleId: string;
  initialContent: string;
  isDrawer?: boolean;
};

export default function NoteSection({ productId, moduleId, initialContent, isDrawer = false }: NoteSectionProps) {
  const [note, setNote] = useState(initialContent);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Auto-save logic
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (note === initialContent && !lastSaved) return;
      
      setSaving(true);
      try {
        await fetch('/api/notes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product_id: productId, module_id: moduleId, content: note }),
        });
        setLastSaved(new Date());
      } catch (error) {
        console.error('Lỗi lưu ghi chú:', error);
      } finally {
        setSaving(false);
      }
    }, 2000); // Lưu sau 2 giây ngừng gõ

    return () => clearTimeout(delayDebounceFn);
  }, [note]);

  return (
    <div className={`${isDrawer ? '' : 'bg-white border-4 border-black p-6 shadow-[8px_8px_0_0_#000] sticky top-8'}`}>
      <div className="flex justify-between items-center mb-4">
        {!isDrawer && (
          <h3 className="font-black uppercase tracking-widest text-sm flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">edit_note</span>
            SỔ TAY KITTY
          </h3>
        )}
        {saving ? (
          <span className="text-[10px] font-black text-[#FF3000] animate-pulse">ĐANG LƯU...</span>
        ) : lastSaved && (
          <span className="text-[10px] font-black text-gray-400">ĐÃ LƯU {lastSaved.toLocaleTimeString('vi-VN')}</span>
        )}
      </div>
      
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Ghi lại kiến thức quan trọng vào đây nhé..."
        className={`w-full p-4 border-2 border-black focus:outline-none focus:ring-0 text-sm font-medium resize-none bg-[#F9F6ED] placeholder:text-gray-300 ${
          isDrawer ? 'h-[400px]' : 'h-64'
        }`}
      />
      
      <div className="mt-4 p-3 bg-yellow-50 border-2 border-black border-dashed">
        <p className="text-[10px] font-bold text-gray-500 uppercase leading-tight">
          💡 Mẹo: Ghi chú của bạn sẽ được tự động lưu lại. Bạn có thể xem lại ở Dashboard sau này.
        </p>
      </div>
    </div>
  );
}
