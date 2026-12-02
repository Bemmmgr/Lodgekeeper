import Heading from "../ui/Heading";
import Row from "../ui/Row";
import CreateBookingForm from "../features/bookings/CreateBookingForm";

function NewBooking() {
  return (
    <Row>
      <Heading as="h1">New booking</Heading>
      <CreateBookingForm />
    </Row>
  );
}

export default NewBooking;
