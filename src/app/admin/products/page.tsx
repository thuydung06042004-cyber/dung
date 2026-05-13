"use client";

import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { uploadFile } from '@/lib/storage';

type Product = {
  id: string;
  name: string;
  slug: string;
  price: number;
  description: string | null;
  image_url: string | null;
  product_type: 'core' | 'exam_set' | 'combo';
  province: string | null;
};

const PROVINCES = ['TP.HCM', 'Hà Nội', 'Đà Nẵng', 'Bình Dương', 'Đồng Nai', 'Cần Thơ', 'Hải Phòng'];

const PRODUCT_TYPE_INFO: Record<string, { label: string; color: string }> = {
  core:     { label: 'Khóa Học Cốt Lõi', color: 'bg-blue-100 text-blue-800' },
  exam_set: { label: 'Bộ Đề Thi Thử',    color: 'bg-yellow-100 text-yellow-800' },
  combo:    { label: 'Combo Trọn Gói',    color: 'bg-pink-100 text-pink-800' },
};

const EMPTY_FORM = {
  name: '',
  slug: '',
  price: '',
  description: '',
  image_url: '',
  product_type: 'core' as 'core' | 'exam_set' | 'combo',
  province: '',
  selectedChildren: [] as string[],
};

const generateSlug = (name: string) =>
  name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const PAGE_SIZE = 20;

  const supabase = createClient();

  const fetchProducts = async (isLoadMore = false) => {
    if (isLoadMore) setLoadingMore(true);
    else {
      setLoading(true);
      setPage(0);
    }

    const currentPage = isLoadMore ? page + 1 : 0;
    const from = currentPage * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    const { data } = await supabase
      .from('products')
      .select('id, name, slug, price, description, image_url, product_type, province, created_at')
      .order('product_type')
      .order('created_at', { ascending: false })
      .range(from, to);

    if (data) {
      if (isLoadMore) {
        setProducts(prev => [...prev, ...data]);
      } else {
        setProducts(data);
      }
      setHasMore(data.length === PAGE_SIZE);
      if (isLoadMore) setPage(currentPage);
    }
    
    setLoading(false);
    setLoadingMore(false);
  };

  useEffect(() => { fetchProducts(); }, []);

  const coreAndExamProducts = products.filter(p => p.product_type !== 'combo');

  const handleEdit = async (p: Product) => {
    let selectedChildren: string[] = [];
    if (p.product_type === 'combo') {
      const { data } = await supabase.from('combo_products').select('child_id').eq('combo_id', p.id);
      selectedChildren = data?.map((r: any) => r.child_id) || [];
    }
    setFormData({
      name: p.name, slug: p.slug, price: p.price.toString(),
      description: p.description || '', image_url: p.image_url || '',
      product_type: p.product_type, province: p.province || '',
      selectedChildren,
    });
    setEditingId(p.id);
    setShowForm(true);
  };

  const handleAddNew = () => {
    setFormData({ ...EMPTY_FORM });
    setEditingId(null);
    setShowForm(true);
  };

  const handleImageUpload = async (file: File) => {
    setImageUploading(true);
    try {
      const publicUrl = await uploadFile(file, 'products');
      setFormData(prev => ({ ...prev, image_url: publicUrl }));
      alert('Upload ảnh bìa thành công!');
    } catch (error: any) {
      alert('Lỗi upload ảnh: ' + error.message);
    } finally {
      setImageUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const slug = formData.slug || generateSlug(formData.name);
    const payload = {
      name: formData.name, slug,
      price: Number(formData.price),
      description: formData.description,
      image_url: formData.image_url || null,
      product_type: formData.product_type,
      province: formData.province || null,
    };

    let productId = editingId;
    if (editingId) {
      const { error } = await supabase.from('products').update(payload).eq('id', editingId);
      if (error) { alert(error.message); setSaving(false); return; }
    } else {
      const { data, error } = await supabase.from('products').insert([payload]).select().single();
      if (error || !data) { alert(error?.message || 'Lỗi tạo sản phẩm'); setSaving(false); return; }
      productId = data.id;
    }

    // Cập nhật combo_products nếu là Combo
    if (formData.product_type === 'combo' && productId) {
      await supabase.from('combo_products').delete().eq('combo_id', productId);
      if (formData.selectedChildren.length > 0) {
        const rows = formData.selectedChildren.map(child_id => ({ combo_id: productId!, child_id }));
        const { error } = await supabase.from('combo_products').insert(rows);
        if (error) alert('Lỗi liên kết combo: ' + error.message);
      }
    }

    setShowForm(false);
    setEditingId(null);
    await fetchProducts();
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Xóa sản phẩm này? Mọi bài học liên quan cũng sẽ bị xóa!')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) alert(error.message);
    else fetchProducts();
  };

  const toggleChild = (id: string) => {
    setFormData(prev => ({
      ...prev,
      selectedChildren: prev.selectedChildren.includes(id)
        ? prev.selectedChildren.filter(c => c !== id)
        : [...prev.selectedChildren, id],
    }));
  };

  const grouped = {
    core:     products.filter(p => p.product_type === 'core'),
    exam_set: products.filter(p => p.product_type === 'exam_set'),
    combo:    products.filter(p => p.product_type === 'combo'),
  };

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight">Quản Lý Sản Phẩm</h1>
          <p className="text-sm text-gray-500 mt-1">{products.length} sản phẩm · {grouped.core.length} cốt lõi · {grouped.exam_set.length} bộ đề · {grouped.combo.length} combo</p>
        </div>
        <button onClick={handleAddNew} className="bg-black text-white border-2 border-black px-5 py-2.5 font-black text-sm uppercase tracking-widest hover:bg-[#FF3000] hover:border-[#FF3000] transition-colors flex items-center gap-2 shadow-[3px_3px_0_0_#555]">
          <span className="material-symbols-outlined text-base">add</span> Thêm Sản Phẩm
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white border-2 border-black shadow-[6px_6px_0_0_#000] mb-8 overflow-hidden">
          <div className={`px-6 py-4 border-b-2 border-black flex justify-between items-center ${editingId ? 'bg-[var(--color-brand-gold)]' : 'bg-[var(--color-brand-blue)]'}`}>
            <h2 className="font-black uppercase tracking-tight">{editingId ? '✏️ Sửa Sản Phẩm' : '➕ Thêm Sản Phẩm Mới'}</h2>
            <button type="button" onClick={() => setShowForm(false)}><span className="material-symbols-outlined">close</span></button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Loại sản phẩm */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest mb-2 text-gray-500">Loại Sản Phẩm *</label>
              <div className="flex flex-wrap gap-3">
                {(['core', 'exam_set', 'combo'] as const).map(type => (
                  <button key={type} type="button"
                    onClick={() => setFormData(f => ({ ...f, product_type: type, selectedChildren: [] }))}
                    className={`px-4 py-2 border-2 border-black font-black text-xs uppercase tracking-widest transition-colors ${formData.product_type === type ? 'bg-black text-white' : 'bg-white hover:bg-gray-100'}`}
                  >
                    {PRODUCT_TYPE_INFO[type].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tên + Slug */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-gray-500">Tên Sản Phẩm *</label>
                <input required type="text" value={formData.name}
                  onChange={e => setFormData(f => ({ ...f, name: e.target.value, slug: generateSlug(e.target.value) }))}
                  className="w-full border-2 border-black p-2.5 font-bold focus:outline-none focus:border-[#FF3000]" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-gray-500">Slug (Đường dẫn)</label>
                <input type="text" value={formData.slug}
                  onChange={e => setFormData(f => ({ ...f, slug: e.target.value }))}
                  className="w-full border-2 border-black p-2.5 font-mono text-sm bg-gray-50 focus:outline-none" />
              </div>
            </div>

            {/* Giá + Tỉnh */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-gray-500">Giá (VNĐ) *</label>
                <input required type="number" min="0" value={formData.price}
                  onChange={e => setFormData(f => ({ ...f, price: e.target.value }))}
                  placeholder="199000"
                  className="w-full border-2 border-black p-2.5 font-bold focus:outline-none focus:border-[#FF3000]" />
              </div>
              {(formData.product_type === 'exam_set' || formData.product_type === 'combo') && (
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-gray-500">Tỉnh / Thành Phố</label>
                  <select value={formData.province} onChange={e => setFormData(f => ({ ...f, province: e.target.value }))}
                    className="w-full border-2 border-black p-2.5 font-bold focus:outline-none">
                    <option value="">-- Chọn tỉnh --</option>
                    {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              )}
            </div>

            {/* Image URL + Upload */}
            <div className="border-2 border-black p-4 bg-gray-50">
              <label className="block text-[10px] font-black uppercase tracking-widest mb-3 text-gray-500">
                Ảnh Bìa Sản Phẩm (Upload lên Storage)
              </label>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 flex-wrap">
                  <label className={`flex items-center gap-2 px-5 py-2.5 font-black text-xs uppercase tracking-widest border-2 border-black cursor-pointer transition-colors ${imageUploading ? 'bg-gray-200 opacity-60' : 'bg-[var(--color-brand-blue)] hover:bg-yellow-300'}`}>
                    {imageUploading ? (
                      <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                    ) : (
                      <span className="material-symbols-outlined text-sm">upload</span>
                    )}
                    {imageUploading ? 'Đang upload...' : 'Chọn Ảnh Từ Máy'}
                    <input type="file" accept="image/*" className="hidden" disabled={imageUploading}
                      onChange={e => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); e.target.value = ''; }} />
                  </label>
                  <input type="url" placeholder="Hoặc dán link ảnh tại đây: https://..." value={formData.image_url}
                    onChange={e => setFormData(f => ({ ...f, image_url: e.target.value }))}
                    className="flex-1 border-2 border-black p-2.5 font-mono text-sm focus:outline-none" />
                </div>
                {formData.image_url && (
                  <div className="relative w-32 h-40 border-2 border-black">
                    <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setFormData(f => ({ ...f, image_url: '' }))} className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center border-2 border-black">
                      <span className="material-symbols-outlined text-xs">close</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-gray-500">Mô Tả Chi Tiết</label>
              <textarea rows={2} value={formData.description}
                onChange={e => setFormData(f => ({ ...f, description: e.target.value }))}
                className="w-full border-2 border-black p-2.5 resize-none focus:outline-none focus:border-[#FF3000]" />
            </div>

            {/* COMBO BUILDER */}
            {formData.product_type === 'combo' && (
              <div className="border-2 border-black p-4 bg-gray-50">
                <label className="block text-[10px] font-black uppercase tracking-widest mb-3 text-gray-500">
                  <span className="material-symbols-outlined text-sm align-middle mr-1">link</span>
                  Chọn Sản Phẩm Trong Combo (Combo Builder)
                </label>
                {coreAndExamProducts.length === 0 ? (
                  <p className="text-sm text-gray-400">Chưa có sản phẩm nào để chọn.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {coreAndExamProducts.map(p => (
                      <label key={p.id} className={`flex items-center gap-3 p-3 border-2 cursor-pointer transition-colors ${formData.selectedChildren.includes(p.id) ? 'border-black bg-white' : 'border-gray-200 hover:border-gray-400'}`}>
                        <input type="checkbox" checked={formData.selectedChildren.includes(p.id)}
                          onChange={() => toggleChild(p.id)} className="w-4 h-4 accent-black" />
                        <div className="min-w-0">
                          <div className="font-bold text-sm truncate">{p.name}</div>
                          <div className="text-[10px] text-gray-500 uppercase font-bold">{PRODUCT_TYPE_INFO[p.product_type]?.label} · {p.price.toLocaleString('vi-VN')}đ</div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
                {formData.selectedChildren.length > 0 && (
                  <p className="mt-3 text-xs font-bold text-green-700">✓ Đã chọn {formData.selectedChildren.length} sản phẩm</p>
                )}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 border-2 border-black font-bold uppercase text-sm hover:bg-gray-100">Hủy</button>
              <button type="submit" disabled={saving} className="px-6 py-2.5 bg-black text-white border-2 border-black font-black uppercase text-sm hover:bg-[#FF3000] hover:border-[#FF3000] transition-colors flex items-center gap-2 disabled:opacity-60">
                {saving ? <span className="material-symbols-outlined text-base animate-spin">progress_activity</span> : <span className="material-symbols-outlined text-base">save</span>}
                {saving ? 'Đang lưu...' : 'Lưu Sản Phẩm'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Product List — grouped */}
      {loading ? (
        <div className="flex items-center gap-2 py-12 justify-center text-gray-400">
          <span className="material-symbols-outlined animate-spin">progress_activity</span>
          <span className="font-bold uppercase tracking-widest text-sm">Đang tải...</span>
        </div>
      ) : (
        <div className="space-y-8">
          {(Object.entries(grouped) as [keyof typeof grouped, Product[]][]).map(([type, items]) => (
            <div key={type}>
              <div className="flex items-center gap-3 mb-3">
                <span className={`text-[10px] font-black tracking-widest px-3 py-1 uppercase ${PRODUCT_TYPE_INFO[type].color}`}>{PRODUCT_TYPE_INFO[type].label}</span>
                <span className="text-xs text-gray-400 font-bold">{items.length} sản phẩm</span>
              </div>

              {items.length === 0 ? (
                <div className="border-2 border-dashed border-gray-200 p-6 text-center text-gray-400 text-sm font-bold">Chưa có sản phẩm trong nhóm này</div>
              ) : (
                <div className="border-2 border-black shadow-[4px_4px_0_0_#000] bg-white divide-y-2 divide-gray-100">
                  {items.map(p => (
                    <div key={p.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors">
                      {p.image_url ? (
                        <img src={p.image_url} alt={p.name} className="w-12 h-12 object-cover border-2 border-black flex-shrink-0" />
                      ) : (
                        <div className="w-12 h-12 bg-gray-100 border-2 border-gray-200 flex items-center justify-center flex-shrink-0">
                          <span className="material-symbols-outlined text-gray-300 text-2xl">inventory_2</span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-black text-sm text-black">{p.name}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-mono text-gray-400">/{p.slug}</span>
                          {p.province && <span className="text-[10px] font-black bg-gray-100 px-2 py-0.5 uppercase">{p.province}</span>}
                        </div>
                      </div>
                      <div className="font-black text-[#FF3000] text-base flex-shrink-0">{p.price.toLocaleString('vi-VN')}đ</div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button onClick={() => handleEdit(p)} className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 border border-blue-200 hover:border-blue-400 px-2 py-1 rounded-sm transition-colors">
                          <span className="material-symbols-outlined text-xs">edit</span> Sửa
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 px-2 py-1 rounded-sm transition-colors">
                          <span className="material-symbols-outlined text-xs">delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {hasMore && !loading && products.length > 0 && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={() => fetchProducts(true)}
                disabled={loadingMore}
                className="px-8 py-3 bg-white border-2 border-black font-black uppercase tracking-widest text-xs hover:bg-black hover:text-white transition-all shadow-[4px_4px_0_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50"
              >
                {loadingMore ? 'Đang tải...' : 'Tải thêm sản phẩm'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
