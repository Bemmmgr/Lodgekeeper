import Table from "../../ui/Table";
import Menus from "../../ui/Menus";
import Empty from "../../ui/Empty";
import BookingRow from "./BookingRow";

import { useBookings } from "./useBookings";
import Spinner from "../../ui/Spinner";
import Pagination from "../../ui/Pagination";
import BookingQueryError from "./BookingQueryError";
import type { BookingListItem } from "./bookingTypes";
import styles from "./Bookings.module.css";

function BookingTable() {
  const { bookings, isLoading, count, page, isError, error, isFetching, refetch } = useBookings();

  if (isLoading) return <Spinner role="status" aria-label="Loading bookings" />;
  const queryError = (
    <BookingQueryError error={error} onRetry={() => void refetch()}
      isRetrying={isFetching} hasCachedData={bookings !== undefined} />
  );
  if (!bookings || count === undefined) return queryError;

  return (
    <>
    {isError && queryError}
    {!bookings.length ? <Empty resourceName="bookings" /> : (
    <Menus>
      <Table columns="72px minmax(0, 2fr) minmax(0, 2fr) 128px 104px 36px">
        <Table.Header>
          <div role="columnheader">Cabin</div>
          <div role="columnheader">Guest</div>
          <div role="columnheader">Stay</div>
          <div role="columnheader">Status</div>
          <div role="columnheader" className={styles.end}>Amount</div>
          <div role="columnheader">
            <span className="sr-only">Actions</span>
          </div>
        </Table.Header>

        <Table.Body
          data={bookings}
          render={(booking: BookingListItem) => (
            <BookingRow key={booking.id} booking={booking} readOnly={isError} />
          )}
        />

        <Table.Footer>
          <Pagination count={count} currentPage={page} />
        </Table.Footer>
      </Table>
    </Menus>
    )}
    </>
  );
}

export default BookingTable;
