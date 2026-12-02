import ButtonGroup from "../../ui/ButtonGroup";
import Button from "../../ui/Button";
import ButtonText from "../../ui/ButtonText";
import Spinner from "../../ui/Spinner";
import Checkbox from "../../ui/Checkbox";
import BookingDataBox from "../../features/bookings/BookingDataBox";

import { useMoveBack } from "../../hooks/useMoveBack";
import { useBooking } from "../bookings/useBooking";
import { useEffect, useState } from "react";
import { formatCurrency } from "../../utils/helpers";
import { useCheckin } from "./useCheckin";
import { useSettings } from "../settings/useSettings";
import BookingQueryError from "../bookings/BookingQueryError";
import styles from "../bookings/BookingDetail.module.css";

function CheckinBooking() {
  const [confirmPaid, setConfirmPaid] = useState(false);
  const [addBreakfast, setAddBreakfast] = useState(false);
  const { booking, isLoading, isError, error, isFetching, refetch } = useBooking();
  const { data: settings, isLoading: isLoadingSettings } = useSettings();

  useEffect(() => setConfirmPaid(booking?.isPaid ?? false), [booking]);
  useEffect(() => setAddBreakfast(false), [booking?.id]);

  const moveBack = useMoveBack();
  const { checkin, isCheckingIn } = useCheckin();

  if (isLoading || isLoadingSettings) return <Spinner />;
  if (isError || !booking)
    return (
      <>
        <BookingQueryError error={error} onRetry={() => void refetch()} isRetrying={isFetching} />
        <ButtonText onClick={moveBack}>&larr; Back</ButtonText>
      </>
    );

  const {
    id: bookingId,
    guests,
    totalPrice,
    numGuests,
    hasBreakfast,
    numNights,
  } = booking;

  // A nullable read model is not a valid payment/check-in command.
  const canCheckIn =
    booking.status === "unconfirmed" &&
    guests !== null && booking.cabins !== null &&
    totalPrice !== null && totalPrice >= 0 &&
    numGuests !== null && numGuests > 0 &&
    numNights !== null && numNights > 0 &&
    hasBreakfast !== null && booking.isPaid !== null &&
    (hasBreakfast || (
      typeof settings?.breakfastPrice === "number" &&
      Number.isFinite(settings.breakfastPrice) && settings.breakfastPrice >= 0
    ));
  if (!canCheckIn)
    return (
      <>
        <BookingDataBox booking={booking} />
        <p role="alert">Booking status or payment data does not allow check-in.</p>
        <ButtonText onClick={moveBack}>&larr; Back</ButtonText>
      </>
    );

  // canCheckIn guarantees a breakfast price whenever breakfast is not yet included
  const optionalBreakfastPrice = hasBreakfast ? 0 : (settings?.breakfastPrice ?? 0) * numNights * numGuests;
  const bookingTotal = totalPrice;

  function handleCheckin() {
    if (!confirmPaid) return;

    if (addBreakfast) {
      checkin({
        bookingId,
        breakfast: {
          hasBreakfast: true,
          extrasPrice: optionalBreakfastPrice,
          totalPrice: bookingTotal + optionalBreakfastPrice,
        },
      });
    } else {
      checkin({ bookingId });
    }
  }

  return (
    <>
      <ButtonText className={styles.back} onClick={moveBack}>
        &larr; Back
      </ButtonText>
      <h1 className={styles.title}>Check in booking #{bookingId}</h1>

      <BookingDataBox booking={booking} />

      {!hasBreakfast && (
        <div className={styles.option}>
          <Checkbox
            checked={addBreakfast}
            onChange={() => {
              setAddBreakfast((add) => !add);
              setConfirmPaid(false);
            }}
            id="breakfast"
          >
            Want to add breakfast for {formatCurrency(optionalBreakfastPrice)}?
          </Checkbox>
        </div>
      )}

      <div className={styles.option}>
        <Checkbox
          checked={confirmPaid}
          onChange={() => setConfirmPaid((confirm) => !confirm)}
          disabled={confirmPaid || isCheckingIn}
          id="confirm"
        >
          I confirm that {guests.fullName ?? "this guest"} has paid the total amount of{" "}
          {!addBreakfast
            ? formatCurrency(totalPrice)
            : `${formatCurrency(totalPrice + optionalBreakfastPrice)} (${formatCurrency(totalPrice)} + ${formatCurrency(optionalBreakfastPrice)})`}
        </Checkbox>
      </div>

      <ButtonGroup>
        <Button onClick={handleCheckin} disabled={!confirmPaid || isCheckingIn}>
          Check in booking #{bookingId}
        </Button>
      </ButtonGroup>
    </>
  );
}

export default CheckinBooking;
