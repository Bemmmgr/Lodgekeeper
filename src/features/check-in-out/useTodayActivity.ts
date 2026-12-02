import { useQuery } from "@tanstack/react-query";
import { getStaysTodayActivity } from "../../services/apiBookings";

/** Arrivals and departures for today. */
export function useTodayActivity() {
  const { isLoading, isError, data } = useQuery({ queryFn: getStaysTodayActivity, queryKey: ["today-activity"] });
  return { isLoading, isError, data };
}
