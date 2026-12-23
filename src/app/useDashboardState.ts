import { useCallback, useEffect, useRef, useState } from "react";
import { signOutAdmin } from "../core/auth/sign-out";
import { ApiError } from "../core/data/http-client";
import { useResource } from "../shared/hooks/useResource";
import { ADMIN_AUTO_REFRESH_MS } from "../shared/constants/refresh";
import { useAdminRepository } from "./ServicesProvider";
import { navigation, type PageId } from "./navigation";
import { readDashboardUrl, writeDashboardUrl } from "./dashboard-url";

export function useDashboardState() {
  const repository = useAdminRepository();
  const initialRoute = readDashboardUrl();
  const [requestedPage, setPage] = useState<PageId>(initialRoute.page);
  const [mobile, setMobile] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [alertId, setAlertId] = useState(initialRoute.alertId);
  const [monitorUserId, setMonitorUserId] = useState(initialRoute.userId);
  const signedOutRef = useRef(false);
  const authorization = useResource(
    useCallback((signal) => repository.authorize(signal), [repository]),
    true,
    0,
  );
  const authError = authorization.error;
  const authDenied =
    authError instanceof ApiError &&
    (authError.status === 401 || authError.status === 403);
  const authorized = authorization.data != null && !authDenied;
  const access = authorized ? authorization.data : null;
  const allowed = navigation.filter((item) =>
    access?.permissions?.includes(item.permission),
  );
  const page = allowed.some((item) => item.id === requestedPage)
    ? requestedPage
    : (allowed[0]?.id ?? "overview");

  const openAlerts = useCallback((id?: string) => {
    setAlertId(id);
    setPage("alerts");
  }, []);

  useEffect(() => {
    if (authError instanceof ApiError && authError.status === 401 && !signedOutRef.current) {
      signedOutRef.current = true;
      void signOutAdmin();
    }
  }, [authError]);

  useEffect(() => {
    const sync = () => {
      const next = readDashboardUrl();
      setPage(next.page);
      setAlertId(next.alertId);
      setMonitorUserId(next.userId);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    if (!authorized) return;
    writeDashboardUrl({ page, alertId, userId: monitorUserId });
  }, [authorized, page, alertId, monitorUserId]);

  useEffect(() => {
    if (authDenied) return;
    const timer = setInterval(() => {
      if (!document.hidden) setRefresh((n) => n + 1);
    }, ADMIN_AUTO_REFRESH_MS);
    return () => clearInterval(timer);
  }, [authDenied]);

  function navigate(next: PageId) {
    if (next !== "sessions") setMonitorUserId("");
    if (next !== "alerts") setAlertId(undefined);
    setPage(next);
    setMobile(false);
  }

  function openUserSessions(id: string) {
    setMonitorUserId(id);
    setPage("sessions");
    setMobile(false);
  }

  function reload() {
    setRefresh((n) => n + 1);
    authorization.refresh();
  }

  return {
    authorization, authorized, access, allowed, page,
    mobile, setMobile, refresh, alertId, setAlertId,
    monitorUserId, openAlerts, navigate, openUserSessions, reload,
  };
}
