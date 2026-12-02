import styled from "styled-components";
import Spinner from "../../ui/Spinner";
import Stats from "./Stats";
import { useCabins } from "../cabins/useCabins";
import SalesChart from "./SalesChart";
import DurationChart from "./DurationChart";
import TodayActivity from "../check-in-out/TodayActivity";
import CabinQueryError from "../cabins/CabinQueryError";
import { useDashboardStays } from "./useDashboardStays";
import {
  arrivalsInPeriod,
  chartGranularity,
  computeStayMetrics,
  revenueSeries,
} from "./dashboardMetrics";

const StyledDashboardLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  grid-template-rows: auto 34rem auto;
  gap: 2.4rem;
`;

function DashboardLayout() {
  const { isLoading: isLoadingStays, isError: staysError, stays, period } =
    useDashboardStays();
  const {
    cabins,
    isLoading: isLoadingCabins,
    isError: cabinsError,
    isFetching: cabinsFetching,
    refetch: refetchCabins,
  } = useCabins();

  if (isLoadingStays || isLoadingCabins) return <Spinner />;
  if (cabinsError || !cabins)
    return (
      <CabinQueryError
        onRetry={() => void refetchCabins()}
        isRetrying={cabinsFetching}
      />
    );
  if (staysError || !stays)
    return <p role="alert">Bookings could not be loaded.</p>;

  const metrics = computeStayMetrics(stays, cabins.length, period);

  return (
    <StyledDashboardLayout>
      <Stats metrics={metrics} />
      <TodayActivity />
      <DurationChart stays={arrivalsInPeriod(stays, period)} />
      <SalesChart
        series={revenueSeries(stays, period)}
        period={period}
        granularity={chartGranularity(period)}
      />
    </StyledDashboardLayout>
  );
}

export default DashboardLayout;
