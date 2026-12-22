import { useRef, useState } from "react";
import { useAdminRepository } from "../../../app/ServicesProvider";
import type { User } from "../domain/models";
export function useAccountAccess(user: User, onSaved: () => void) {
  const repo = useAdminRepository();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const pending = useRef(false);
  async function save() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError(null);
    try {
      await repo.setAccess(user, reason);
      onSaved();
    } catch (e) {
      setError(e);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return { reason, setReason, busy, error, save };
}
