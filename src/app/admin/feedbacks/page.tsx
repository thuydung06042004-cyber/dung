import { createClient } from '@/utils/supabase/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export default async function AdminFeedbacksPage() {
  const supabase = await createClient();

  // Lấy danh sách feedback mới nhất bằng RPC (Bỏ qua lỗi RLS nếu chưa phân quyền admin chuẩn)
  const { data: feedbacksData, error } = await supabase.rpc('get_admin_feedbacks');

  if (error) {
    console.error("Admin Feedback Query Error:", error);
    return (
      <div className="p-8 m-8 border-4 border-red-500 bg-red-50">
        <h2 className="text-xl font-black text-red-500 uppercase">Lỗi truy xuất dữ liệu</h2>
        <p className="font-mono mt-2 text-sm">{error.message}</p>
        <p className="font-mono mt-2 text-sm">{error.details}</p>
        <p className="font-mono mt-2 text-sm">{error.hint}</p>
      </div>
    );
  }

  // Chuyển đổi dữ liệu RPC sang format cũ
  const feedbacks = feedbacksData?.map((fb: any) => ({
    id: fb.id,
    type: fb.type,
    rating: fb.rating,
    content: fb.content,
    page_url: fb.page_url,
    created_at: fb.created_at,
    profiles: { full_name: fb.full_name }
  })) || [];

  const getRatingEmoji = (r: number) => {
    const emojis = ["😠", "😐", "🙂", "😍", "🤩"];
    return emojis[r - 1] || "❓";
  };

  const getTypeLabel = (t: string) => {
    const labels: Record<string, string> = {
      bug: '🐛 Báo lỗi',
      suggestion: '💡 Đề xuất',
      other: '❤️ Khác'
    };
    return labels[t] || t;
  };

  return (
    <div>
      <h1 className="text-3xl font-black uppercase tracking-tight mb-8">Danh Sách Góp Ý (Feedbacks)</h1>

      <div className="bg-white border-2 border-black shadow-[4px_4px_0_0_#000] overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-black text-white text-[10px] font-black uppercase tracking-widest text-left">
              <th className="p-4 border-r border-white/20">Ngày</th>
              <th className="p-4 border-r border-white/20">Học Viên</th>
              <th className="p-4 border-r border-white/20">Loại</th>
              <th className="p-4 border-r border-white/20 text-center">Cảm xúc</th>
              <th className="p-4">Nội dung</th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-black">
            {feedbacks && feedbacks.length > 0 ? feedbacks.map((fb: any) => (
              <tr key={fb.id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4 text-xs font-bold whitespace-nowrap">
                  {new Date(fb.created_at).toLocaleDateString('vi-VN')}<br/>
                  <span className="text-[10px] text-gray-400">{new Date(fb.created_at).toLocaleTimeString('vi-VN')}</span>
                </td>
                <td className="p-4 text-sm font-black uppercase">
                  {fb.profiles?.full_name || 'Khách (Ẩn danh)'}
                </td>
                <td className="p-4 text-xs font-bold whitespace-nowrap">
                  <span className={`px-2 py-1 border-2 border-black ${
                    fb.type === 'bug' ? 'bg-red-100' : 
                    fb.type === 'suggestion' ? 'bg-green-100' : 'bg-blue-100'
                  }`}>
                    {getTypeLabel(fb.type)}
                  </span>
                </td>
                <td className="p-4 text-center text-2xl">
                  {getRatingEmoji(fb.rating)}
                </td>
                <td className="p-4 text-sm leading-relaxed">
                  <div className="font-medium">{fb.content}</div>
                  {fb.page_url && (
                    <div className="text-[10px] text-gray-400 mt-1 italic">Nguồn: {fb.page_url}</div>
                  )}
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={5} className="p-20 text-center text-gray-400 font-bold uppercase tracking-widest">
                  Chưa có góp ý nào.
                  <pre className="mt-4 text-xs text-left bg-gray-100 p-4 text-black font-mono normal-case tracking-normal">
                    DEBUG RPC: {JSON.stringify(feedbacksData, null, 2)}
                  </pre>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
