import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ar, en, type MessageKey } from "./messages";
export type Locale = "ar" | "en";
interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey, values?: Record<string, string | number>) => string;
  date: (value: string | null) => string;
  number: (value: number) => string;
}
const Context = createContext<LocaleContextValue | null>(null);
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, update] = useState<Locale>(() => {
    try {
      return localStorage.getItem("shiftly.admin.locale") === "en" ? "en" : "ar";
    } catch {
      return "ar";
    }
  });
  const setLocale = useCallback((next: Locale) => {
    update(next);
    try {
      localStorage.setItem("shiftly.admin.locale", next);
    } catch {
      /* Locale remains available without storage. */
    }
  }, []);
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.title = `Shiftly — ${(locale === "ar" ? ar : en).adminAccess}`;
  }, [locale]);
  const formatters = useMemo(() => {
    const tag = locale === "ar" ? "ar-EG" : "en-GB";
    return {
      num: new Intl.NumberFormat(tag),
      dt: new Intl.DateTimeFormat(tag, {
        timeZone: "Africa/Cairo",
        dateStyle: "medium",
        timeStyle: "short",
      }),
    };
  }, [locale]);
  const value = useMemo<LocaleContextValue>(() => {
    const dict = locale === "ar" ? ar : en;
    const t: LocaleContextValue["t"] = (key, values = {}) =>
      Object.entries(values).reduce(
        (text, [name, val]) => text.replaceAll(`{${name}}`, String(val)),
        dict[key] as string,
      );
    return {
      locale,
      setLocale,
      t,
      number: (n) => formatters.num.format(n),
      date: (v) => (v ? formatters.dt.format(new Date(v)) : t("noActivity")),
    };
  }, [locale, setLocale, formatters]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useLocale() {
  const value = useContext(Context);
  if (!value) throw new Error("LocaleProvider is required");
  return value;
}
