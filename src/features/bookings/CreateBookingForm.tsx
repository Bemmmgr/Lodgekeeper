import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import styled from "styled-components";
import Button from "../../ui/Button";
import Checkbox from "../../ui/Checkbox";
import Form from "../../ui/Form";
import FormRow from "../../ui/FormRow";
import Heading from "../../ui/Heading";
import Input from "../../ui/Input";
import Select from "../../ui/Select";
import Spinner from "../../ui/Spinner";
import Textarea from "../../ui/Textarea";
import { useCabins } from "../cabins/useCabins";
import { useSettings } from "../settings/useSettings";
import { useCreateBooking } from "./useCreateBooking";
import {
  bookableCabins,
  buildBookingCommand,
  checkStay,
  parseStayRules,
  priceStay,
  stayIssueMessage,
  type StayInput,
} from "./newBooking";
import { BookingWriteError, getBookedRanges, searchGuests, type GuestOption } from "../../services/apiBookingWrites";
import { COUNTRIES, findCountry } from "../../utils/countries";
import { dayNumber, dayToDateInput, dayToTimestamp } from "../../utils/days";
import { formatCurrency } from "../../utils/helpers";

type Step = "stay" | "guest" | "review";
const STEPS: Step[] = ["stay", "guest", "review"];
const STEP_TITLES: Record<Step, string> = { stay: "Stay", guest: "Guest", review: "Review" };

interface NewGuestDraft {
  fullName: string;
  email: string;
  nationality: string;
  nationalID: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const StepLabel = styled.p`
  font-size: 1.4rem;
  color: var(--color-grey-500);
`;
const Issues = styled.ul`
  color: var(--color-red-700);
  font-size: 1.4rem;
  list-style: none;
  padding: 1.2rem 0;
`;
const Summary = styled.dl`
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 0.8rem 2.4rem;
  padding: 1.2rem 0;
  & dt { color: var(--color-grey-500); }
`;
const GuestList = styled.ul`
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;
const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 1.2rem;
  padding-top: 1.2rem;
`;

function useDebounced<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

function guestIssues(mode: "existing" | "new", selected: GuestOption | null, draft: NewGuestDraft): string[] {
  if (mode === "existing") return selected ? [] : ["Choose a guest, or add a new one."];
  const issues: string[] = [];
  if (!draft.fullName.trim()) issues.push("Enter the guest's full name.");
  if (!EMAIL.test(draft.email.trim())) issues.push("Enter a valid email address.");
  if (!findCountry(draft.nationality)) issues.push("Choose a nationality.");
  return issues;
}

function CreateBookingForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { cabins: cabinRows, isLoading: loadingCabins } = useCabins();
  const { data: settings, isLoading: loadingSettings } = useSettings();
  const { createBooking, isCreating, error: saveError, reset: resetSave } = useCreateBooking();

  const today = dayNumber(new Date());
  const rules = useMemo(() => parseStayRules(settings), [settings]);
  const cabins = useMemo(() => bookableCabins(cabinRows ?? []), [cabinRows]);

  const [step, setStep] = useState<Step>("stay");
  // The calendar links here with ?cabin=<id>&start=<YYYY-MM-DD>
  const [stay, setStay] = useState<StayInput>(() => {
    const cabinParam = Number(searchParams.get("cabin"));
    const startParam = searchParams.get("start") ?? "";
    const start = /^\d{4}-\d{2}-\d{2}$/.test(startParam) && dayNumber(startParam) >= today ? dayNumber(startParam) : today;
    return {
      cabinId: Number.isInteger(cabinParam) && cabinParam > 0 ? cabinParam : null,
      startDate: dayToDateInput(start),
      endDate: dayToDateInput(start + 2),
      numGuests: 1,
    };
  });
  const [guestMode, setGuestMode] = useState<"existing" | "new">("existing");
  const [search, setSearch] = useState("");
  const [selectedGuest, setSelectedGuest] = useState<GuestOption | null>(null);
  const [draft, setDraft] = useState<NewGuestDraft>({ fullName: "", email: "", nationality: "NL", nationalID: "" });
  const [hasBreakfast, setHasBreakfast] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const [observations, setObservations] = useState("");
  const [showGuestIssues, setShowGuestIssues] = useState(false);

  const cabin = cabins.find((c) => c.id === stay.cabinId);
  const datesValid = /^\d{4}-\d{2}-\d{2}$/.test(stay.startDate) && /^\d{4}-\d{2}-\d{2}$/.test(stay.endDate)
    && dayNumber(stay.endDate) > dayNumber(stay.startDate);

  const booked = useQuery({
    queryKey: ["booked-ranges", stay.cabinId, stay.startDate, stay.endDate],
    queryFn: () =>
      getBookedRanges(stay.cabinId as number, dayToTimestamp(dayNumber(stay.startDate)), dayToTimestamp(dayNumber(stay.endDate))),
    enabled: stay.cabinId !== null && datesValid,
  });

  const term = useDebounced(search.trim());
  const guests = useQuery({
    queryKey: ["guest-search", term],
    queryFn: () => searchGuests(term),
    enabled: guestMode === "existing" && term.length >= 2,
  });

  if (loadingCabins || loadingSettings) return <Spinner />;
  if (!rules) return <p role="alert">Booking rules are missing. Complete the settings first.</p>;

  const stayCheck = checkStay(stay, { cabin, rules, booked: booked.data ?? [], today: new Date() });
  const checkingAvailability = booked.isFetching;
  const availabilityFailed = booked.isError;
  const stayReady = stayCheck.issues.length === 0 && !checkingAvailability && !availabilityFailed && booked.isSuccess;
  const currentGuestIssues = guestIssues(guestMode, selectedGuest, draft);
  const price = cabin ? priceStay(cabin, rules, stayCheck.nights, stay.numGuests, hasBreakfast) : null;
  const overlapFromServer = saveError instanceof BookingWriteError && saveError.code === "overlap";

  function updateStay(change: Partial<StayInput>) {
    setStay((current) => ({ ...current, ...change }));
    resetSave();
  }

  function next(event: FormEvent) {
    event.preventDefault();
    if (step === "stay" && stayReady) setStep("guest");
    if (step === "guest") {
      if (currentGuestIssues.length) setShowGuestIssues(true);
      else setStep("review");
    }
  }

  function submit() {
    if (!cabin || !stayReady || currentGuestIssues.length) return;
    const command = buildBookingCommand({ stay, cabin, rules: rules!, guestId: 0, hasBreakfast, isPaid, observations });
    const { guestId: _placeholder, ...booking } = command;
    const country = findCountry(draft.nationality)!;
    const guest =
      guestMode === "existing" && selectedGuest
        ? { id: selectedGuest.id }
        : {
            new: {
              fullName: draft.fullName.trim(),
              email: draft.email.trim(),
              nationality: country.name,
              countryFlag: country.flag,
              nationalID: draft.nationalID.trim(),
            },
          };
    createBooking(
      { guest, booking },
      {
        onSuccess: (id) => navigate(`/bookings/${id}`),
        onError: (error) => {
          if (error instanceof BookingWriteError && error.code === "overlap") {
            setStep("stay");
            void booked.refetch();
          }
        },
      },
    );
  }

  const stepIndex = STEPS.indexOf(step);

  return (
    <Form onSubmit={next} aria-label="New booking">
      <StepLabel>
        Step {stepIndex + 1} of {STEPS.length}: {STEP_TITLES[step]}
      </StepLabel>

      {step === "stay" && (
        <>
          <FormRow label="Cabin">
            <Select
              id="cabin"
              type="white"
              value={stay.cabinId ?? ""}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                updateStay({ cabinId: e.target.value ? Number(e.target.value) : null })
              }
              options={[
                { value: "", label: "Choose a cabin" },
                ...cabins.map((c) => ({
                  value: c.id,
                  label: `${c.name} · up to ${c.maxCapacity} guests · ${formatCurrency(c.regularPrice - c.discount)}/night`,
                })),
              ]}
            />
          </FormRow>
          <FormRow label="Check-in">
            <Input id="startDate" type="date" min={dayToDateInput(today)} value={stay.startDate}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateStay({ startDate: e.target.value })} />
          </FormRow>
          <FormRow label="Check-out">
            <Input id="endDate" type="date" min={stay.startDate} value={stay.endDate}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateStay({ endDate: e.target.value })} />
          </FormRow>
          <FormRow label="Guests">
            <Input id="numGuests" type="number" min={1} max={stayCheck.maxGuests} value={stay.numGuests}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateStay({ numGuests: e.target.valueAsNumber || 0 })} />
          </FormRow>

          <div aria-live="polite">
            {overlapFromServer && <Issues><li>{saveError.message}. Choose other dates.</li></Issues>}
            {stayCheck.issues.length > 0 && (
              <Issues>
                {stayCheck.issues.map((issue) => (
                  <li key={issue}>{stayIssueMessage(issue, rules, stayCheck.maxGuests)}</li>
                ))}
              </Issues>
            )}
            {availabilityFailed && <Issues><li>Availability could not be checked. Try again.</li></Issues>}
            {stayReady && (
              <StepLabel>
                Available · {stayCheck.nights} nights · {formatCurrency(price!.cabinPrice)}
              </StepLabel>
            )}
          </div>
        </>
      )}

      {step === "guest" && (
        <>
          <Actions style={{ justifyContent: "flex-start", paddingTop: 0 }}>
            <Button type="button" size="small" variation={guestMode === "existing" ? "primary" : "secondary"}
              onClick={() => { setGuestMode("existing"); setShowGuestIssues(false); }}>
              Existing guest
            </Button>
            <Button type="button" size="small" variation={guestMode === "new" ? "primary" : "secondary"}
              onClick={() => { setGuestMode("new"); setShowGuestIssues(false); }}>
              New guest
            </Button>
          </Actions>

          {guestMode === "existing" ? (
            <>
              <FormRow label="Search by name or email">
                <Input id="guestSearch" type="search" value={search} autoComplete="off"
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)} />
              </FormRow>
              {selectedGuest && <StepLabel>Selected: {selectedGuest.fullName} · {selectedGuest.email}</StepLabel>}
              <GuestList aria-label="Matching guests">
                {(guests.data ?? []).map((guest) => (
                  <li key={guest.id}>
                    <Button type="button" size="small" variation="secondary"
                      aria-pressed={selectedGuest?.id === guest.id}
                      onClick={() => { setSelectedGuest(guest); setShowGuestIssues(false); }}>
                      {guest.fullName} · {guest.email} · {guest.nationality}
                    </Button>
                  </li>
                ))}
              </GuestList>
              {guests.isSuccess && term.length >= 2 && guests.data.length === 0 && <StepLabel>No matching guests.</StepLabel>}
            </>
          ) : (
            <>
              <FormRow label="Full name">
                <Input id="fullName" value={draft.fullName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDraft({ ...draft, fullName: e.target.value })} />
              </FormRow>
              <FormRow label="Email">
                <Input id="email" type="email" value={draft.email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDraft({ ...draft, email: e.target.value })} />
              </FormRow>
              <FormRow label="Nationality">
                <Select id="nationality" type="white" value={draft.nationality}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setDraft({ ...draft, nationality: e.target.value })}
                  options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))} />
              </FormRow>
              <FormRow label="National ID (optional)">
                <Input id="nationalID" value={draft.nationalID}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDraft({ ...draft, nationalID: e.target.value })} />
              </FormRow>
            </>
          )}
          {showGuestIssues && currentGuestIssues.length > 0 && (
            <Issues role="alert">{currentGuestIssues.map((issue) => <li key={issue}>{issue}</li>)}</Issues>
          )}
        </>
      )}

      {step === "review" && cabin && price && (
        <>
          <Heading as="h3">Review</Heading>
          <Summary>
            <dt>Cabin</dt><dd>{cabin.name}</dd>
            <dt>Dates</dt><dd>{stay.startDate} to {stay.endDate} ({stayCheck.nights} nights)</dd>
            <dt>Guests</dt><dd>{stay.numGuests}</dd>
            <dt>Guest</dt>
            <dd>{guestMode === "existing" ? selectedGuest?.fullName : `${draft.fullName.trim()} (new)`}</dd>
            <dt>Accommodation</dt><dd>{formatCurrency(price.cabinPrice)}</dd>
            <dt>Breakfast</dt><dd>{formatCurrency(price.extrasPrice)}</dd>
            <dt>Total</dt><dd><strong>{formatCurrency(price.totalPrice)}</strong></dd>
          </Summary>
          <Checkbox id="breakfast" checked={hasBreakfast} onChange={() => setHasBreakfast((v) => !v)}>
            Add breakfast ({formatCurrency(rules.breakfastPrice)} per guest per night)
          </Checkbox>
          <Checkbox id="paid" checked={isPaid} onChange={() => setIsPaid((v) => !v)}>
            Paid in advance
          </Checkbox>
          <FormRow label="Notes">
            <Textarea id="observations" value={observations}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setObservations(e.target.value)} />
          </FormRow>
          {saveError && !overlapFromServer && <Issues role="alert"><li>{saveError.message}</li></Issues>}
        </>
      )}

      <Actions>
        {step === "stay" ? (
          <Button type="button" variation="secondary" onClick={() => navigate("/bookings")}>Cancel</Button>
        ) : (
          <Button type="button" variation="secondary" disabled={isCreating}
            onClick={() => setStep(STEPS[stepIndex - 1])}>
            Back
          </Button>
        )}
        {step === "review" ? (
          <Button type="button" disabled={isCreating} onClick={submit}>
            {isCreating ? "Creating…" : "Create booking"}
          </Button>
        ) : (
          <Button type="submit" disabled={step === "stay" && !stayReady}>Next</Button>
        )}
      </Actions>
    </Form>
  );
}

export default CreateBookingForm;
