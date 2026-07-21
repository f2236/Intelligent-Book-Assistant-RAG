import { useQuery } from "@tanstack/react-query";
import { fetchIntegrationStatus } from "./api";

export function useIntegrationStatus() {
  return useQuery({
    queryKey: ["config", "integrations"],
    queryFn: fetchIntegrationStatus,
    staleTime: 5 * 60_000,
    retry: 0,
  });
}
