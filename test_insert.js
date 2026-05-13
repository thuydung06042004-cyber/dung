import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testInsert() {
  const { data: users, error: userError } = await supabase.auth.admin.listUsers();
  if (userError) {
    console.error('Error fetching users:', userError);
    // If admin API fails, we can just fetch from profiles table
    const { data: profiles } = await supabase.from('profiles').select('id').limit(1);
    if (!profiles || profiles.length === 0) {
      console.error('No profiles found');
      return;
    }
    await doInsert(profiles[0].id);
    return;
  }
  
  if (users.users.length === 0) {
    console.error('No users found');
    return;
  }
  
  await doInsert(users.users[0].id);
}

async function doInsert(userId) {
  const progressData = {
    user_id: userId,
    product_id: '00000000-0000-0000-0000-000000000000', // Mock UUID
    module_type: 'theory',
    module_id: 'test-module', // Assuming module_id is text, if UUID change as well
    is_completed: true,
    last_accessed_at: new Date().toISOString(),
    completed_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('user_progress')
    .upsert(progressData, { onConflict: 'user_id,product_id,module_type,module_id' })
    .select()
    .single();

  if (error) {
    console.error('Insert error:', JSON.stringify(error, null, 2));
  } else {
    console.log('Insert success:', data);
  }
}

testInsert();
