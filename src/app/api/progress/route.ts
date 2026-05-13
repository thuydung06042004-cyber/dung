import { createClient } from '@/utils/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  
  // Kiểm tra user đã đăng nhập
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Bạn cần đăng nhập để sử dụng tính năng này.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { product_id, module_type, module_id, is_completed, score } = body;

    // Validate required fields
    if (!product_id || !module_type || !module_id) {
      return NextResponse.json({ error: 'Thiếu thông tin bắt buộc: product_id, module_type, module_id' }, { status: 400 });
    }

    // Validate module_type
    const validTypes = ['grammar', 'vocab', 'exam', 'strategy', 'skill', 'theory', 'vocabulary'];
    if (!validTypes.includes(module_type)) {
      return NextResponse.json({ error: `module_type không hợp lệ. Chấp nhận: ${validTypes.join(', ')}` }, { status: 400 });
    }

    // Upsert progress — luôn dùng user.id từ session, không tin client
    const progressData: Record<string, unknown> = {
      user_id: user.id,
      product_id,
      module_type,
      module_id,
      is_completed: is_completed ?? true,
      last_accessed_at: new Date().toISOString(),
    };

    if (is_completed) {
      progressData.completed_at = new Date().toISOString();
    } else {
      progressData.completed_at = null;
    }

    if (score !== undefined && score !== null) {
      progressData.score = score;
    }

    const { data, error } = await supabase
      .from('user_progress')
      .upsert(progressData, { onConflict: 'user_id,product_id,module_type,module_id' })
      .select()
      .single();

    if (error) {
      console.error('Progress update error:', error);
      return NextResponse.json({ error: `Lỗi Database: ${error.message}` }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ error: 'Dữ liệu không hợp lệ.' }, { status: 400 });
  }
}
