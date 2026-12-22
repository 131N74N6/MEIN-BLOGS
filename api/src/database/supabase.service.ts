import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL_PROJECT!;
const supabaseApiKey = process.env.SUPABASE_API_KEY!;

const supabase = createClient(supabaseUrl, supabaseApiKey, {
    realtime: {
        params: {
            eventsPerSecond: 10
        }
    }
});

export default supabase;