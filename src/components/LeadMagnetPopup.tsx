"use client";

import { useState } from "react";

const PROVINCES = [
  "TP.HCM", "Hà Nội", "Bình Dương", "Đồng Nai", "Đà Nẵng",
  "Thanh Hóa", "Nghệ An", "Hải Phòng", "Cần Thơ", "Khác"
];

export default function LeadMagnetPopup({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<"form" | "success">("form");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", province: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email) { setError("Vui lòng nhập email!"); return; }
    setLoading(true);
    setError("");

    try {
      const res = await fetch('/api/send-free-exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          name: formData.name,
          province: formData.province,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || 'Có lỗi xảy ra. Vui lòng thử lại!');
      } else {
        setStep("success");
      }
    } catch {
      setError('Lỗi kết nối. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Modal */}
      <div className="w-full max-w-lg bg-white border-2 border-black shadow-[12px_12px_0_0_#000] relative">

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center border-2 border-black hover:bg-black hover:text-white transition-colors z-10"
          aria-label="Đóng"
        >
          <span className="material-symbols-outlined text-base">close</span>
        </button>

        {step === "form" ? (
          <>
            {/* Header */}
            <div className="bg-[var(--color-brand-gold)] border-b-2 border-black px-8 py-6">
              <span className="text-[10px] font-black uppercase tracking-widest text-black/60 block mb-1">
                MIỄN PHÍ 100%
              </span>
              <h2 className="text-2xl font-black uppercase tracking-tight leading-tight">
                Tải Ngay Đề Thi Thử<br />
                <span className="text-[#FF3000]">Tuyển Sinh Vào 10</span>
              </h2>
              <p className="text-sm font-medium text-black/70 mt-2">
                Nhận đề thi thử kèm đáp án chi tiết — gửi ngay vào email của bạn!
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="px-8 py-6 space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-gray-500">Họ tên (Tùy chọn)</label>
                <input
                  type="text"
                  placeholder="Ví dụ: Trần Thị Lan"
                  value={formData.name}
                  onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                  className="w-full border-2 border-black p-3 font-bold focus:outline-none focus:border-[#FF3000] text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-gray-500">Email nhận đề thi *</label>
                <input
                  type="email"
                  required
                  placeholder="email@gmail.com"
                  value={formData.email}
                  onChange={e => setFormData(f => ({ ...f, email: e.target.value }))}
                  className="w-full border-2 border-black p-3 font-bold focus:outline-none focus:border-[#FF3000] text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest mb-1.5 text-gray-500">Bạn thi tỉnh nào?</label>
                <select
                  value={formData.province}
                  onChange={e => setFormData(f => ({ ...f, province: e.target.value }))}
                  className="w-full border-2 border-black p-3 font-bold focus:outline-none bg-white text-sm"
                >
                  <option value="">-- Chọn tỉnh/thành phố --</option>
                  {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              {error && (
                <p className="text-red-600 text-xs font-bold border border-red-200 bg-red-50 px-3 py-2">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#FF3000] text-white border-2 border-black font-black text-sm uppercase tracking-widest py-4 hover:bg-black transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading
                  ? <><span className="material-symbols-outlined text-base animate-spin">progress_activity</span> Đang gửi...</>
                  : <><span className="material-symbols-outlined text-base">download</span> NHẬN ĐỀ THI MIỄN PHÍ</>
                }
              </button>

              <p className="text-[10px] text-gray-400 text-center font-medium">
                🔒 Chúng tôi không spam. Email chỉ dùng để gửi tài liệu học tập.
              </p>
            </form>
          </>
        ) : (
          /* Success */
          <div className="px-8 py-12 text-center">
            <div className="w-16 h-16 bg-green-100 border-2 border-green-600 flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-green-600 text-4xl">check_circle</span>
            </div>
            <h2 className="text-2xl font-black uppercase tracking-tight mb-3">Đã Nhận Được!</h2>
            <p className="text-base font-medium text-gray-600 mb-2">
              Đề thi thử miễn phí đang được gửi đến
            </p>
            <p className="font-black text-[#FF3000] text-lg mb-6">{formData.email}</p>
            <p className="text-sm text-gray-500 font-medium mb-8">
              Kiểm tra hộp thư (bao gồm mục Spam/Junk) trong vòng 5 phút nhé!
            </p>
            <div className="space-y-3">
              <button
                onClick={onClose}
                className="w-full bg-black text-white border-2 border-black font-black text-sm uppercase tracking-widest py-3 hover:bg-[#FF3000] hover:border-[#FF3000] transition-colors"
              >
                XEM THÊM TÀI LIỆU
              </button>
              <a
                href="#materials"
                onClick={onClose}
                className="block w-full border-2 border-black font-bold text-xs uppercase tracking-widest py-3 hover:bg-gray-100 transition-colors text-center"
              >
                KHÁM PHÁ BỘ ĐỀ THI THỬ →
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
