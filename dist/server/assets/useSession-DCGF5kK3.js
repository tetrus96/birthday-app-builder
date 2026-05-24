import { useState, useEffect } from "react";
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
function getInitialState() {
  if (typeof window === "undefined") {
    return { status: "loading", session: null, user: null };
  }
  try {
    const key = Object.keys(localStorage).find(
      (k) => k.startsWith("sb-") && k.endsWith("-auth-token")
    );
    if (key) {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        const session = parsed?.access_token ? parsed : null;
        if (session) {
          return {
            status: "authenticated",
            session,
            user: session.user
          };
        }
      }
    }
  } catch (_) {
  }
  return { status: "loading", session: null, user: null };
}
function useSession() {
  const [state, setState] = useState(getInitialState);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setState({ status: "authenticated", session: data.session, user: data.session.user });
      } else {
        setState({ status: "unauthenticated", session: null, user: null });
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session) {
          setState({ status: "authenticated", session, user: session.user });
        } else {
          setState({ status: "unauthenticated", session: null, user: null });
        }
      }
    );
    return () => subscription.unsubscribe();
  }, []);
  return state;
}
async function signUp(email, password, name, redirectTo) {
  return supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
      ...redirectTo ? { emailRedirectTo: redirectTo } : {}
    }
  });
}
async function signIn(email, password) {
  return supabase.auth.signInWithPassword({ email, password });
}
async function signOut() {
  return supabase.auth.signOut();
}
export {
  signUp as a,
  signIn as b,
  signOut as c,
  supabase as s,
  useSession as u
};
