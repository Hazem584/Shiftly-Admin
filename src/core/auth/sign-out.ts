import { supabase } from "./supabase-client";

export async function signOutAdmin(): Promise<void> {
  try {
    sessionStorage.removeItem("shiftly_admin_seen_alerts");
  } catch {
    /* Storage may be unavailable in restricted contexts. */
  }
  try {
    window.location.hash = "";
  } catch {
    /* Ignore read-only location errors in tests. */
  }
  try {
    await supabase?.auth.signOut();
  } catch {
    /* Local session state is cleared regardless of network errors. */
  }
}
