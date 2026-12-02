import Spinner from "../../ui/Spinner";
import ButtonText from "../../ui/ButtonText";
import BookingDataBox from "./BookingDataBox";
import BookingStatus from "./BookingStatus";
import BookingDetailActions from "./BookingDetailActions";
import BookingQueryError from "./BookingQueryError";
import { useBooking } from "./useBooking";
import { useMoveBack } from "../../hooks/useMoveBack";
import styles from "./BookingDetail.module.css";

function BookingDetail() {
  const { booking, isLoading, isError, error, isFetching, refetch } = useBooking();
  const moveBack = useMoveBack();

  if (isLoading) return <Spinner role="status" aria-label="Loading booking" />;
  if (isError || !booking)
    return (
      <>
        <BookingQueryError error={error} onRetry={() => void refetch()} isRetrying={isFetching} />
        <ButtonText onClick={moveBack}>&larr; Back</ButtonText>
      </>
    );

  return (
    <>
      <ButtonText className={styles.back} onClick={moveBack}>
        &larr; Back
      </ButtonText>
      <div className={styles.header}>
        <h1 className={styles.title}>Booking #{booking.id}</h1>
        <BookingStatus status={booking.status} />
      </div>
      <BookingDataBox booking={booking} />
      <BookingDetailActions booking={booking} />
    </>
  );
}

export default BookingDetail;
