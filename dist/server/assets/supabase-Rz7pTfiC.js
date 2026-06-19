import { createClient } from "@supabase/supabase-js";
const getUrl = () => typeof import.meta !== "undefined" && "https://uyhwtqhnfegjxhovethh.supabase.co" || "";
const getKey = () => typeof import.meta !== "undefined" && "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5aHd0cWhuZmVnanhob3ZldGhoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4MDE3NTksImV4cCI6MjA5NDM3Nzc1OX0.fuQlPv0xqBx-cxpbLZY8IAe4-6OeNcl8FUvma0TTDWc" || "";
const supabase = createClient(getUrl(), getKey(), {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
export {
  supabase as s
};
