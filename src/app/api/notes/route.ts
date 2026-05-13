import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { product_id, module_id, content } = await req.json();

    const { error } = await supabase
      .from('user_notes')
      .upsert({ 
        user_id: user.id, 
        product_id, 
        module_id, 
        content,
        updated_at: new Date().toISOString() 
      }, { onConflict: 'user_id,module_id' });

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
