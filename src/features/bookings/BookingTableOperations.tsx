import SortBy from "../../ui/SortBy";
import Filter from "../../ui/Filter";
import TableOperations from "../../ui/TableOperations";

function BookingTableOperations() {
  return (
    <TableOperations>
      <Filter
        filterField="status"
        label="Status"
        options={[
          { value: "all", label: "All" },
          { value: "unconfirmed", label: "Unconfirmed" },
          { value: "checked-in", label: "Checked in" },
          { value: "checked-out", label: "Checked out" },
        ]}
      />
      <SortBy
        options={[
          { value: "startDate-desc", label: "Date, recent first" },
          { value: "startDate-asc", label: "Date, earliest first" },
          { value: "totalPrice-desc", label: "Amount, high first" },
          { value: "totalPrice-asc", label: "Amount, low first" },
        ]}
      />
    </TableOperations>
  );
}

export default BookingTableOperations;
