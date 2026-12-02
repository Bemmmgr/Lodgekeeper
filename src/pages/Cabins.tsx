import Row from "../ui/Row";
import Heading from "../ui/Heading";
import CabinTable from "../features/cabins/CabinTable";
import AddCabin from "../features/cabins/AddCabin";
import CabinTableOperations from "../features/cabins/CabinTableOperations";
import { useIsAdmin } from "../features/staff/staffContext";

function Cabins() {
  const isAdmin = useIsAdmin();

  return (
    <>
      <Row type="horizontal">
        <Heading as="h1">All cabins</Heading>
        <CabinTableOperations />
      </Row>

      <Row>
        <CabinTable />
        {isAdmin && <AddCabin />}
      </Row>
    </>
  );
}

export default Cabins;
