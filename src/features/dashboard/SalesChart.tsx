import styled from "styled-components";
import Heading from "../../ui/Heading";
import DashboardBox from "./DashboardBox";
import { useDarkMode } from "../../context/useDarkMode";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDay, type DashboardPeriod, type RevenuePoint } from "./dashboardMetrics";

const StyledSalesChart = styled(DashboardBox)`
  grid-column: 1 / -1;

  /* Hack to change grid line colors */
  & .recharts-cartesian-grid-horizontal line,
  & .recharts-cartesian-grid-vertical line {
    stroke: var(--color-grey-300);
  }
`;

const currency = (value: number) =>
  new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);

// Revenue per night of stay; one point per day, or per week for long periods
interface SalesChartProps {
  series: RevenuePoint[];
  period: DashboardPeriod;
  granularity: "day" | "week";
}

function SalesChart({ series, period, granularity }: SalesChartProps) {
  const { isDarkMode } = useDarkMode();

  const colors = isDarkMode
    ? {
        room: { stroke: "#4f46e5", fill: "#4f46e5" },
        extras: { stroke: "#22c55e", fill: "#22c55e" },
        text: "#e5e7eb",
        background: "#18212f",
      }
    : {
        room: { stroke: "#4f46e5", fill: "#c7d2fe" },
        extras: { stroke: "#16a34a", fill: "#dcfce7" },
        text: "#374151",
        background: "#fff",
      };

  return (
    <StyledSalesChart>
      <Heading as="h2">
        Revenue {formatDay(period.firstDay)} &mdash; {formatDay(period.lastDay)}
        {granularity === "week" ? " (weekly)" : ""}
      </Heading>

      <ResponsiveContainer height={300} width="100%">
        <AreaChart data={series}>
          <XAxis
            dataKey="label"
            tick={{ fill: colors.text }}
            tickLine={{ stroke: colors.text }}
            minTickGap={16}
          />
          <YAxis
            tickFormatter={currency}
            tick={{ fill: colors.text }}
            tickLine={{ stroke: colors.text }}
            width={72}
          />
          <CartesianGrid strokeDasharray="4" />
          <Tooltip
            formatter={(value) => currency(Number(value))}
            contentStyle={{ backgroundColor: colors.background }}
          />
          <Area
            dataKey="room"
            type="monotone"
            stroke={colors.room.stroke}
            fill={colors.room.fill}
            strokeWidth={2}
            name="Accommodation"
            stackId="revenue"
          />
          <Area
            dataKey="extras"
            type="monotone"
            stroke={colors.extras.stroke}
            fill={colors.extras.fill}
            strokeWidth={2}
            name="Extras"
            stackId="revenue"
          />
        </AreaChart>
      </ResponsiveContainer>
    </StyledSalesChart>
  );
}

export default SalesChart;
