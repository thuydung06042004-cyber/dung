import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const { type, rating, content, page_url } = await req.json();

    if (!type || !rating || !content?.trim()) {
      return NextResponse.json({ success: false, message: 'Thiếu thông tin!' }, { status: 400 });
    }
    if (!['bug', 'suggestion', 'other'].includes(type)) {
      return NextResponse.json({ success: false, message: 'Loại không hợp lệ!' }, { status: 400 });
    }
    if (rating < 1 || rating > 5) {
      return NextResponse.json({ success: false, message: 'Rating 1-5!' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase.from('feedbacks').insert([{
      user_id: user?.id || null,
      type, rating,
      content: content.trim(),
      page_url: page_url || null,
    }]);

    if (error) {
      console.error('Feedback insert error:', error);
      return NextResponse.json({ success: false, message: 'Lỗi lưu feedback!' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, message: 'Lỗi server!' }, { status: 500 });
  }
}
