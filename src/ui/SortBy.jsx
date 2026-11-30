// client-side sorting cabins

import { useSearchParams } from "react-router-dom";
import Select from "./Select";

function SortBy({ options }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const sortBy = searchParams.get("sortBy") || "";

  function handleChange(e) {
    const nextSort = e.target.value;

    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("sortBy", nextSort);

    // Reset to page 1 when the sort order changes, so the requested range stays valid
    if (nextParams.get("page")) nextParams.set("page", "1");

    setSearchParams(nextParams);
  }

  return (
    <Select
      options={options}
      type="white"
      value={sortBy}
      onChange={handleChange}
    />
  );
}

export default SortBy;
