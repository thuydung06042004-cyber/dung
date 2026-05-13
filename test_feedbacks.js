/* 
 * HƯỚNG DẪN CHẠY FILE NÀY:
 * Vì đây là file chạy độc lập ngoài Next.js, bạn cần nạp biến môi trường từ .env.local
 * 
 * Cách 1: Dùng dotenv-cli (Khuyên dùng nếu bạn dùng npx)
 * Lệnh: npx dotenv-cli -e .env.local -- node test_feedbacks.js
 * 
 * Cách 2: Dùng tính năng có sẵn của Node 20+
 * Lệnh: node --env-file=.env.local test_feedbacks.js
 * 
 * Lưu ý: Nếu file này báo lỗi "Cannot use import statement outside a module",
 * hãy đổi đuôi file thành .mjs (test_feedbacks.mjs) hoặc chạy qua tsx:
 * Lệnh: npx dotenv-cli -e .env.local -- npx tsx test_feedbacks.js
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkFeedbacks() {
  const { data, error } = await supabase.from('feedbacks').select('*').limit(1);
  if (error) {
    console.error('Error selecting from feedbacks:', error);
  } else {
    console.log('Successfully selected from feedbacks. Data:', data);
  }

  const { error: insertError } = await supabase.from('feedbacks').insert([{
    type: 'suggestion',
    rating: 5,
    content: 'Test feedback',
    page_url: '/test'
  }]);
  
  if (insertError) {
    console.error('Error inserting to feedbacks:', insertError);
  } else {
    console.log('Successfully inserted to feedbacks.');
  }
}

checkFeedbacks();
