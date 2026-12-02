import Spinner from "../../ui/Spinner";
import Stats from "./Stats";
import RevenueChart from "./RevenueChart";
import StayLengthChart from "./StayLengthChart";
import TodayActivity from "../check-in-out/TodayActivity";
import CabinQueryError from "../cabins/CabinQueryError";
import { useCabins } from "../cabins/useCabins";
import { useDashboardStays } from "./useDashboardStays";
import { arrivalsInPeriod, chartGranularity, computeStayMetrics, revenueSeries } from "./dashboardMetrics";
import styles from "./Dashboard.module.css";

function DashboardLayout() {
  const { isLoading: isLoadingStays, isError: staysError, stays, period } = useDashboardStays();
  const { cabins, isLoading: isLoadingCabins, isError: cabinsError, isFetching: cabinsFetching, refetch: refetchCabins } = useCabins();

  if (isLoadingStays || isLoadingCabins) return <Spinner />;
  if (cabinsError || !cabins) return <CabinQueryError onRetry={() => void refetchCabins()} isRetrying={cabinsFetching} />;
  if (staysError || !stays) return <p role="alert">Bookings could not be loaded.</p>;

  const metrics = computeStayMetrics(stays, cabins.length, period);
  const arrivals = arrivalsInPeriod(stays, period);

  return (
    <div className={styles.layout}>
      <RevenueChart series={revenueSeries(stays, period)} period={period} granularity={chartGranularity(period)} total={metrics.totalRevenue} />
      <Stats metrics={metrics} arrivals={arrivals.length} />
      <div className={styles.columns}>
        <TodayActivity />
        <StayLengthChart stays={arrivals} />
      </div>
    </div>
  );
}

export default DashboardLayout;
