import type { ChangeEvent } from "react";
import { useSearchParams } from "react-router-dom";
import Select, { type SelectOption } from "./Select";

/** Sort order select backed by the `sortBy` URL parameter. */
function SortBy({ options }: { options: SelectOption[] }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const sortBy = searchParams.get("sortBy") || "";

  function handleChange(e: ChangeEvent<HTMLSelectElement>) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("sortBy", e.target.value);
    // Reset to page 1 when the sort order changes, so the requested range stays valid
    if (nextParams.get("page")) nextParams.set("page", "1");
    setSearchParams(nextParams);
  }

  return <Select options={options} type="white" value={sortBy} onChange={handleChange} aria-label="Sort by" />;
}

export default SortBy;
