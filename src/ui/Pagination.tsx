import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import { useSearchParams } from "react-router-dom";
import Button from "./Button";
import { PAGE_SIZE } from "../utils/constants";
import styles from "./Pagination.module.css";

function Pagination({ count, currentPage }: { count: number; currentPage: number }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageCount = Math.ceil(count / PAGE_SIZE);

  function goTo(page: number) {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(page));
    setSearchParams(next);
  }

  if (pageCount <= 1) return null;

  const first = (currentPage - 1) * PAGE_SIZE + 1;
  const last = currentPage === pageCount ? count : currentPage * PAGE_SIZE;

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      <p className={styles.range}>
        {first}–{last} of {count}
      </p>
      <div className={styles.buttons}>
        <Button variation="ghost" size="small" onClick={() => goTo(Math.max(1, currentPage - 1))} disabled={currentPage <= 1}>
          <HiChevronLeft aria-hidden="true" />
          Previous
        </Button>
        <Button variation="ghost" size="small" onClick={() => goTo(Math.min(pageCount, currentPage + 1))} disabled={currentPage >= pageCount}>
          Next
          <HiChevronRight aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}

export default Pagination;
