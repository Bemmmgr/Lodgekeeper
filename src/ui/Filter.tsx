import { useSearchParams } from "react-router-dom";
import styles from "./Filter.module.css";

interface FilterProps {
  /** URL parameter the filter is stored in */
  filterField: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
  /** Accessible name for the group of options */
  label?: string;
}

function Filter({ filterField, options, defaultValue = options[0]?.value ?? "", label = "Filter" }: FilterProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentFilter = searchParams.get(filterField) || defaultValue;

  function handleClick(value: string) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set(filterField, value);
    // Back to page 1, so the requested range stays valid
    if (nextParams.get("page")) nextParams.set("page", "1");
    setSearchParams(nextParams);
  }

  return (
    <div className={styles.filter} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          type="button"
          key={option.value}
          className={styles.option}
          aria-pressed={option.value === currentFilter}
          onClick={() => handleClick(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default Filter;
