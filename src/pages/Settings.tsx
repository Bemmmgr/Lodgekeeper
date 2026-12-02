import Heading from "../ui/Heading";
import NarrowPage from "../ui/NarrowPage";
import UpdateSettingsForm from "../features/settings/UpdateSettingsForm";
import styles from "../features/settings/Settings.module.css";

function Settings() {
  return (
    <NarrowPage>
      <div>
        <Heading as="h1">Settings</Heading>
        <p className={styles.lead}>Rules for new bookings. Each change saves when you leave the field.</p>
      </div>
      <UpdateSettingsForm />
    </NarrowPage>
  );
}

export default Settings;
