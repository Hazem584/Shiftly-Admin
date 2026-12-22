import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { LocaleProvider } from "../../../core/i18n/LocaleProvider";

const resetPasswordForEmail = vi.hoisted(() => vi.fn(async () => ({ error: null })));
const updateUser = vi.hoisted(() => vi.fn(async () => ({ error: null })));
const signOut = vi.hoisted(() => vi.fn(async () => ({ error: null })));
let onAuthCallback: ((event: AuthChangeEvent, session: Session | null) => void) | null = null;
const session = { user: { id: "u1", email: "admin@shiftly.app" }, access_token: "t1" } as Session;

vi.mock("../../../core/auth/supabase-client", () => ({
  configured: true,
  supabase: {
    auth: {
      getSession: vi.fn(async () => ({ data: { session: null } })),
      onAuthStateChange: vi.fn((cb: typeof onAuthCallback) => {
        onAuthCallback = cb;
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      }),
      resetPasswordForEmail,
      updateUser,
      signOut,
      mfa: {
        getAuthenticatorAssuranceLevel: vi.fn(),
        listFactors: vi.fn(),
        challenge: vi.fn(),
        verify: vi.fn(),
      },
    },
  },
}));
vi.mock("../../../app/Dashboard", () => ({ Dashboard: () => <div>DASHBOARD_READY</div> }));

import { AuthBoundary } from "./AuthBoundary";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  onAuthCallback = null;
});

const renderBoundary = () =>
  render(
    <LocaleProvider>
      <AuthBoundary />
    </LocaleProvider>,
  );

describe("Admin password recovery", () => {
  it("submits forgot password request with current origin redirectTo", async () => {
    renderBoundary();
    fireEvent.click(await screen.findByRole("button", { name: "نسيت كلمة المرور؟" }));
    const emailInput = screen.getByLabelText("البريد الإلكتروني");
    fireEvent.change(emailInput, { target: { value: "  admin@shiftly.app " } });
    fireEvent.click(screen.getByRole("button", { name: "إرسال رابط التعيين" }));
    await waitFor(() =>
      expect(resetPasswordForEmail).toHaveBeenCalledWith("admin@shiftly.app", {
        redirectTo: window.location.origin,
      }),
    );
    expect(await screen.findByText("تحقق من بريدك الإلكتروني")).toBeTruthy();
  });

  it("shows reset page on PASSWORD_RECOVERY, validates, updates, and signs out", async () => {
    renderBoundary();
    await screen.findByRole("button", { name: "نسيت كلمة المرور؟" });
    act(() => {
      onAuthCallback?.("PASSWORD_RECOVERY", session);
    });
    expect(await screen.findByText("تعيين كلمة مرور جديدة")).toBeTruthy();
    expect(screen.queryByText("DASHBOARD_READY")).toBeNull();

    const newInput = screen.getByLabelText("كلمة المرور الجديدة");
    const confirmInput = screen.getByLabelText("تأكيد كلمة المرور الجديدة");
    fireEvent.change(newInput, { target: { value: "short" } });
    fireEvent.change(confirmInput, { target: { value: "short" } });
    fireEvent.click(screen.getByRole("button", { name: "تحديث كلمة المرور" }));
    expect(await screen.findByText("يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.")).toBeTruthy();

    fireEvent.change(newInput, { target: { value: "strongpass1" } });
    fireEvent.change(confirmInput, { target: { value: "strongpass2" } });
    fireEvent.click(screen.getByRole("button", { name: "تحديث كلمة المرور" }));
    expect(await screen.findByText("كلمتا المرور غير متطابقتين.")).toBeTruthy();

    fireEvent.change(confirmInput, { target: { value: "strongpass1" } });
    fireEvent.click(screen.getByRole("button", { name: "تحديث كلمة المرور" }));
    await waitFor(() => expect(updateUser).toHaveBeenCalledWith({ password: "strongpass1" }));
    await waitFor(() => expect(signOut).toHaveBeenCalledOnce());
    act(() => {
      onAuthCallback?.("SIGNED_OUT", null);
    });
    expect(await screen.findByText("تم تحديث كلمة المرور. سجّل الدخول بكلمة المرور الجديدة.")).toBeTruthy();
  });
});
