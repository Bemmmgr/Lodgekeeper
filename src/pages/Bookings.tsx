import Row from "../ui/Row";
import { LinkButton } from "../ui/Button";
import Heading from "../ui/Heading";
import BookingTable from "../features/bookings/BookingTable";
import BookingTableOperations from "../features/bookings/BookingTableOperations";

function Bookings() {
  return (
    <>
      <Row type="horizontal">
        <Heading as="h1">All bookings</Heading>
        <BookingTableOperations />
      </Row>

      <BookingTable />

      <div>
        <LinkButton to="/bookings/new">New booking</LinkButton>
      </div>
    </>
  );
}

export default Bookings;
