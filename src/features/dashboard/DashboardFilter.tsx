import Filter from "../../ui/Filter";
import { DASHBOARD_RANGES, DEFAULT_DASHBOARD_RANGE } from "./dashboardMetrics";

const options = DASHBOARD_RANGES.map((days) => ({
  value: String(days),
  label: `Last ${days} days`,
}));

function DashboardFilter() {
  return (
    <Filter
      filterField="last"
      options={options}
      defaultValue={String(DEFAULT_DASHBOARD_RANGE)}
      label="Period"
    />
  );
}

export default DashboardFilter;
