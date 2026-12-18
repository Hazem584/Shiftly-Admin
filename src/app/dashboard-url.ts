import { navigation, type PageId } from "./navigation";

export interface DashboardRoute {
  page: PageId;
  alertId?: string;
  userId: string;
}

const VALID_PAGES = new Set<string>(navigation.map((item) => item.id));

export function readDashboardUrl(hash = window.location.hash): DashboardRoute {
  const cleaned = hash.replace(/^#\/?/, "");
  if (!cleaned) return { page: "overview", userId: "" };
  const [rawPage, rawQuery = ""] = cleaned.split("?");
  const page = VALID_PAGES.has(rawPage) ? (rawPage as PageId) : "overview";
  const params = new URLSearchParams(rawQuery);
  return {
    page,
    alertId: params.get("alertId") || undefined,
    userId: params.get("userId") || "",
  };
}

export function formatDashboardHash(route: DashboardRoute): string {
  const params = new URLSearchParams();
  if (route.page === "alerts" && route.alertId) {
    params.set("alertId", route.alertId);
  }
  if (route.page === "sessions" && route.userId) {
    params.set("userId", route.userId);
  }
  const query = params.toString();
  return query ? `#/${route.page}?${query}` : `#/${route.page}`;
}

export function writeDashboardUrl(route: DashboardRoute): void {
  const next = formatDashboardHash(route);
  if (window.location.hash !== next) {
    window.location.hash = next;
  }
}
