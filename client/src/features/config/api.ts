import { api } from "@/lib/api";
import type { ApiSuccess, IntegrationStatus } from "@/types";

export async function fetchIntegrationStatus() {
  const res = await api.get<ApiSuccess<IntegrationStatus>>("/config/integrations");
  return res.data.data;
}
