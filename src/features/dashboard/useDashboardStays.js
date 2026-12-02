import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { getStaysInPeriod } from "../../services/apiBookings";
import { dashboardPeriod, dayToIso, parseDashboardDays } from "./dashboardMetrics";

// Stays overlapping the selected period (last N days, ending today)
export function useDashboardStays() {
  const [searchParams] = useSearchParams();
  const period = dashboardPeriod(parseDashboardDays(searchParams.get("last")));

  const { isLoading, isError, data: stays } = useQuery({
    queryFn: () =>
      getStaysInPeriod(dayToIso(period.firstDay), dayToIso(period.lastDay)),
    queryKey: ["stays", `last-${period.days}`, period.lastDay],
  });

  return { isLoading, isError, stays, period };
}
