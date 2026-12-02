import Heading from "../ui/Heading";
import Row from "../ui/Row";
import OccupancyCalendar from "../features/calendar/OccupancyCalendar";

function Calendar() {
  return (
    <Row>
      <Heading as="h1">Calendar</Heading>
      <OccupancyCalendar />
    </Row>
  );
}

export default Calendar;
