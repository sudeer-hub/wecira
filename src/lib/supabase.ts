import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

console.log("WECIRA ENV CHECK:", {
  mode: import.meta.env.MODE,
  urlPresent: Boolean(supabaseUrl),
  keyPresent: Boolean(supabaseKey),
});

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Supabase frontend environment variables are missing.");
}

export const supabaseClient = createClient(supabaseUrl, supabaseKey);
