import { useCallback } from "react";
import { useAdminRepository } from "../../../app/ServicesProvider";
import { useResource } from "../../../shared/hooks/useResource";

export function useRetention(refresh: number) {
  const repo = useAdminRepository();
  return useResource(
    useCallback(
      (signal) =>
        repo.retention
          ? repo.retention(signal)
          : Promise.resolve(null),
      [repo],
    ),
    Boolean(repo.retention),
    refresh,
  );
}
