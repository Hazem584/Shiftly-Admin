import { ar as baseAr } from "./messages/ar";
import { en as baseEn } from "./messages/en";
import { mfaAr } from "./messages/mfa-ar";
import { mfaEn } from "./messages/mfa-en";
import { recoveryAr } from "./messages/recovery-ar";
import { recoveryEn } from "./messages/recovery-en";

export const en = { ...baseEn, ...mfaEn, ...recoveryEn } as const;
export const ar = { ...baseAr, ...mfaAr, ...recoveryAr } as const;
export type MessageKey = keyof typeof en;
