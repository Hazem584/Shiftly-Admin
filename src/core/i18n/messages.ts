import { ar as baseAr } from "./messages/ar";
import { en as baseEn } from "./messages/en";
import { mfaAr } from "./messages/mfa-ar";
import { mfaEn } from "./messages/mfa-en";

export const en = { ...baseEn, ...mfaEn } as const;
export const ar = { ...baseAr, ...mfaAr } as const;
export type MessageKey = keyof typeof en;
