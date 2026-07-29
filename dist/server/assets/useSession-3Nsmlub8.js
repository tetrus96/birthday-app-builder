import { useState, useEffect } from "react";
import { s as supabase } from "./supabase-Rz7pTfiC.js";
function getInitialState() {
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
  signIn as a,
  signOut as b,
  signUp as s,
  useSession as u
};
