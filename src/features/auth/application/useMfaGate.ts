import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../../../core/auth/supabase-client";
import { checkAdminMfaStatus } from "./checkMfaStatus";

export type MfaGateStatus = "idle" | "checking" | "ready" | "challenge" | "error";

export function useMfaGate(session: Session | null) {
  const [status, setStatus] = useState<MfaGateStatus>(session ? "checking" : "idle");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!session) {
      setStatus("idle");
      setFactorId(null);
      setError(null);
      return;
    }
    let active = true;
    setStatus("checking");
    setError(null);
    void checkAdminMfaStatus().then((result) => {
      if (!active) return;
      setFactorId(result.factorId);
      setError(result.error);
      setStatus(result.status);
    });
    return () => {
      active = false;
    };
  }, [session?.user.id, session?.access_token, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  const verify = useCallback(async (rawCode: string) => {
    if (pending.current || !supabase || !factorId) return false;
    const code = rawCode.trim();
    if (!/^\d{6}$/.test(code)) {
      setError("mfaInvalidCode");
      return false;
    }
    pending.current = true;
    setBusy(true);
    setError(null);
    try {
      const challenge = await supabase.auth.mfa.challenge({ factorId });
      if (challenge.error || !challenge.data) {
        setError("mfaLoadError");
        return false;
      }
      const res = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.data.id, code });
      if (res.error) {
        setError("mfaInvalidCode");
        return false;
      }
      setStatus("ready");
      return true;
    } catch {
      setError("mfaLoadError");
      return false;
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }, [factorId]);

  return { status, factorId, error, busy, retry, verify };
}
