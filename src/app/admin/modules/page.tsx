"use client";

import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { uploadFile } from '@/lib/storage';

type Product = { id: string; name: string };
type Module = {
  id: string;
  product_id: string;
  module_type: string;
  module_id: string;
  title: string;
  description: string | null;
  order_index: number;
  content: string | null;
  video_url: string | null;
};

const MODULE_TYPES = [
  { value: 'grammar', label: 'Ngữ Pháp', color: 'bg-blue-100 text-blue-800' },
  { value: 'vocab', label: 'Từ Vựng', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'exam', label: 'Đề Thi', color: 'bg-pink-100 text-pink-800' },
  { value: 'strategy', label: 'Chiến Lược', color: 'bg-green-100 text-green-800' },
  { value: 'skill', label: 'Kỹ Năng', color: 'bg-purple-100 text-purple-800' },
];

const EMPTY_FORM = {
  module_type: 'grammar',
  module_id: '',
  title: '',
  description: '',
  order_index: '',
  content: '',
  video_url: '',
  file_url: '',
};

export default function AdminModulesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const PAGE_SIZE = 20;

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [pdfUploading, setPdfUploading] = useState(false);

  const supabase = createClient();

  const fetchModules = async (productId: string, isLoadMore = false) => {
    if (isLoadMore) setLoadingMore(true);
    else {
      setLoading(true);
      setPage(0);
    }

    const currentPage = isLoadMore ? page + 1 : 0;
    const from = currentPage * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    const { data } = await supabase
      .from('product_modules')
      .select('id, product_id, module_type, module_id, title, description, order_index, video_url, file_url, content_preview:content') // content_preview is just used to check existence
      .eq('product_id', productId)
      .order('order_index', { ascending: true })
      .range(from, to);

    if (data) {
      const processed = data.map((m: any) => ({
        ...m,
        content: m.content_preview ? '(has content)' : null // Placeholder to indicate content exists
      })) as unknown as Module[];

      if (isLoadMore) {
        setModules(prev => [...prev, ...processed]);
      } else {
        setModules(processed);
      }
      setHasMore(data.length === PAGE_SIZE);
      if (isLoadMore) setPage(currentPage);
    }
    
    setLoading(false);
    setLoadingMore(false);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase.from('products').select('id, name').order('created_at', { ascending: false });
      if (data && data.length > 0) {
        setProducts(data);
        setSelectedProductId(data[0].id);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    if (!selectedProductId) return;
    fetchModules(selectedProductId);
  }, [selectedProductId]);

  const handleEdit = async (m: Module) => {
    setLoadingDetail(m.id);
    const { data, error } = await supabase
      .from('product_modules')
      .select('content')
      .eq('id', m.id)
      .single();

    if (error || !data) {
      alert('Không thể tải chi tiết bài học: ' + (error?.message || 'Không tìm thấy dữ liệu'));
      setLoadingDetail(null);
      return;
    }

    setFormData({
      module_type: m.module_type,
      module_id: m.module_id,
      title: m.title,
      description: m.description || '',
      order_index: m.order_index.toString(),
      content: data.content || '',
      video_url: m.video_url || '',
      file_url: (m as any).file_url || '',
    });
    setEditingId(m.id);
    setActiveTab('edit');
    setShowForm(true);
    setLoadingDetail(null);
    setTimeout(() => document.getElementById('form-top')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handlePdfUpload = async (file: File) => {
    setPdfUploading(true);
    try {
      // Sử dụng hàm uploadFile mới (bucket: 'exam_papers')
      const publicUrl = await uploadFile(file, 'exam_papers');
      
      setFormData(prev => ({ ...prev, file_url: publicUrl }));
      alert('Upload tài liệu thành công!');
    } catch (error: any) {
      alert('Lỗi upload tài liệu: ' + error.message);
    } finally {
      setPdfUploading(false);
    }
  };

  const handleAddNew = () => {
    const nextOrder = modules.length > 0 ? Math.max(...modules.map(m => m.order_index)) + 1 : 1;
    setFormData({ ...EMPTY_FORM, order_index: nextOrder.toString() });
    setEditingId(null);
    setActiveTab('edit');
    setShowForm(true);
    setTimeout(() => document.getElementById('form-top')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      product_id: selectedProductId,
      module_type: formData.module_type,
      module_id: formData.module_id,
      title: formData.title,
      description: formData.description,
      order_index: Number(formData.order_index),
      content: formData.content || null,
      video_url: formData.video_url || null,
      file_url: (formData as any).file_url || null,
    };

    let error;
    if (editingId) {
      ({ error } = await supabase.from('product_modules').update(payload).eq('id', editingId));
    } else {
      ({ error } = await supabase.from('product_modules').insert([payload]));
    }

    if (error) {
      alert('Lỗi: ' + error.message);
    } else {
      setShowForm(false);
      setEditingId(null);
      await fetchModules(selectedProductId);
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa bài học này?')) return;
    const { error } = await supabase.from('product_modules').delete().eq('id', id);
    if (error) alert(error.message);
    else setModules(prev => prev.filter(m => m.id !== id));
  };

  const getTypeInfo = (val: string) => MODULE_TYPES.find(t => t.value === val) || MODULE_TYPES[0];

  const getEmbedUrl = (url: string) => {
    const match = url.match(/(?:youtu\.be\/|v\/|watch\?v=|&v=)([^#&?]{11})/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : url;
  };

  return (
    <div>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8" id="form-top">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight">Quản Lý Bài Học</h1>
          <p className="text-sm text-gray-500 mt-1">{modules.length} bài học trong khóa học này</p>
        </div>
        {selectedProductId && (
          <button
            onClick={handleAddNew}
            className="bg-black text-white border-2 border-black px-5 py-2.5 font-black text-sm uppercase tracking-widest hover:bg-[#FF3000] hover:border-[#FF3000] transition-colors flex items-center gap-2 shadow-[3px_3px_0_0_#555]"
          >
            <span className="material-symbols-outlined text-base">add</span> Thêm Bài Mới
          </button>
        )}
      </div>

      {/* Product Filter */}
      <div className="mb-6 p-5 bg-white border-2 border-black shadow-[4px_4px_0_0_#000]">
        <label className="block text-[10px] font-black uppercase tracking-widest mb-2 text-gray-500">
          <span className="material-symbols-outlined text-sm align-middle mr-1">filter_list</span>
          LỌC THEO KHÓA HỌC
        </label>
        <select
          value={selectedProductId}
          onChange={e => setSelectedProductId(e.target.value)}
          className="w-full border-2 border-black p-3 font-bold text-base bg-white focus:outline-none focus:border-[#FF3000]"
        >
          {products.map(p => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {/* Form Add/Edit */}
      {showForm && (
        <div className="bg-white border-2 border-black shadow-[6px_6px_0_0_#000] mb-8 overflow-hidden">
          {/* Form Header */}
          <div className={`px-6 py-4 flex items-center justify-between border-b-2 border-black ${editingId ? 'bg-[var(--color-brand-gold)]' : 'bg-[var(--color-brand-blue)]'}`}>
            <h2 className="font-black uppercase tracking-tight flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">{editingId ? 'edit' : 'add_circle'}</span>
              {editingId ? 'Chỉnh Sửa Bài Học' : 'Thêm Bài Học Mới'}
            </h2>
            <button onClick={() => setShowForm(false)} className="hover:opacity-60 transition-opacity">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Row 1: Type, Module ID, Order */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-gray-500">Loại Bài Học *</label>
                <select
                  value={formData.module_type}
                  onChange={e => setFormData({ ...formData, module_type: e.target.value })}
                  className="w-full border-2 border-black p-2.5 font-bold focus:outline-none focus:border-[#FF3000]"
                >
                  {MODULE_TYPES.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-gray-500">Mã Bài (Module ID) *</label>
                <input
                  required
                  type="text"
                  placeholder="vd: grammar_phrasal_1"
                  value={formData.module_id}
                  onChange={e => setFormData({ ...formData, module_id: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                  className="w-full border-2 border-black p-2.5 font-mono text-sm focus:outline-none focus:border-[#FF3000]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-gray-500">Thứ Tự Hiển Thị *</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={formData.order_index}
                  onChange={e => setFormData({ ...formData, order_index: e.target.value })}
                  className="w-full border-2 border-black p-2.5 font-bold focus:outline-none focus:border-[#FF3000]"
                />
              </div>
            </div>

            {/* Row 2: Title */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-gray-500">Tên Bài Học (Tiêu Đề) *</label>
              <input
                required
                type="text"
                placeholder="vd: 100 Phrasal Verbs IELTS - Comic Mastery"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full border-2 border-black p-2.5 font-bold text-lg focus:outline-none focus:border-[#FF3000]"
              />
            </div>

            {/* Row 3: Description */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-gray-500">Mô Tả Ngắn Gọn</label>
              <textarea
                rows={2}
                placeholder="Mô tả ngắn về nội dung bài học này..."
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full border-2 border-black p-2.5 focus:outline-none focus:border-[#FF3000] resize-none"
              />
            </div>

            {/* Row 4: Video URL */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-gray-500">
                <span className="material-symbols-outlined text-sm align-middle mr-1 text-red-500">play_circle</span>
                Link Video YouTube (Tùy Chọn)
              </label>
              <input
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={formData.video_url}
                onChange={e => setFormData({ ...formData, video_url: e.target.value })}
                className="w-full border-2 border-black p-2.5 font-mono text-sm focus:outline-none focus:border-[#FF3000]"
              />
            </div>

            {/* Row 4b: File Upload */}
            <div className="border-2 border-black p-4 bg-gray-50">
              <label className="block text-[10px] font-black uppercase tracking-widest mb-3 text-gray-500">
                <span className="material-symbols-outlined text-sm align-middle mr-1 text-red-600">description</span>
                Upload Tài Liệu (PDF, Word)
              </label>
              <div className="flex items-center gap-3 flex-wrap">
                <label className={`flex items-center gap-2 px-5 py-2.5 font-black text-xs uppercase tracking-widest border-2 border-black cursor-pointer transition-colors ${pdfUploading ? 'bg-gray-200 opacity-60' : 'bg-[var(--color-brand-gold)] hover:bg-yellow-300'}`}>
                  {pdfUploading ? (
                    <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                  ) : (
                    <span className="material-symbols-outlined text-sm">upload</span>
                  )}
                  {pdfUploading ? 'Đang upload...' : 'Chọn File (PDF, Word)'}
                  <input type="file" accept=".pdf,.doc,.docx" className="hidden" disabled={pdfUploading}
                    onChange={e => { const f = e.target.files?.[0]; if (f) handlePdfUpload(f); e.target.value = ''; }} />
                </label>
                {(formData as any).file_url && (
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-green-600 text-sm">check_circle</span>
                    <a href={(formData as any).file_url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-blue-600 underline truncate max-w-xs">
                      File tài liệu đã upload ✓
                    </a>
                    <button type="button" onClick={() => setFormData(f => ({ ...f, file_url: '' }))} className="text-red-400 hover:text-red-600">
                      <span className="material-symbols-outlined text-sm">close</span>
                    </button>
                  </div>
                )}
              </div>
              <p className="text-[10px] text-gray-400 font-bold mt-2">File tài liệu sẽ được lưu vào bucket <code>exam_papers</code> trên Supabase Storage (Private).</p>
            </div>

            {/* Row 5: Content + Preview Tabs */}
            <div className="border-2 border-black">
              {/* Tab Bar */}
              <div className="flex border-b-2 border-black flex-wrap">
                <button
                  type="button"
                  onClick={() => setActiveTab('edit')}
                  className={`flex items-center gap-2 px-5 py-3 font-black text-xs uppercase tracking-widest border-r-2 border-black transition-colors ${activeTab === 'edit' ? 'bg-black text-white' : 'bg-white hover:bg-gray-50'}`}
                >
                  <span className="material-symbols-outlined text-sm">code</span>
                  Soạn Nội Dung HTML
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`flex items-center gap-2 px-5 py-3 font-black text-xs uppercase tracking-widest border-r-2 border-black transition-colors ${activeTab === 'preview' ? 'bg-black text-white' : 'bg-white hover:bg-gray-50'}`}
                >
                  <span className="material-symbols-outlined text-sm">visibility</span>
                  Xem Trước
                </button>
                {/* File Upload Button */}
                <label className="flex items-center gap-2 px-5 py-3 font-black text-xs uppercase tracking-widest bg-[var(--color-brand-blue)] hover:bg-yellow-300 cursor-pointer transition-colors ml-auto border-l-2 border-black">
                  <span className="material-symbols-outlined text-sm">upload_file</span>
                  Tải File HTML Lên
                  <input
                    type="file"
                    accept=".html,.htm"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        const content = ev.target?.result as string;
                        setFormData(prev => ({ ...prev, content }));
                        setActiveTab('preview');
                      };
                      reader.readAsText(file, 'UTF-8');
                      e.target.value = ''; // Reset để có thể chọn lại cùng file
                    }}
                  />
                </label>
              </div>

              {/* Edit Tab */}
              {activeTab === 'edit' && (
                <div>
                  <textarea
                    rows={16}
                    placeholder={'<h1>Tiêu đề bài học</h1>\n<p>Nội dung của bạn tại đây...</p>\n\nBạn có thể dán toàn bộ mã HTML từ file .html của mình vào đây.'}
                    value={formData.content}
                    onChange={e => setFormData({ ...formData, content: e.target.value })}
                    className="w-full p-4 font-mono text-sm resize-y focus:outline-none bg-gray-50 min-h-[300px]"
                    spellCheck={false}
                  />
                  <div className="flex items-center justify-between px-4 py-2 bg-gray-100 border-t border-gray-200">
                    <span className="text-xs text-gray-500 font-mono">{formData.content.length.toLocaleString()} ký tự</span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Hỗ trợ HTML đầy đủ</span>
                  </div>
                </div>
              )}

              {/* Preview Tab */}
              {activeTab === 'preview' && (
                <div className="bg-white">
                  {formData.video_url && (
                    <div className="border-b-2 border-gray-200">
                      <div className="aspect-video">
                        <iframe
                          src={getEmbedUrl(formData.video_url)}
                          className="w-full h-full"
                          allowFullScreen
                        />
                      </div>
                    </div>
                  )}
                  {formData.content ? (
                    <iframe
                      key={formData.content.slice(0, 50)}
                      srcDoc={formData.content}
                      className="w-full min-h-[500px] border-0"
                      sandbox="allow-scripts allow-same-origin"
                      title="Xem trước nội dung bài học"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center min-h-[300px] text-gray-300">
                      <span className="material-symbols-outlined text-6xl mb-3">article</span>
                      <p className="font-bold uppercase tracking-widest text-sm">Chưa có nội dung để xem trước</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-5 py-2.5 border-2 border-black font-bold uppercase text-sm hover:bg-gray-100 transition-colors"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-black text-white border-2 border-black font-black uppercase text-sm hover:bg-[#FF3000] hover:border-[#FF3000] transition-colors flex items-center gap-2 shadow-[3px_3px_0_0_#555] disabled:opacity-60"
              >
                {saving ? (
                  <span className="material-symbols-outlined text-base animate-spin">progress_activity</span>
                ) : (
                  <span className="material-symbols-outlined text-base">save</span>
                )}
                {saving ? 'Đang lưu...' : 'Lưu Bài Học'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Module List */}
      {selectedProductId && (
        loading ? (
          <div className="flex items-center gap-3 py-12 justify-center text-gray-400">
            <span className="material-symbols-outlined animate-spin">progress_activity</span>
            <span className="font-bold uppercase tracking-widest text-sm">Đang tải dữ liệu...</span>
          </div>
        ) : modules.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-gray-300 bg-white">
            <span className="material-symbols-outlined text-6xl text-gray-200 mb-4">auto_stories</span>
            <p className="font-black uppercase tracking-widest text-gray-400 text-sm">Khóa học này chưa có bài học nào</p>
            <button onClick={handleAddNew} className="mt-4 text-sm font-bold text-[#FF3000] underline">+ Thêm bài học đầu tiên</button>
          </div>
        ) : (
          <div className="bg-white border-2 border-black shadow-[4px_4px_0_0_#000] divide-y-2 divide-gray-100">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-2">Loại</div>
              <div className="col-span-5">Tên Bài Học</div>
              <div className="col-span-2 text-center">Nội dung</div>
              <div className="col-span-2 text-right">Thao Tác</div>
            </div>

            {modules.map((m) => {
              const typeInfo = getTypeInfo(m.module_type);
              const isFetchingDetail = loadingDetail === m.id;
              return (
                <div key={m.id} className="grid grid-cols-12 gap-2 items-center px-4 py-3.5 hover:bg-gray-50 transition-colors">
                  <div className="col-span-1 text-center">
                    <span className="font-black text-gray-300 text-base">{m.order_index}</span>
                  </div>
                  <div className="col-span-2">
                    <span className={`text-[10px] font-black tracking-widest px-2 py-1 uppercase rounded-sm ${typeInfo.color}`}>
                      {typeInfo.label}
                    </span>
                  </div>
                  <div className="col-span-5 min-w-0">
                    <h4 className="font-bold text-sm text-black truncate">{m.title}</h4>
                    <p className="text-[10px] text-gray-400 font-mono truncate mt-0.5">{m.module_id}</p>
                  </div>
                  <div className="col-span-2 flex items-center justify-center gap-1.5">
                    {m.video_url && (
                      <span className="material-symbols-outlined text-red-400 text-base" title="Có Video">play_circle</span>
                    )}
                    {m.content && (
                      <span className="material-symbols-outlined text-blue-400 text-base" title="Có Nội Dung HTML">article</span>
                    )}
                    {!m.video_url && !m.content && (
                      <span className="text-[10px] text-gray-300 font-bold uppercase">Trống</span>
                    )}
                  </div>
                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleEdit(m)}
                      disabled={isFetchingDetail}
                      className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 border border-blue-200 hover:border-blue-400 px-2 py-1 rounded-sm transition-colors disabled:opacity-50"
                    >
                      {isFetchingDetail ? (
                        <span className="material-symbols-outlined text-xs animate-spin">progress_activity</span>
                      ) : (
                        <span className="material-symbols-outlined text-xs">edit</span>
                      )}
                      {isFetchingDetail ? '...' : 'Sửa'}
                    </button>
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 px-2 py-1 rounded-sm transition-colors"
                    >
                      <span className="material-symbols-outlined text-xs">delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {hasMore && selectedProductId && !loading && modules.length > 0 && (
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => fetchModules(selectedProductId, true)}
            disabled={loadingMore}
            className="px-8 py-3 bg-white border-2 border-black font-black uppercase tracking-widest text-xs hover:bg-black hover:text-white transition-all shadow-[4px_4px_0_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50"
          >
            {loadingMore ? 'Đang tải...' : 'Tải thêm bài học'}
          </button>
        </div>
      )}
    </div>
  );
}
