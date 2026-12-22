import { useState, type FormEvent } from "react";
import { signOutAdmin } from "../../../core/auth/sign-out";
import { supabase } from "../../../core/auth/supabase-client";
import type { MessageKey } from "../../../core/i18n/messages";

export function useResetPassword(onDone: () => void) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!supabase || busy) return;
    if (password.length < 8) {
      setErrorKey("passwordTooShort");
      return;
    }
    if (password !== confirm) {
      setErrorKey("passwordsMismatch");
      return;
    }
    setBusy(true);
    setErrorKey(null);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorKey("resetError");
        return;
      }
      await signOutAdmin();
      onDone();
    } catch {
      setErrorKey("resetError");
    } finally {
      setBusy(false);
    }
  }

  return { password, setPassword, confirm, setConfirm, busy, errorKey, submit };
}
