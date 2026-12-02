import styled from "styled-components";
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import Heading from "../../ui/Heading";
import { useDarkMode } from "../../context/useDarkMode";
import type { StayRow } from "./dashboardMetrics";
import { stayLengthData } from "./stayLength";

const ChartBox = styled.div`
  /* Box */
  background-color: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: var(--border-radius-md);

  padding: 2.4rem 3.2rem;
  grid-column: 3 / span 2;

  & > *:first-child {
    margin-bottom: 1.6rem;
  }

  & .recharts-pie-label-text {
    font-weight: 600;
  }
`;

function DurationChart({ stays }: { stays: Pick<StayRow, "numNights">[] }) {
  const { isDarkMode } = useDarkMode();
  const data = stayLengthData(stays, isDarkMode);

  return (
    <ChartBox>
      <Heading as="h2">Length of stay (arrivals)</Heading>
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie data={data} nameKey="duration" dataKey="value" innerRadius={85} outerRadius={110} cx="40%" cy="50%" paddingAngle={3}>
            {data.map((entry) => (
              <Cell fill={entry.color} stroke={entry.color} key={entry.duration} />
            ))}
          </Pie>
          <Tooltip />
          <Legend verticalAlign="middle" align="right" wrapperStyle={{ width: "30%" }} layout="vertical" iconSize={15} iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
    </ChartBox>
  );
}

export default DurationChart;
