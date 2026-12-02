import Row from "../ui/Row";
import Heading from "../ui/Heading";
import CabinTable from "../features/cabins/CabinTable";
import AddCabin from "../features/cabins/AddCabin";
import CabinTableOperations from "../features/cabins/CabinTableOperations";
import { useIsAdmin } from "../features/staff/staffContext";
// import { useEffect } from "react";
// import { getCabins } from "../services/apiCabins";

function Cabins() {
  const isAdmin = useIsAdmin();
  /* manually fetching data
  useEffect(function () {
    getCabins().then((data) => console.log(data));
  }, []);
  */
  // const [showForm, setShowForm] = useState(false);

  return (
    <>
      <Row type="horizontal">
        <Heading as="h1">All cabins</Heading>
        <CabinTableOperations />
      </Row>

      <Row>
        <CabinTable />
        {isAdmin && <AddCabin />}

        {/* introduce pre-created form - 27008 */}
        {/* <Button onClick={() => setShowForm((show) => !show)}>
          Add new cabin
        </Button>
        {showForm && <CreateCabinForm />} */}
      </Row>
    </>
  );
}

export default Cabins;
