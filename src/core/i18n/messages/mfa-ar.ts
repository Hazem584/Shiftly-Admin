import type { mfaEn } from "./mfa-en";

export const mfaAr: Record<keyof typeof mfaEn, string> = {
  mfaTitle: "التحقق بخطوتين",
  mfaDescription: "أدخل الرمز المكون من 6 أرقام من تطبيق المصادقة للدخول إلى لوحة الإدارة.",
  mfaCodeLabel: "رمز التحقق",
  mfaVerify: "تأكيد الرمز",
  mfaVerifying: "جارٍ التحقق…",
  mfaInvalidCode: "أدخل رمز تحقق صحيح مكون من 6 أرقام.",
  mfaLoadError: "تعذر التحقق من حالة المصادقة الثنائية. أعد المحاولة أو سجل الخروج.",
  mfaNotEnrolled: "لم يتم العثور على عامل مصادقة مفعل لهذا الحساب.",
  mfaRetry: "إعادة المحاولة",
  mfaChecking: "جارٍ فحص حالة الأمان…",
  supportImageInvalid: "صيغة الصورة غير مدعومة أو غير آمنة.",
  supportImageZoom: "عرض الصورة",
};
