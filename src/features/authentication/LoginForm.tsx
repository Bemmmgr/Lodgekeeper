import { useState, type FormEvent } from "react";
import Button from "../../ui/Button";
import Form from "../../ui/Form";
import Input from "../../ui/Input";
import FormRowVertical from "../../ui/FormRowVertical";
import { useLogin } from "./useLogin";
import SpinnerMini from "../../ui/SpinnerMini";
import { demoAccounts } from "./demoAccounts";
import styles from "./LoginForm.module.css";

const DEMO_ACCOUNTS = demoAccounts();

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { login, isLoading } = useLogin();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email || !password) return;

    login(
      { email, password },
      {
        onSettled: () => {
          setEmail("");
          setPassword("");
        },
      },
    );
  }

  return (
    <>
      <Form onSubmit={handleSubmit}>
        <FormRowVertical label="Email address">
          <Input
            type="email"
            id="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
          />
        </FormRowVertical>

        <FormRowVertical label="Password">
          <Input
            type="password"
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
          />
        </FormRowVertical>
        <FormRowVertical>
          <Button size="large" disabled={isLoading}>
            {!isLoading ? "Login" : <SpinnerMini />}
          </Button>
        </FormRowVertical>
      </Form>

      {DEMO_ACCOUNTS.length > 0 && (
        <section className={styles.demo} aria-labelledby="demo-heading">
          <h2 id="demo-heading" className={styles.demoTitle}>Explore the demo</h2>
          <p className={styles.demoText}>Sign in with a shared account. Changes are allowed, and the data resets every night.</p>
          <div className={styles.demoButtons}>
            {DEMO_ACCOUNTS.map((account) => (
              <Button
                key={account.role}
                type="button"
                variation="secondary"
                disabled={isLoading}
                onClick={() => login({ email: account.email, password: account.password })}
              >
                {account.label}
              </Button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default LoginForm;
