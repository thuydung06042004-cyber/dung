import Navigation from '@/components/Navigation';
import Link from 'next/link';

const FREEBIES = [
  {
    id: 1,
    title: 'Đề Thi Thử TP.HCM 2024 – Mẫu Số 01',
    description: 'Đề thi thử tuyển sinh lớp 10 TP.HCM chuẩn cấu trúc Sở GD&ĐT. Kèm đáp án chi tiết và thang điểm.',
    icon: 'quiz',
    tag: 'ĐỀ THI',
    tagColor: '#FF3000',
    pdfUrl: '#', // Thay bằng URL thực sau khi upload
    preview: '4 phần thi · 40 câu · 90 phút',
  },
  {
    id: 2,
    title: '15 Công Thức Ngữ Pháp Vào 10 – Tóm Tắt Siêu Gọn',
    description: 'Tổng hợp 15 điểm ngữ pháp quan trọng nhất thường xuất hiện trong đề thi tuyển sinh. In ra học là nhớ ngay.',
    icon: 'description',
    tag: 'NGỮ PHÁP',
    tagColor: '#1a56db',
    pdfUrl: '#',
    preview: '15 chủ điểm · 2 trang A4',
  },
  {
    id: 3,
    title: '100 Từ Vựng Chủ Đề Gia Đình & Xã Hội',
    description: 'Danh sách 100 từ vựng trọng tâm nhất thuộc chủ đề Family & Society — thường xuyên xuất hiện trong phần đọc hiểu và điền từ.',
    icon: 'translate',
    tag: 'TỪ VỰNG',
    tagColor: '#D97706',
    pdfUrl: '#',
    preview: '100 từ · Phiên âm · Ví dụ câu',
  },
  {
    id: 4,
    title: 'Bí Kíp Làm Bài Đọc Hiểu Không Cần Dịch Toàn Bài',
    description: 'Kỹ thuật Skimming & Scanning giúp bạn làm bài đọc hiểu nhanh 2x, không cần đọc toàn bộ đoạn văn. Áp dụng ngay từ ngày đầu ôn tập.',
    icon: 'lightbulb',
    tag: 'CHIẾN THUẬT',
    tagColor: '#059669',
    pdfUrl: '#',
    preview: '5 kỹ thuật · Ví dụ thực tế',
  },
  {
    id: 5,
    title: 'Lộ Trình Ôn Thi 8 Tuần – Timeline Chi Tiết',
    description: 'Bảng kế hoạch ôn thi 8 tuần từ zero đến ready — phân bổ thời gian học ngữ pháp, từ vựng, luyện đề theo từng tuần. In ra dán lên tường!',
    icon: 'calendar_month',
    tag: 'LỘ TRÌNH',
    tagColor: '#7C3AED',
    pdfUrl: '#',
    preview: '8 tuần · Ngữ pháp + Từ vựng + Đề thi',
  },
];

export default function FreebiesPage() {
  return (
    <div className="min-h-screen bg-white text-black flex flex-col">
      <Navigation />

      {/* HERO */}
      <section className="border-b-2 border-black bg-[var(--color-brand-gold)] relative overflow-hidden">
        <div className="absolute inset-0 dot-matrix opacity-20 pointer-events-none" />
        <div className="container mx-auto px-4 md:px-8 py-16 md:py-24 relative z-10">
          <span className="inline-block text-[10px] font-black uppercase tracking-[4px] border-2 border-black bg-white px-4 py-2 mb-6">
            100% MIỄN PHÍ · KHÔNG CẦN ĐĂNG KÝ
          </span>
          <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-[0.9] mb-6">
            KHO BÁU<br />MIỄN PHÍ
          </h1>
          <p className="text-lg md:text-xl font-medium text-black/70 max-w-2xl mb-8">
            Tải ngay các tài liệu ôn thi tuyển sinh lớp 10 miễn phí từ Ms Kitty — không cần đăng ký, không cần thẻ tín dụng. Dành tặng các bạn học sinh đang chuẩn bị bước vào kỳ thi quan trọng.
          </p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-black rounded-full" />
              <span className="font-bold text-sm">{FREEBIES.length} tài liệu miễn phí</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-[#FF3000] rounded-full" />
              <span className="font-bold text-sm">Cập nhật thường xuyên</span>
            </div>
          </div>
        </div>
      </section>

      {/* FREEBIE LIST */}
      <section className="flex-grow container mx-auto px-4 md:px-8 py-12 md:py-20">

        {/* Grid tiêu đề */}
        <div className="flex justify-between items-end mb-10 border-b-2 border-black pb-6">
          <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Tài Liệu Miễn Phí</h2>
          <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">{FREEBIES.length} TÀI LIỆU</span>
        </div>

        <div className="space-y-4">
          {FREEBIES.map((item, idx) => (
            <div
              key={item.id}
              className="bg-white border-2 border-black p-6 md:p-8 hover:shadow-[6px_6px_0_0_#000] transition-all duration-200 group flex flex-col md:flex-row items-start md:items-center gap-6"
            >
              {/* Number + Icon */}
              <div className="flex items-center gap-4 flex-shrink-0">
                <span className="text-4xl font-black text-gray-100 w-12 text-center leading-none">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="w-14 h-14 border-2 border-black flex items-center justify-center bg-gray-50 group-hover:bg-[var(--color-brand-gold)] transition-colors">
                  <span className="material-symbols-outlined text-2xl">{item.icon}</span>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <span
                    className="text-[10px] font-black tracking-widest px-3 py-1 border-2 text-white"
                    style={{ backgroundColor: item.tagColor, borderColor: item.tagColor }}
                  >
                    {item.tag}
                  </span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.preview}</span>
                </div>
                <h3 className="text-lg md:text-xl font-black uppercase tracking-tight mb-1 group-hover:text-[#FF3000] transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-600 font-medium leading-relaxed">{item.description}</p>
              </div>

              {/* Download Button */}
              <div className="flex-shrink-0 flex flex-col items-start md:items-end gap-2">
                <a
                  href={item.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-black text-white px-6 py-3 font-black text-xs uppercase tracking-widest hover:bg-[#FF3000] transition-colors border-2 border-black whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-base">download</span>
                  TẢI NGAY
                </a>
                <span className="text-[10px] text-gray-400 font-bold text-center">PDF · Miễn phí</span>
              </div>
            </div>
          ))}
        </div>

        {/* CTA Banner */}
        <div className="mt-16 bg-black border-2 border-black p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[4px] text-white/40 mb-2">MUỐN NHIỀU HƠN?</p>
            <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Xem Bộ Tài Liệu Đầy Đủ</h3>
            <p className="text-sm text-white/60 font-medium mt-2 max-w-lg">
              15 chuyên đề ngữ pháp + 30 chủ đề từ vựng + 30 đề thi thử theo từng tỉnh. Đầy đủ hơn, hệ thống hơn.
            </p>
          </div>
          <div className="flex flex-col gap-3 flex-shrink-0">
            <Link
              href="/#materials"
              className="bg-[var(--color-brand-gold)] text-black px-8 py-4 font-black text-sm uppercase tracking-widest hover:bg-[#FF3000] hover:text-white border-2 border-white transition-colors text-center whitespace-nowrap"
            >
              KHÁM PHÁ NGAY →
            </Link>
            <Link
              href="/tai-lieu"
              className="border-2 border-white/30 text-white/70 px-8 py-3 font-bold text-xs uppercase tracking-widest hover:border-white hover:text-white transition-colors text-center"
            >
              TÀI LIỆU CỦA TÔI
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER đơn giản */}
      <footer className="border-t-2 border-black py-8 text-center">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
          © 2025 MS KITTY ENGLISH · Tất cả tài liệu miễn phí thuộc sở hữu của Ms Kitty English
        </p>
      </footer>
    </div>
  );
}
