import Filter from "../../ui/Filter";
import TableOperations from "../../ui/TableOperations";

// Client side filtering, filtering cabins
function CabinTableOperations() {
  return (
    <TableOperations>
      <Filter
        filterField="discount"
        options={[
          { value: "all", label: "All" },
          { value: "with-discount", label: "With discount" },
          { value: "no-discount", label: "No discount" },
        ]}
      />
    </TableOperations>
  );
}

export default CabinTableOperations;
