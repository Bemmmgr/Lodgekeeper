import Filter from "../../ui/Filter";
import SortBy from "../../ui/SortBy";
import TableOperations from "../../ui/TableOperations";

function CabinTableOperations() {
  return (
    <TableOperations>
      <Filter
        filterField="discount"
        label="Discount"
        options={[
          { value: "all", label: "All" },
          { value: "with-discount", label: "With discount" },
          { value: "no-discount", label: "No discount" },
        ]}
      />

      <SortBy
        options={[
          { value: "name-asc", label: "Name, A to Z" },
          { value: "name-desc", label: "Name, Z to A" },
          { value: "regularPrice-asc", label: "Price, low first" },
          { value: "regularPrice-desc", label: "Price, high first" },
          { value: "maxCapacity-asc", label: "Capacity, low first" },
          {
            value: "maxCapacity-desc",
            label: "Capacity, high first",
          },
        ]}
      />
    </TableOperations>
  );
}

export default CabinTableOperations;
