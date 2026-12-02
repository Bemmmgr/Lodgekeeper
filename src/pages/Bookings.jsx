import { Link } from "react-router-dom";
import Row from "../ui/Row";
import Button from "../ui/Button";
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
        <Button as={Link} to="/bookings/new">
          New booking
        </Button>
      </div>
    </>
  );
}

export default Bookings;
