import type { FocusEvent } from "react";
import Form from "../../ui/Form";
import FormRow from "../../ui/FormRow";
import Input from "../../ui/Input";
import Spinner from "../../ui/Spinner";
import type { SettingField } from "../../services/apiSettings";
import { useSettings } from "./useSettings";
import { useUpdateSetting } from "./useUpdateSetting";

const FIELDS: { field: SettingField; id: string; label: string; hint: string; min: number; whole: boolean }[] = [
  { field: "minBookingLength", id: "min-nights", label: "Minimum stay", hint: "Nights per booking", min: 1, whole: true },
  { field: "maxBookingLength", id: "max-nights", label: "Maximum stay", hint: "Nights per booking", min: 1, whole: true },
  { field: "maxGuestsPerBooking", id: "max-guests", label: "Maximum guests", hint: "Per booking, up to the cabin's capacity", min: 1, whole: true },
  { field: "breakfastPrice", id: "breakfast-price", label: "Breakfast price", hint: "€ per guest per night", min: 0, whole: false },
];

function UpdateSettingsForm() {
  const { isLoading, data: settings } = useSettings();
  const { isUpdating, updateSetting } = useUpdateSetting();

  if (isLoading) return <Spinner />;
  if (!settings) return <p role="alert">Settings could not be loaded.</p>;

  // Saved when a field loses focus; empty, invalid or unchanged values are ignored
  function handleUpdate(e: FocusEvent<HTMLInputElement>, { field, min, whole }: (typeof FIELDS)[number]) {
    const value = e.target.valueAsNumber;
    if (!Number.isFinite(value) || value < min || (whole && !Number.isInteger(value))) return;
    if (value === settings?.[field]) return;
    updateSetting({ [field]: value });
  }

  return (
    <Form type="settings">
      {FIELDS.map((entry) => (
        <FormRow label={entry.label} hint={entry.hint} key={entry.field}>
          <Input
            type="number"
            id={entry.id}
            min={entry.min}
            step={entry.whole ? 1 : 0.01}
            disabled={isUpdating}
            defaultValue={settings[entry.field] ?? undefined}
            onBlur={(e) => handleUpdate(e, entry)}
          />
        </FormRow>
      ))}
    </Form>
  );
}

export default UpdateSettingsForm;
