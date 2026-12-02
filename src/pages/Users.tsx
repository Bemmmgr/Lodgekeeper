import Heading from "../ui/Heading";
import Row from "../ui/Row";
import StaffManager from "../features/staff/StaffManager";

function Users() {
  return (
    <Row>
      <Heading as="h1">Staff</Heading>
      <StaffManager />
    </Row>
  );
}

export default Users;
