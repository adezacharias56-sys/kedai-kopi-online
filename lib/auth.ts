import { supabase } from "./supabaseClient";

export const signIn = (email: string, password: string) =>
  supabase.auth.signInWithPassword({ email, password });

export const signOut = () => supabase.auth.signOut();

export const getSession = async () => {
  const { data } = await supabase.auth.getSession();
  return data.session;
};