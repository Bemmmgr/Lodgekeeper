import Row from "../ui/Row";
import Heading from "../ui/Heading";
import UpdateUserDataForm from "../features/authentication/UpdateUserDataForm";
import UpdatePasswordForm from "../features/authentication/UpdatePasswordForm";

function Account() {
  return (
    <>
      <Heading as="h1">Account</Heading>

      <Row>
        <Heading as="h2">Your details</Heading>
        <UpdateUserDataForm />
      </Row>

      <Row>
        <Heading as="h2">Password</Heading>
        <UpdatePasswordForm />
      </Row>
    </>
  );
}

export default Account;
