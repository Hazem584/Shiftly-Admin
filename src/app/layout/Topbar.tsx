import { useEffect, useState } from "react";
import { AlertsBell } from "../../features/alerts/presentation/AlertsBell";
import { ChevronLeft, Menu } from "lucide-react";
import { useLocale } from "../../core/i18n/LocaleProvider";
import { LanguageSwitch } from "../../core/i18n/LanguageSwitch";
import type { PageId } from "../navigation";
export function Topbar({ page, onMenu }: { page: PageId; onMenu: () => void }) {
  const { t } = useLocale();
  const [online, setOnline] = useState(
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);
  return (
    <header className="topbar">
      <div className="breadcrumb">
        <button className="mobile-menu" aria-label={t("dashboard")} onClick={onMenu}>
          <Menu />
        </button>
        <span>{t("dashboard")}</span>
        <ChevronLeft className="directional" size={14} />
        <strong>{t(page)}</strong>
      </div>
      <div className="top-meta">
        <AlertsBell />
        <span className="connection-label">
          <span className="live-dot" style={online ? undefined : { background: "#ef4444" }} />
          {t(online ? "connected" : "offline")}
        </span>
        <LanguageSwitch />
      </div>
    </header>
  );
}
