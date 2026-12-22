import { useEffect, useRef, useState } from "react";
import { useAdminRepository } from "../../../app/ServicesProvider";
import { usePermissions } from "../../../core/auth/admin-access";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import type { User } from "../../users/domain/models";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function useMonitoringUserSearch(onSelectUuid: (id: string) => void) {
  const repo = useAdminRepository();
  const { can } = usePermissions();
  const { t } = useLocale();
  const [matches, setMatches] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchedEmpty, setSearchedEmpty] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  function reset() {
    controllerRef.current?.abort();
    setMatches([]);
    setSearchedEmpty(false);
    setHint(null);
    setError(null);
  }

  async function search(raw: string) {
    reset();
    const trimmed = raw.trim();
    if (!trimmed || UUID_RE.test(trimmed)) {
      onSelectUuid(trimmed);
      return;
    }
    if (!can("users.read")) {
      setHint(t("userIdHint"));
      return;
    }
    const controller = new AbortController();
    controllerRef.current = controller;
    setSearching(true);
    try {
      const page = await repo.users(
        { page: 1, pageSize: 6, search: trimmed, status: "all" },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setMatches(page.items);
      setSearchedEmpty(page.items.length === 0);
    } catch (err) {
      if (controller.signal.aborted) return;
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError(err);
    } finally {
      if (controllerRef.current === controller) setSearching(false);
    }
  }

  return {
    matches, searching, searchedEmpty, hint, error,
    search, reset, clearMatches: () => { setMatches([]); setSearchedEmpty(false); },
  };
}
