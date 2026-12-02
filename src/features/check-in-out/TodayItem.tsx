import styled from "styled-components";
import Tag from "../../ui/Tag";
import { Flag } from "../../ui/Flag";
import { LinkButton } from "../../ui/Button";
import type { TodayActivity } from "../../services/apiBookings";
import CheckoutButton from "./CheckoutButton";

const StyledTodayItem = styled.li`
  display: grid;
  grid-template-columns: 9rem 2rem 1fr 7rem 9rem;
  gap: 1.2rem;
  align-items: center;

  font-size: 1.4rem;
  padding: 0.8rem 0;
  border-bottom: 1px solid var(--color-grey-100);

  &:first-child {
    border-top: 1px solid var(--color-grey-100);
  }
`;

const Guest = styled.div`
  font-weight: 500;
`;

function TodayItem({ activity }: { activity: TodayActivity }) {
  const { id, status, guest, numNights } = activity;

  return (
    <StyledTodayItem>
      {status === "unconfirmed" && <Tag type="green">Arriving</Tag>}
      {status === "checked-in" && <Tag type="blue">Departing</Tag>}

      {guest?.countryFlag ? <Flag src={guest.countryFlag} alt={`Flag of ${guest.nationality ?? "the guest's country"}`} /> : <span />}
      <Guest>{guest?.fullName ?? "Unknown guest"}</Guest>
      <div>{numNights ?? "?"} nights</div>

      {status === "unconfirmed" && (
        <LinkButton size="small" variation="primary" to={`/checkin/${id}`}>
          Check in
        </LinkButton>
      )}
      {status === "checked-in" && <CheckoutButton bookingId={id} />}
    </StyledTodayItem>
  );
}

export default TodayItem;
