import { formatCurrency } from "../../utils/helpers";
import type { StayMetrics } from "./dashboardMetrics";
import Stat from "./Stat";
import {
  HiOutlineBanknotes,
  HiOutlineCalendarDays,
  HiOutlineChartBar,
  HiOutlineHomeModern,
} from "react-icons/hi2";

const percent = (value: number | null) =>
  value === null ? "—" : `${Math.round(value * 100)}%`;
const money = (value: number | null) => (value === null ? "—" : formatCurrency(value));

function Stats({ metrics }: { metrics: StayMetrics }) {
  return (
    <>
      <Stat
        title="Revenue"
        color="green"
        icon={<HiOutlineBanknotes />}
        value={money(metrics.totalRevenue)}
      />
      <Stat
        title="Occupancy"
        color="yellow"
        icon={<HiOutlineChartBar />}
        value={percent(metrics.occupancy)}
      />
      <Stat
        title="Avg. daily rate"
        color="blue"
        icon={<HiOutlineCalendarDays />}
        value={money(metrics.adr)}
      />
      <Stat
        title="RevPAR"
        color="indigo"
        icon={<HiOutlineHomeModern />}
        value={money(metrics.revpar)}
      />
    </>
  );
}

export default Stats;
