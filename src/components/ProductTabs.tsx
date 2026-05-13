"use client";

import { useState } from "react";

// ============================================================
// DỮ LIỆU CHO KHÓA HỌC CỐT LÕI (core)
// ============================================================
const grammarTopics = [
  "Tenses (Các thì cơ bản và nâng cao)", "Passive voice (Câu bị động)",
  "Tag questions (Câu hỏi đuôi)", "Adverbial clauses (Mệnh đề trạng ngữ)",
  "Subject-verb agreement (Hòa hợp chủ vị)", "Speaking (Tình huống giao tiếp thực tế)",
  "Conditional sentences (Câu điều kiện Loại 1,2,3, Mix)", "Gerunds & Infinitives (V-ing & To-V)",
  "Relative clauses (Mệnh đề quan hệ)", "Articles (Mạo từ A, An, The)",
  "Reported speech (Câu trực tiếp - gián tiếp)", "Prepositions (Giới từ In, On, At...)",
  "Comparisons (So sánh hơn, nhất, kép)", "Phonetics (Trọng âm & Phát âm cơ bản)",
  "Common structures (Cấu trúc viết lại câu phổ biến)"
];
const mockTests = Array.from({ length: 30 }, (_, i) => `Đề thi tuyển sinh chuẩn cấu trúc số ${i + 1 < 10 ? '0'+(i+1) : i+1}`);
const vocabTopics = Array.from({ length: 30 }, (_, i) => `Chủ đề Từ Vựng ${i + 1} (20 từ + Ví dụ)`);
const roadmap8Weeks = [
  { week: 'Tuần 1', grammar: 'Tenses (Thì) & Modal Verbs', vocab: 'Chủ đề Từ vựng 1-3', exercise: '50 Câu trắc nghiệm + 1 Đề Mini' },
  { week: 'Tuần 2', grammar: 'Passive Voice & Tag Questions', vocab: 'Chủ đề Từ vựng 4-7', exercise: '100 Câu tự luận & trắc nghiệm' },
  { week: 'Tuần 3', grammar: 'Conditional Sentences & Wishes', vocab: 'Chủ đề Từ vựng 8-11', exercise: 'Giải 2 Đề thi thử cấp độ Dễ' },
  { week: 'Tuần 4', grammar: 'Relative Clauses (Mệnh đề quan hệ)', vocab: 'Chủ đề Từ vựng 12-15', exercise: 'Bài tập Viết lại câu không đổi nghĩa' },
  { week: 'Tuần 5', grammar: 'Comparisons & Articles', vocab: 'Chủ đề Từ vựng 16-20', exercise: 'Giải 3 Đề thi thử cấp độ Trung bình' },
  { week: 'Tuần 6', grammar: 'Reported Speech & Gerunds/Infinitives', vocab: 'Chủ đề Từ vựng 21-24', exercise: '100 Câu trắc nghiệm tổng hợp' },
  { week: 'Tuần 7', grammar: 'Prepositions & Adverbial Clauses', vocab: 'Chủ đề Từ vựng 25-28', exercise: 'Giải 5 Đề thi thử cấp độ Khó' },
  { week: 'Tuần 8', grammar: 'Speaking & Phonetics & Common Structs', vocab: 'Chủ đề Từ vựng 29-30', exercise: 'Luyện 5 Đề thi thử (Ép thời gian thực)' },
];

// ============================================================
// TAB CHO BỘ ĐỀ THI THỬ (exam_set)
// ============================================================
function ExamSetTabs({ province }: { province: string }) {
  const [activeTab, setActiveTab] = useState('de-thi');
  const examList = Array.from({ length: 30 }, (_, i) =>
    `Đề thi thử ${province} số ${i + 1 < 10 ? '0'+(i+1) : i+1}`
  );
  const tabs = [
    { id: 'de-thi', label: `30 ĐỀ ${province.toUpperCase()}` },
    { id: 'cau-truc', label: 'CẤU TRÚC ĐỀ' },
    { id: 'ho-tro', label: 'HỖ TRỢ' },
  ];
  return (
    <div className="mt-16 w-full border-2 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col">
      <div className="flex border-b-2 border-black bg-gray-50 uppercase font-black text-xs tracking-widest overflow-x-auto whitespace-nowrap">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-5 border-r-2 border-black transition-all hover:bg-gray-100 flex-shrink-0 ${activeTab === tab.id ? 'bg-[#FF3000] text-white' : ''}`}>
            {tab.label}
          </button>
        ))}
      </div>
      <div className="p-6 md:p-12 min-h-[400px]">
        {activeTab === 'de-thi' && (
          <div>
            <h3 className="text-xl font-black uppercase tracking-tight mb-2">30 ĐỀ THI THỬ {province.toUpperCase()}</h3>
            <p className="text-sm text-gray-500 mb-8 font-medium">Chọn lọc từ các trường THPT uy tín — cấu trúc sát đề chính thức Sở GD&ĐT {province}.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {examList.map((exam, i) => (
                <div key={i} className="border-2 border-gray-100 p-4 hover:border-black flex items-center justify-between bg-white group transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-red-500">picture_as_pdf</span>
                    <span className="font-bold text-sm">{exam}</span>
                  </div>
                  <span className="text-[10px] font-black tracking-widest px-3 py-1 bg-gray-100 group-hover:bg-black group-hover:text-white uppercase transition-colors flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">lock</span> MUA ĐỂ TẢI
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
        {activeTab === 'cau-truc' && (
          <div>
            <h3 className="text-xl font-black uppercase tracking-tight mb-6">CẤU TRÚC ĐỀ THI {province.toUpperCase()}</h3>
            <div className="space-y-4">
              {[
                { phan: 'Phần 1', ten: 'Ngữ âm (Phonetics)', so_cau: '4-5 câu', diem: '1.0 điểm', icon: 'record_voice_over' },
                { phan: 'Phần 2', ten: 'Từ vựng & Ngữ pháp', so_cau: '15-20 câu', diem: '3.0 điểm', icon: 'spellcheck' },
                { phan: 'Phần 3', ten: 'Đọc hiểu (Reading)', so_cau: '10-12 câu', diem: '3.0 điểm', icon: 'menu_book' },
                { phan: 'Phần 4', ten: 'Viết (Writing)', so_cau: '5-8 câu', diem: '3.0 điểm', icon: 'edit_note' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4 p-4 border-2 border-black bg-white">
                  <span className="material-symbols-outlined text-2xl text-[#FF3000]">{item.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-black text-sm uppercase">{item.phan}:</span>
                      <span className="font-bold text-sm">{item.ten}</span>
                    </div>
                    <div className="flex gap-4 mt-1">
                      <span className="text-xs text-gray-500 font-bold">{item.so_cau}</span>
                      <span className="text-xs font-black text-[#FF3000]">{item.diem}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {activeTab === 'ho-tro' && <SupportTab />}
      </div>
    </div>
  );
}

// ============================================================
// TAB CHO COMBO
// ============================================================
function ComboTabs({ province }: { province: string }) {
  const [activeTab, setActiveTab] = useState('bao-gom');
  return (
    <div className="mt-16 w-full border-2 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col">
      <div className="flex border-b-2 border-black bg-gray-50 uppercase font-black text-xs tracking-widest overflow-x-auto whitespace-nowrap">
        {[
          { id: 'bao-gom', label: 'BỘ SẢN PHẨM' },
          { id: 'tiet-kiem', label: 'TIẾT KIỆM' },
          { id: 'ho-tro', label: 'HỖ TRỢ' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-5 border-r-2 border-black transition-all hover:bg-gray-100 flex-shrink-0 ${activeTab === tab.id ? 'bg-[#FF3000] text-white' : ''}`}>
            {tab.label}
          </button>
        ))}
      </div>
      <div className="p-6 md:p-12 min-h-[400px]">
        {activeTab === 'bao-gom' && (
          <div>
            <h3 className="text-xl font-black uppercase tracking-tight mb-6">COMBO NÀY BAO GỒM</h3>
            <div className="space-y-4">
              <div className="border-2 border-black p-6 bg-[var(--color-brand-blue)]">
                <div className="flex items-start gap-4">
                  <span className="material-symbols-outlined text-3xl">school</span>
                  <div>
                    <h4 className="font-black text-lg uppercase">Khóa học &quot;Từ mất gốc đến 8+&quot;</h4>
                    <p className="text-sm font-medium mt-1 text-gray-700">15 chuyên đề ngữ pháp + 30 chủ đề từ vựng + 30 đề thi thử + Chiến thuật làm bài</p>
                    <span className="inline-block mt-2 text-sm font-black text-[#FF3000]">Trị giá: 199,000đ</span>
                  </div>
                </div>
              </div>
              <div className="border-2 border-black p-6 bg-yellow-50">
                <div className="flex items-start gap-4">
                  <span className="material-symbols-outlined text-3xl text-yellow-600">quiz</span>
                  <div>
                    <h4 className="font-black text-lg uppercase">Bộ 30 Đề Thi Thử {province}</h4>
                    <p className="text-sm font-medium mt-1 text-gray-700">Chọn lọc từ các trường THPT uy tín — sát cấu trúc đề chính thức Sở GD&ĐT {province}</p>
                    <span className="inline-block mt-2 text-sm font-black text-[#FF3000]">Trị giá: 79,000đ</span>
                  </div>
                </div>
              </div>
              <div className="border-2 border-dashed border-gray-300 p-4 text-center">
                <p className="text-sm font-bold text-gray-500">Tổng trị giá: <span className="line-through">278,000đ</span></p>
                <p className="text-2xl font-black text-[#FF3000] mt-1">Giá Combo: 249,000đ — Tiết kiệm 29,000đ!</p>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'tiet-kiem' && (
          <div className="text-center py-8">
            <span className="material-symbols-outlined text-6xl text-[var(--color-brand-gold)] mb-4 block">savings</span>
            <h3 className="text-3xl font-black uppercase mb-4">Tiết Kiệm 29,000đ</h3>
            <p className="text-lg font-medium text-gray-600 max-w-lg mx-auto">Mua riêng lẻ hết 278,000đ — mua Combo chỉ 249,000đ. Học đầy đủ cả lộ trình lẫn đề thi địa phương với chi phí tối ưu nhất!</p>
          </div>
        )}
        {activeTab === 'ho-tro' && <SupportTab />}
      </div>
    </div>
  );
}

// ============================================================
// TAB HỖ TRỢ (dùng chung)
// ============================================================
function SupportTab() {
  return (
    <div className="bg-[var(--color-brand-blue)] border-2 border-black p-8 md:p-16 flex flex-col items-center text-center shadow-[8px_8px_0_0_#000]">
      <span className="material-symbols-outlined text-6xl mb-4 text-white drop-shadow-md">support_agent</span>
      <h3 className="text-3xl font-black uppercase tracking-tight mb-4 text-black">CAM KẾT HỖ TRỢ 30 NGÀY</h3>
      <p className="text-lg font-medium text-black/80 max-w-2xl mb-8 leading-relaxed">
        Khi mua tài liệu, bạn không chịu cảnh &quot;mua xong bỏ đó&quot;. Đội ngũ giáo viên của MsKitty sẽ đồng hành giải đáp mọi thắc mắc qua Group Zalo kín 24/7.
      </p>
      <button className="bg-white border-2 border-black px-8 py-4 font-black uppercase tracking-widest text-sm hover:bg-[#FF3000] hover:text-white hover:border-[#FF3000] transition-colors flex items-center gap-2">
        THAM GIA NHÓM ZALO THÀNH VIÊN <span className="material-symbols-outlined">groups</span>
      </button>
    </div>
  );
}

// ============================================================
// COMPONENT CHÍNH — phân loại theo product_type
// ============================================================
export default function ProductTabs({ slug, productType = 'core', province = '' }: {
  slug?: string;
  productType?: string;
  province?: string;
}) {
  const [activeTab, setActiveTab] = useState('ngu-phap');

  // Hiển thị tab phù hợp với từng loại sản phẩm
  if (productType === 'exam_set') return <ExamSetTabs province={province} />;
  if (productType === 'combo') return <ComboTabs province={province} />;

  // Mặc định: Khóa học cốt lõi (core)
  return (
    <div className="mt-16 w-full border-2 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col">
      <div className="flex border-b-2 border-black bg-gray-50 uppercase font-black text-xs md:text-sm tracking-widest overflow-x-auto whitespace-nowrap hide-scrollbar">
        {[
          { id: 'ngu-phap', label: '15 CHUYÊN ĐỀ NGỮ PHÁP' },
          { id: 'tu-vung', label: '30 CHỦ ĐỀ TỪ VỰNG' },
          { id: 'de-thi', label: '30 ĐỀ THI THỬ' },
          { id: 'chien-thuat', label: 'CHIẾN THUẬT' },
          { id: 'lo-trinh', label: 'LỘ TRÌNH HỌC' },
          { id: 'ho-tro', label: 'HỖ TRỢ' }
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-5 border-r-2 border-black transition-all hover:bg-gray-100 flex-shrink-0 ${activeTab === tab.id ? 'bg-[#FF3000] text-white hover:bg-[#FF3000]' : ''}`}>
            {tab.label}
          </button>
        ))}
      </div>
      <div className="p-6 md:p-12 min-h-[400px]">
        {activeTab === 'ngu-phap' && (
          <div>
            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight mb-8">15 CHUYÊN ĐỀ NGỮ PHÁP CỐT LÕI</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {grammarTopics.map((topic, i) => (
                <div key={i} className="border-2 border-gray-200 p-4 hover:border-black transition-colors flex items-center justify-between group bg-white">
                  <div className="flex items-center gap-4">
                    <span className="font-black text-gray-300 text-xl w-8">{i + 1 < 10 ? `0${i+1}` : i+1}</span>
                    <span className="font-bold text-sm md:text-base tracking-wide text-gray-800 group-hover:text-black">{topic}</span>
                  </div>
                  <button className="text-[10px] font-black tracking-widest px-4 py-2 border-2 border-black hover:bg-black hover:text-white transition-colors uppercase whitespace-nowrap ml-4">XEM</button>
                </div>
              ))}
            </div>
          </div>
        )}
        {activeTab === 'tu-vung' && (
          <div>
            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight mb-8">30 CHỦ ĐỀ TỪ VỰNG TRỌNG TÂM</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {vocabTopics.map((topic, i) => (
                <div key={i} className="border border-gray-200 p-4 hover:border-[#FF3000] hover:shadow-[4px_4px_0_0_#FF3000] transition-all bg-white cursor-pointer group">
                  <h4 className="font-bold text-sm uppercase tracking-wide group-hover:text-[#FF3000]">{topic}</h4>
                  <p className="text-xs text-gray-400 mt-2 font-medium">Bao gồm Flashcard & Bài tập</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {activeTab === 'de-thi' && (
          <div>
            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight mb-8">30 ĐỀ THI THỬ THỰC CHIẾN</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {mockTests.map((test, i) => (
                <div key={i} className="border-2 border-gray-100 p-4 hover:border-black flex items-center justify-between bg-white group transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-red-500">picture_as_pdf</span>
                    <span className="font-bold text-sm">{test}</span>
                  </div>
                  <button className="text-[10px] font-black tracking-widest px-3 py-1.5 bg-gray-100 group-hover:bg-black group-hover:text-white uppercase transition-colors flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">download</span> TẢI
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        {activeTab === 'chien-thuat' && (
          <div className="border-2 border-black p-8 bg-gray-50 relative overflow-hidden">
            <h3 className="text-2xl font-black uppercase tracking-tight mb-6">CHIẾN THUẬT & KỸ THUẬT LÀM ĐỀ</h3>
            <div className="space-y-6">
              <div className="bg-white p-6 border-l-4 border-black shadow-sm">
                <h4 className="font-black text-lg mb-2">1. Kỹ Thuật Đọc Hiểu True/False/Not Given</h4>
                <p className="text-gray-700 font-medium leading-relaxed">Xác định từ khóa trong câu hỏi, sau đó Scan trong đoạn văn để tìm thông tin tham chiếu. Nếu thông tin ngược lại → False. Không nhắc đến → Not Given.</p>
              </div>
              <div className="bg-white p-6 border-l-4 border-[#FF3000] shadow-sm">
                <h4 className="font-black text-lg mb-2">2. Chiến Thuật Loại Trừ 50/50</h4>
                <p className="text-gray-700 font-medium leading-relaxed">Trong câu trắc nghiệm ngữ pháp khó, luôn có ít nhất 2 đáp án sai hoàn toàn. Loại bỏ chúng trước khi suy nghĩ về ngữ nghĩa.</p>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'lo-trinh' && (
          <div>
            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight mb-8">BẢNG LỘ TRÌNH VÀNG 8 TUẦN</h3>
            <div className="border-2 border-black overflow-x-auto bg-white">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead className="bg-gray-100 text-xs uppercase font-black text-black tracking-widest">
                  <tr>
                    <th className="p-4 border-b-2 border-r-2 border-black w-24">TUẦN</th>
                    <th className="p-4 border-b-2 border-r-2 border-black w-1/3">CHỦ ĐỀ NGỮ PHÁP</th>
                    <th className="p-4 border-b-2 border-r-2 border-black w-1/4">TỪ VỰNG</th>
                    <th className="p-4 border-b-2 border-black">BÀI TẬP</th>
                  </tr>
                </thead>
                <tbody className="font-medium text-gray-800">
                  {roadmap8Weeks.map((item, idx) => (
                    <tr key={idx} className="hover:bg-[var(--color-brand-blue)]/10 transition-colors">
                      <td className="p-4 border-b border-r-2 border-gray-200 border-r-black font-black text-[#FF3000]">{item.week}</td>
                      <td className="p-4 border-b border-r-2 border-gray-200 border-r-black font-bold">{item.grammar}</td>
                      <td className="p-4 border-b border-r-2 border-gray-200 border-r-black text-sm">{item.vocab}</td>
                      <td className="p-4 border-b border-gray-200 text-sm">{item.exercise}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {activeTab === 'ho-tro' && <SupportTab />}
      </div>
    </div>
  );
}
