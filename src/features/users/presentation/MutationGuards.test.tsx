import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderAdmin, repository, user } from "../../../test/renderAdmin";
import { DeleteAccountDialog } from "../../users/presentation/DeleteAccountDialog";
import { DeletionQueue } from "../../users/presentation/DeletionQueue";
import { LocaleProvider } from "../../../core/i18n/LocaleProvider";
import { ServicesProvider } from "../../../app/ServicesProvider";

afterEach(() => {
  cleanup();
});

describe("Mutation double-submit guards", () => {
  it("blocks synchronous duplicate submits on account deletion", async () => {
    let resolveDelete!: () => void;
    const deleteAccount = vi.fn(
      () => new Promise<{ profileId: string; state: "COMPLETED" }>((res) => {
        resolveDelete = () => res({ profileId: user.id, state: "COMPLETED" });
      }),
    );
    renderAdmin(
      <DeleteAccountDialog user={user} onClose={vi.fn()} onDeleted={vi.fn()} />,
      repository({
        deletionPreview: async () => ({
          profileId: user.id,
          confirmation: user.email!,
          fingerprint: "fp1",
          counts: { profiles: 1 },
          ownedWorkspaces: [],
          storageObjects: 0,
          canDelete: true,
        }),
        deleteAccount,
      }),
    );
    const input = await screen.findByRole("textbox");
    fireEvent.change(input, { target: { value: user.email } });
    const confirm = screen.getByRole("button", { name: "حذف نهائي" });
    fireEvent.click(confirm);
    fireEvent.click(confirm);
    expect(deleteAccount).toHaveBeenCalledTimes(1);
    resolveDelete();
    await waitFor(() => expect(deleteAccount).toHaveBeenCalledTimes(1));
  });

  it("tracks DeletionQueue retry busy state independently per row", async () => {
    let finishFirst!: () => void;
    const retryDeletion = vi.fn((id: string) =>
      id === "p1"
        ? new Promise<{ profileId: string; state: "COMPLETED" }>((res) => {
            finishFirst = () => res({ profileId: id, state: "COMPLETED" });
          })
        : Promise.resolve({ profileId: id, state: "COMPLETED" as const }),
    );
    render(
      <LocaleProvider>
        <ServicesProvider
          repository={repository({
            deletionJobs: async () => [
              { profileId: "p1", userEmail: "a@test.invalid", userFullName: "A", state: "FAILED", createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z", errorCode: null },
              { profileId: "p2", userEmail: "b@test.invalid", userFullName: "B", state: "FAILED", createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z", errorCode: null },
            ],
            retryDeletion,
          })}
        >
          <DeletionQueue refresh={0} />
        </ServicesProvider>
      </LocaleProvider>,
    );
    const buttons = await screen.findAllByRole("button", { name: "استكمال التنظيف" });
    fireEvent.click(buttons[0]!);
    expect((buttons[0] as HTMLButtonElement).disabled).toBe(true);
    expect((buttons[1] as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(buttons[1]!);
    expect(retryDeletion).toHaveBeenCalledWith("p1");
    expect(retryDeletion).toHaveBeenCalledWith("p2");
    finishFirst();
    await waitFor(() => expect(retryDeletion).toHaveBeenCalledTimes(2));
  });
});
