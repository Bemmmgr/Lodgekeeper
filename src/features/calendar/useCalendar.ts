import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { getCalendarBookings } from "../../services/apiCalendar";
import { dayToTimestamp } from "../../utils/days";
import { CALENDAR_DAYS, calendarStart } from "./calendarLayout";

export function useCalendar() {
  const [searchParams] = useSearchParams();
  const firstDay = calendarStart(searchParams.get("from"));
  const query = useQuery({
    queryKey: ["calendar", firstDay],
    queryFn: () => getCalendarBookings(dayToTimestamp(firstDay), dayToTimestamp(firstDay + CALENDAR_DAYS)),
    keepPreviousData: true,
  });
  return { firstDay, ...query };
}
