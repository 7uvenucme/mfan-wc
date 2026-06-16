import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase Environment Variables inside .env.local');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Add this temporary connection test snippet at the bottom of lib/supabase.ts
if (typeof window === 'undefined') {
  supabase.from('players').select('count', { count: 'exact', head: true })
    .then(({ count, error }) => {
      console.log("=========================================");
      if (error) {
        console.log("❌ Supabase Connection Failed!");
        console.log("Error Details:", error.message);
      } else {
        console.log("✅ Supabase Connection Successful!");
        console.log(`Successfully pinged DB. Row count in 'players': ${count}`);
      }
      console.log("=========================================");
    });
}