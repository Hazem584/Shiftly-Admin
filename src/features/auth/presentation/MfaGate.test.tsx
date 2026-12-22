import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Session } from "@supabase/supabase-js";
import { LocaleProvider } from "../../../core/i18n/LocaleProvider";

const mfa = vi.hoisted(() => ({
  getAuthenticatorAssuranceLevel: vi.fn(),
  listFactors: vi.fn(),
  challenge: vi.fn(),
  verify: vi.fn(),
}));
const signOut = vi.hoisted(() => vi.fn(async () => ({ error: null })));
const session = { user: { id: "u1", email: "admin@shiftly.app" }, access_token: "t1" } as Session;

vi.mock("../../../core/auth/supabase-client", () => ({
  configured: true,
  supabase: {
    auth: {
      getSession: vi.fn(async () => ({ data: { session } })),
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
      signOut,
      mfa,
    },
  },
}));
vi.mock("../../../app/Dashboard", () => ({
  Dashboard: () => <div>DASHBOARD_READY</div>,
}));

import { AuthBoundary } from "./AuthBoundary";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const renderBoundary = () =>
  render(
    <LocaleProvider>
      <AuthBoundary />
    </LocaleProvider>,
  );

describe("AuthBoundary MFA gate", () => {
  it("fails closed when assurance level check errors", async () => {
    mfa.getAuthenticatorAssuranceLevel.mockRejectedValueOnce(new Error("boom"));
    renderBoundary();
    expect(await screen.findByText(/تعذر التحقق من حالة المصادقة الثنائية/)).toBeTruthy();
    expect(screen.queryByText("DASHBOARD_READY")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "تسجيل الخروج" }));
    await waitFor(() => expect(signOut).toHaveBeenCalledOnce());
  });

  it("challenges AAL1 sessions with enrolled TOTP and unlocks after verify", async () => {
    mfa.getAuthenticatorAssuranceLevel.mockResolvedValueOnce({
      data: { currentLevel: "aal1", nextLevel: "aal2" },
      error: null,
    });
    mfa.listFactors.mockResolvedValueOnce({
      data: { totp: [{ id: "f1", status: "verified" }] },
      error: null,
    });
    mfa.challenge.mockResolvedValueOnce({ data: { id: "c1" }, error: null });
    mfa.verify.mockResolvedValueOnce({ data: {}, error: null });
    renderBoundary();
    const input = await screen.findByLabelText("رمز التحقق");
    expect(screen.queryByText("DASHBOARD_READY")).toBeNull();
    fireEvent.change(input, { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "تأكيد الرمز" }));
    expect(await screen.findByText("DASHBOARD_READY")).toBeTruthy();
    expect(mfa.verify).toHaveBeenCalledWith({ factorId: "f1", challengeId: "c1", code: "123456" });
  });
});
