import Heading from "../ui/Heading";
import NarrowPage from "../ui/NarrowPage";
import StaffManager from "../features/staff/StaffManager";

function Users() {
  return (
    <NarrowPage>
      <Heading as="h1">Staff</Heading>
      <StaffManager />
    </NarrowPage>
  );
}

export default Users;
