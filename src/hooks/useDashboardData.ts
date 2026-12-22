import { useQuery } from "@tanstack/react-query";
import { fetchQuizSubmissions } from "@/services/dashboardService";
import type { DashboardFilters } from "@/types/dashboard";
import { EMPTY_FILTERS } from "@/types/dashboard";

export function useQuizSubmissions(filters?: DashboardFilters, enabled = true) {
  const f = filters ?? EMPTY_FILTERS;
  return useQuery({
    queryKey: ["quiz_submissions", f],
    queryFn: () => fetchQuizSubmissions(f),
    enabled,
    staleTime: 30_000,
  });
}
