import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useAdminRepository } from "../../../app/ServicesProvider";
import { usePermissions } from "../../../core/auth/admin-access";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import type { MessageKey } from "../../../core/i18n/messages";
import { useResource } from "../../../shared/hooks/useResource";
import type { AlertFeed } from "../domain/models";
interface AlertsContextValue {
  data: AlertFeed | null;
  error: unknown;
  refresh: () => void;
  open: (id?: string) => void;
}
const SEEN_KEY = "shiftly_admin_seen_alerts";
function readSeen(): Set<string> {
  try {
    const raw = sessionStorage.getItem(SEEN_KEY);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}
const Context = createContext<AlertsContextValue>({
  data: null,
  error: null,
  refresh: () => {},
  open: () => {},
});
export function AlertsProvider({
  children,
  refresh = 0,
  onOpen,
}: {
  children: ReactNode;
  refresh?: number;
  onOpen: (id?: string) => void;
}) {
  const repo = useAdminRepository();
  const { can } = usePermissions();
  const { t } = useLocale();
  const resource = useResource(
    useCallback((s) => repo.alerts(s), [repo]),
    can("alerts.read"),
    refresh,
  );
  const seen = useRef(readSeen());
  const loaded = useRef(false);
  const tRef = useRef(t);
  const onOpenRef = useRef(onOpen);
  tRef.current = t;
  onOpenRef.current = onOpen;
  useEffect(() => {
    if (!resource.data) return;
    for (const alert of resource.data.items) {
      const key = `${alert.id}:${alert.episode}`;
      if (
        !seen.current.has(key) &&
        loaded.current &&
        alert.status === "OPEN" &&
        typeof Notification !== "undefined" &&
        Notification.permission === "granted"
      ) {
        try {
          const notice = new Notification(
            tRef.current(("alertKind_" + alert.kind) as MessageKey),
            { body: tRef.current("alertsNotificationBody"), tag: key },
          );
          notice.onclick = () => {
            window.focus();
            onOpenRef.current(alert.id);
            notice.close();
          };
        } catch {
          /* The persistent alert remains available when OS notifications are blocked. */
        }
      }
      seen.current.add(key);
    }
    try {
      sessionStorage.setItem(SEEN_KEY, JSON.stringify([...seen.current]));
    } catch { /* ignore storage errors */ }
    loaded.current = true;
  }, [resource.data]);
  const value = useMemo(
    () => ({ data: resource.data, error: resource.error, refresh: resource.refresh, open: onOpen }),
    [resource.data, resource.error, resource.refresh, onOpen],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useAlerts = () => useContext(Context);
