import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function testFeedbackRPC() {
  console.log("Calling get_admin_feedbacks RPC...");
  const { data, error } = await supabase.rpc('get_admin_feedbacks');
  
  if (error) {
    console.error("Error from RPC:", error);
  } else {
    console.log("Data from RPC:", data);
  }

  console.log("Querying feedbacks table directly...");
  const { data: rawData, error: rawError } = await supabase.from('feedbacks').select('*');
  if (rawError) {
    console.error("Error from raw query:", rawError);
  } else {
    console.log("Data from raw query:", rawData);
  }
}

testFeedbackRPC();
