import { Link, useSearchParams } from "react-router-dom";
import styled, { css } from "styled-components";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import Button from "../../ui/Button";
import Spinner from "../../ui/Spinner";
import { useCabins } from "../cabins/useCabins";
import { useCalendar } from "./useCalendar";
import { CALENDAR_DAYS, calendarDays, calendarMonths, calendarRows, windowOccupancy, type CalendarBar } from "./calendarLayout";
import { dayNumber, dayToDateInput } from "../../utils/days";
import { formatDay } from "../dashboard/dashboardMetrics";

const STATUS_LABEL: Record<string, string> = {
  unconfirmed: "Unconfirmed",
  "checked-in": "Checked in",
  "checked-out": "Checked out",
};
const STATUS_COLOR: Record<string, string> = { unconfirmed: "blue", "checked-in": "green", "checked-out": "silver" };

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  gap: 1.2rem;
  flex-wrap: wrap;
`;
const NavGroup = styled.div`
  display: flex;
  gap: 0.4rem;
  & button {
    display: flex;
    align-items: center;
    min-height: 3.2rem;
  }
  & svg {
    width: 1.8rem;
    height: 1.8rem;
  }
`;
const RangeLabel = styled.p`
  font-weight: 500;
  min-width: 22rem;
`;
const Muted = styled.span`
  color: var(--color-grey-500);
  font-size: 1.4rem;
`;
const Legend = styled.ul`
  display: flex;
  gap: 1.6rem;
  list-style: none;
  margin-left: auto;
  font-size: 1.3rem;
  color: var(--color-grey-600);
  & li { display: flex; align-items: center; gap: 0.6rem; }
`;
const Swatch = styled.span<{ $color: string }>`
  width: 1.2rem;
  height: 1.2rem;
  border-radius: 3px;
  background: var(--color-${(p) => p.$color}-100);
  border: 1px solid var(--color-${(p) => p.$color}-700);
`;
const Scroller = styled.div`
  overflow-x: auto;
  background: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: var(--border-radius-md);
`;
const Grid = styled.div`
  display: grid;
  grid-template-columns: 12rem repeat(${CALENDAR_DAYS}, minmax(3.6rem, 1fr));
  min-width: calc(12rem + ${CALENDAR_DAYS} * 3.6rem);
`;
const CornerCell = styled.div`
  grid-row: 1 / span 2;
  grid-column: 1;
  position: sticky;
  left: 0;
  z-index: 3;
  background: var(--color-grey-0);
  border-bottom: 1px solid var(--color-grey-100);
`;
const MonthCell = styled.div<{ $column: number; $span: number }>`
  grid-row: 1;
  grid-column: ${(p) => p.$column + 2} / span ${(p) => p.$span};
  padding: 0.6rem 0.6rem 0;
  font-size: 1.2rem;
  font-weight: 500;
  color: var(--color-grey-500);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  border-left: 1px solid var(--color-grey-100);
`;
const DayHeader = styled.div<{ $column: number; $today: boolean; $weekend: boolean }>`
  grid-row: 2;
  grid-column: ${(p) => p.$column + 2};
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.6rem 0;
  font-size: 1.2rem;
  border-bottom: 1px solid var(--color-grey-100);
  color: var(--color-grey-500);
  background: ${(p) => (p.$weekend ? "var(--color-grey-50)" : "transparent")};
  & strong { font-size: 1.4rem; color: var(--color-grey-700); }
  ${(p) => p.$today && css`
    & strong { color: var(--color-brand-600); }
    box-shadow: inset 0 -2px 0 var(--color-brand-600);
  `}
`;
const CabinCell = styled.div`
  position: sticky;
  left: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  padding: 0 1.2rem;
  font-weight: 500;
  background: var(--color-grey-0);
  border-bottom: 1px solid var(--color-grey-100);
`;
const Lane = styled.div`
  grid-column: 2 / -1;
  display: grid;
  grid-template-columns: repeat(${CALENDAR_DAYS}, minmax(3.6rem, 1fr));
  grid-template-rows: 4.4rem;
  border-bottom: 1px solid var(--color-grey-100);
`;
const DayCell = styled.div<{ $column: number; $weekend: boolean; $today: boolean }>`
  grid-row: 1;
  grid-column: ${(p) => p.$column + 1};
  background: ${(p) => (p.$weekend ? "var(--color-grey-50)" : "transparent")};
  border-left: 1px solid var(--color-grey-100);
  ${(p) => p.$today && css`box-shadow: inset 2px 0 0 var(--color-brand-600);`}
`;
const FreeLink = styled(Link)`
  display: block;
  height: 100%;
  &:hover { background: var(--color-brand-50); }
`;
const Bar = styled(Link)<{ $column: number; $span: number; $color: string; $openStart: boolean; $openEnd: boolean }>`
  grid-row: 1;
  grid-column: ${(p) => p.$column + 1} / span ${(p) => p.$span};
  z-index: 1;
  margin: 0.6rem 0.2rem;
  padding: 0 0.8rem;
  display: flex;
  align-items: center;
  min-width: 0;
  font-size: 1.3rem;
  & span {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  font-weight: 500;
  color: var(--color-${(p) => p.$color}-700);
  background: var(--color-${(p) => p.$color}-100);
  border: 1px solid var(--color-${(p) => p.$color}-700);
  border-radius: ${(p) => `${p.$openStart ? 0 : 6}px ${p.$openEnd ? 0 : 6}px ${p.$openEnd ? 0 : 6}px ${p.$openStart ? 0 : 6}px`};
  ${(p) => p.$openStart && css`border-left-style: dashed;`}
  ${(p) => p.$openEnd && css`border-right-style: dashed;`}
  &:focus-visible { outline: 2px solid var(--color-brand-600); outline-offset: 1px; }
`;

function barLabel(bar: CalendarBar, cabinName: string) {
  const status = STATUS_LABEL[bar.status] ?? bar.status;
  return `${bar.guestName}, ${cabinName}, ${formatDay(dayNumber(bar.startDate))} to ${formatDay(dayNumber(bar.endDate))}, ${status}`;
}

function OccupancyCalendar() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { firstDay, data: bookings, isLoading, isError, isFetching, refetch } = useCalendar();
  const { cabins, isLoading: cabinsLoading, isError: cabinsError } = useCabins();

  function goTo(day: number | null) {
    const next = new URLSearchParams(searchParams);
    if (day === null) next.delete("from");
    else next.set("from", dayToDateInput(day));
    setSearchParams(next);
  }

  if (isLoading || cabinsLoading) return <Spinner />;
  if (isError || cabinsError || !cabins || !bookings)
    return (
      <div role="alert">
        <p>The calendar could not be loaded.</p>
        <Button size="small" variation="secondary" onClick={() => void refetch()}>Retry</Button>
      </div>
    );

  const days = calendarDays(firstDay);
  const rows = calendarRows(cabins, bookings, firstDay);
  const share = windowOccupancy(rows);
  const today = dayNumber(new Date());
  const lastDay = firstDay + CALENDAR_DAYS - 1;

  return (
    <>
      <Toolbar>
        <NavGroup>
          <Button size="small" variation="secondary" aria-label="Previous week" title="Previous week" onClick={() => goTo(firstDay - 7)}>
            <HiChevronLeft />
          </Button>
          <Button size="small" variation="secondary" onClick={() => goTo(null)}>Today</Button>
          <Button size="small" variation="secondary" aria-label="Next week" title="Next week" onClick={() => goTo(firstDay + 7)}>
            <HiChevronRight />
          </Button>
        </NavGroup>
        <RangeLabel aria-live="polite">
          {formatDay(firstDay)} – {formatDay(lastDay)}{" "}
          <Muted>{share === null ? "" : `· ${Math.round(share * 100)}% booked${isFetching ? " · updating…" : ""}`}</Muted>
        </RangeLabel>
        <Legend aria-label="Legend">
          {Object.entries(STATUS_LABEL).map(([status, label]) => (
            <li key={status}><Swatch $color={STATUS_COLOR[status]} />{label}</li>
          ))}
        </Legend>
      </Toolbar>

      <Scroller>
        <Grid aria-label="Cabin occupancy calendar">
          <CornerCell />
          {calendarMonths(days).map((month) => (
            <MonthCell key={month.column} $column={month.column} $span={month.span}>{month.label}</MonthCell>
          ))}
          {days.map((d, column) => (
            <DayHeader key={d.day} $column={column} $today={d.isToday} $weekend={d.isWeekend} aria-current={d.isToday ? "date" : undefined}>
              <span>{d.weekday}</span>
              <strong>{d.dayOfMonth}</strong>
            </DayHeader>
          ))}

          {rows.map((row) => {
            const name = row.cabin.name ?? `Cabin ${row.cabin.id}`;
            const free = new Set(row.freeColumns);
            return [
              <CabinCell key={`name-${row.cabin.id}`}>{name}</CabinCell>,
              <Lane key={`lane-${row.cabin.id}`} aria-label={`${name}: ${row.bars.length} stays in view`}>
                {days.map((d, column) => (
                  <DayCell key={d.day} $column={column} $weekend={d.isWeekend} $today={d.isToday}>
                    {free.has(column) && d.day >= today && (
                      <FreeLink
                        to={`/bookings/new?cabin=${row.cabin.id}&start=${d.date}`}
                        tabIndex={-1}
                        aria-label={`New booking: ${name} from ${formatDay(d.day)}`}
                        title={`New booking: ${name} from ${formatDay(d.day)}`}
                      />
                    )}
                  </DayCell>
                ))}
                {row.bars.map((bar) => (
                  <Bar
                    key={bar.bookingId}
                    to={`/bookings/${bar.bookingId}`}
                    $column={bar.column}
                    $span={bar.span}
                    $color={STATUS_COLOR[bar.status] ?? "grey"}
                    $openStart={bar.startsBefore}
                    $openEnd={bar.endsAfter}
                    aria-label={barLabel(bar, name)}
                    title={barLabel(bar, name)}
                  >
                    <span>{bar.guestName}</span>
                  </Bar>
                ))}
              </Lane>,
            ];
          })}
        </Grid>
      </Scroller>
    </>
  );
}

export default OccupancyCalendar;
