export interface ErrorLike {
  kind?: string | null;
  message?: string | null;
  method?: string | null;
  route?: string | null;
  status?: number | null;
}

export function explainError(err: ErrorLike, locale: string): string {
  const isAr = locale === "ar";
  const text = `${err.status ?? ""} ${err.message ?? ""}`.toUpperCase();
  if (text.includes("401") || text.includes("UNAUTHORIZED")) {
    return isAr
      ? "انتهت جلسة الدخول أو التوكن غير صالح — يحتاج المستخدم لتسجيل الدخول أو تحديث الجلسة."
      : "Sign-in session expired or token is invalid (401 Unauthorized).";
  }
  if (text.includes("403") || text.includes("FORBIDDEN")) {
    return isAr
      ? "المستخدم لا يملك صلاحية تنفيذ هذا الطلب (403 Forbidden)."
      : "User does not have permission for this action (403 Forbidden).";
  }
  if (text.includes("404") || text.includes("NOT_FOUND")) {
    return isAr
      ? "العنصر أو المسار المطلوب غير موجود (404 Not Found)."
      : "Requested resource or endpoint was not found (404).";
  }
  if (text.includes("429") || text.includes("TOO_MANY")) {
    return isAr
      ? "تم تجاوز الحد المسموح للطلبات مؤقتاً (429 Rate limit)."
      : "Rate limit reached for this user or endpoint (429).";
  }
  if (
    text.includes("500") ||
    text.includes("INTERNAL_SERVER_ERROR") ||
    text.includes("502") ||
    text.includes("503")
  ) {
    return isAr
      ? "خطأ داخلي غير متوقع في الخادم أثناء تنفيذ هذا الطلب (500)."
      : "Unexpected server error while processing this endpoint (500).";
  }
  if (text.includes("TIMEOUT") || text.includes("CONNECTION")) {
    return isAr
      ? "انقطع الاتصال بالخادم أو انتهى وقت انتظار الطلب."
      : "Network connection failed or request timed out.";
  }
  return err.message || (isAr ? "حدث خطأ غير معروف" : "Unknown error");
}

export function formatErrorTitle(err: ErrorLike): string {
  if (err.route) {
    const method = err.method ? `${err.method} ` : "";
    const status = err.status ? ` · ${err.status}` : "";
    return `${method}${err.route}${status}`;
  }
  return err.message || err.kind || "Error";
}
