import Row from "../ui/Row";
import NarrowPage from "../ui/NarrowPage";
import { useIsDemo } from "../features/staff/staffContext";
import styles from "../features/settings/Settings.module.css";
import Heading from "../ui/Heading";
import UpdateUserDataForm from "../features/authentication/UpdateUserDataForm";
import UpdatePasswordForm from "../features/authentication/UpdatePasswordForm";

function Account() {
  const isDemo = useIsDemo();

  return (
    <NarrowPage>
      <Heading as="h1">Account</Heading>

      <Row>
        <Heading as="h2">Your details</Heading>
        <UpdateUserDataForm />
      </Row>

      <Row>
        <Heading as="h2">Password</Heading>
        {isDemo ? (
          <p className={styles.lead}>Password changes are turned off for the shared demo accounts.</p>
        ) : (
          <UpdatePasswordForm />
        )}
      </Row>
    </NarrowPage>
  );
}

export default Account;
