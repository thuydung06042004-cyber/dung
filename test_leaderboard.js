import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function testLeaderboard() {
  const { data: rpcData, error: rpcError } = await supabase.rpc('get_leaderboard_this_month');
  console.log('RPC Data:', rpcData);
  if (rpcError) console.error('RPC Error:', rpcError);
  
  // Also fetch raw user_progress to see if anything has is_completed = true
  const { data: rawData, error: rawError } = await supabase.from('user_progress').select('*');
  console.log('Raw Progress Data:', rawData);
  if (rawError) console.error('Raw Progress Error:', rawError);
}

testLeaderboard();
