import { supabase } from "../../../core/auth/supabase-client";

export type MfaCheckResult =
  | { status: "ready"; factorId: null; error: null }
  | { status: "challenge"; factorId: string; error: null }
  | { status: "error"; factorId: null; error: "mfaLoadError" | "mfaNotEnrolled" };

export async function checkAdminMfaStatus(): Promise<MfaCheckResult> {
  if (!supabase) return { status: "error", factorId: null, error: "mfaLoadError" };
  try {
    const aal = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal.error || !aal.data) {
      return { status: "error", factorId: null, error: "mfaLoadError" };
    }
    if (aal.data.currentLevel === "aal2" || aal.data.nextLevel !== "aal2") {
      return { status: "ready", factorId: null, error: null };
    }
    const factors = await supabase.auth.mfa.listFactors();
    if (factors.error || !factors.data) {
      return { status: "error", factorId: null, error: "mfaLoadError" };
    }
    const totp = factors.data.totp.find((f) => f.status === "verified");
    if (!totp) return { status: "error", factorId: null, error: "mfaNotEnrolled" };
    return { status: "challenge", factorId: totp.id, error: null };
  } catch {
    return { status: "error", factorId: null, error: "mfaLoadError" };
  }
}
