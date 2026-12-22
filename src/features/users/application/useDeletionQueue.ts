import { useCallback, useRef, useState } from "react";
import { useAdminRepository } from "../../../app/ServicesProvider";
import { useResource } from "../../../shared/hooks/useResource";
export function useDeletionQueue(refresh: number) {
  const repo = useAdminRepository();
  const state = useResource(
    useCallback((signal) => repo.deletionJobs(signal), [repo]),
    true,
    refresh,
  );
  const [busyIds, setBusyIds] = useState<Set<string>>(() => new Set());
  const pending = useRef<Set<string>>(new Set());
  const [error, setError] = useState<unknown>(null);
  async function retry(id: string) {
    if (pending.current.has(id)) return;
    pending.current.add(id);
    setBusyIds((prev) => new Set(prev).add(id));
    setError(null);
    try {
      await repo.retryDeletion(id);
      state.refresh();
    } catch (e) {
      setError(e);
    } finally {
      pending.current.delete(id);
      setBusyIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }
  return { ...state, error: state.error || error, busy: busyIds, retry };
}
