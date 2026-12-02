import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency } from "../../utils/helpers";
import { formatDay, type DashboardPeriod, type RevenuePoint } from "./dashboardMetrics";
import styles from "./Dashboard.module.css";

const axisMoney = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", notation: "compact", maximumFractionDigits: 1 });
const tick = { fill: "var(--text-secondary)", fontSize: 13 };

interface RevenueChartProps {
  series: RevenuePoint[];
  period: DashboardPeriod;
  granularity: "day" | "week";
  total: number;
}

// Booked revenue per night of stay; one point per day, or per week for long periods
function RevenueChart({ series, period, granularity, total }: RevenueChartProps) {
  return (
    <section aria-labelledby="revenue-title">
      <div className={styles.revenueHead}>
        <div>
          <h2 id="revenue-title" className={styles.eyebrow}>
            Revenue, {formatDay(period.firstDay)} – {formatDay(period.lastDay)}
            {granularity === "week" ? " (weekly)" : ""}
          </h2>
          <p className={styles.total}>{formatCurrency(total)}</p>
        </div>
        <ul className={styles.legend}>
          <li>
            <span className={styles.dot} style={{ background: "var(--accent-fill)" }} />
            Accommodation
          </li>
          <li>
            <span className={styles.dot} style={{ background: "var(--status-unconfirmed-fg)" }} />
            Extras
          </li>
        </ul>
      </div>

      <ResponsiveContainer height={260} width="100%">
        <AreaChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={false} minTickGap={24} dy={8} />
          <YAxis tickFormatter={(value: number) => axisMoney.format(value)} tick={tick} tickLine={false} axisLine={false} width={64} />
          <Tooltip
            formatter={(value) => formatCurrency(Number(value))}
            contentStyle={{ background: "var(--surface)", border: 0, borderRadius: 12, boxShadow: "var(--shadow-popover)" }}
            labelStyle={{ color: "var(--text)", fontWeight: 600 }}
            itemStyle={{ color: "var(--text)" }}
            cursor={{ stroke: "var(--line)" }}
          />
          <Area dataKey="room" name="Accommodation" type="monotone" stroke="var(--accent-fill)" strokeWidth={2.5} fill="var(--accent-fill)" fillOpacity={0.08} />
          <Area dataKey="extras" name="Extras" type="monotone" stroke="var(--status-unconfirmed-fg)" strokeWidth={2} strokeDasharray="4 4" fill="none" />
        </AreaChart>
      </ResponsiveContainer>
    </section>
  );
}

export default RevenueChart;
