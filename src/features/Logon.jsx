import { useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";

const MAX_EMAIL_LENGTH = 254;
const MAX_PASSWORD_LENGTH = 128;

function validateLogin(email, password) {
  const errors = {};

  const cleanEmail = email.trim();

  if (!cleanEmail) {
    errors.email = "Email is required.";
  } else if (cleanEmail.length > MAX_EMAIL_LENGTH) {
    errors.email = "Email cannot exceed 254 characters.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length > MAX_PASSWORD_LENGTH) {
    errors.password = "Password cannot exceed 128 characters.";
  }

  return errors;
}

function Logon() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");
  const [isLoggingOn, setIsLoggingOn] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (isLoggingOn) return;

    setAuthError("");

    const validationErrors = validateLogin(email, password);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsLoggingOn(true);

    try {
      const result = await login(email.trim(), password);

      if (!result.success) {
        setAuthError(
          result.error || "Unable to log in. Please check your credentials."
        );
      }
    } catch {
      setAuthError("Unable to log in. Please try again.");
    } finally {
      setIsLoggingOn(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2>Log On</h2>

      {authError && (
        <p role="alert" style={{ color: "red" }}>
          {authError}
        </p>
      )}

      <div>
        <label htmlFor="emailID">
          Email
        </label>

        <input
          type="email"
          id="emailID"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setErrors((previous) => ({
              ...previous,
              email: "",
            }));
            setAuthError("");
          }}
          maxLength={MAX_EMAIL_LENGTH}
          autoComplete="username"
          required
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
        />

        {errors.email && (
          <p id="email-error" role="alert" style={{ color: "red" }}>
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="passwordID">
          Password
        </label>

        <input
          type="password"
          id="passwordID"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setErrors((previous) => ({
              ...previous,
              password: "",
            }));
            setAuthError("");
          }}
          maxLength={MAX_PASSWORD_LENGTH}
          autoComplete="current-password"
          required
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
        />

        {errors.password && (
          <p id="password-error" role="alert" style={{ color: "red" }}>
            {errors.password}
          </p>
        )}
      </div>

      <button type="submit" disabled={isLoggingOn}>
        {isLoggingOn ? "Logging in..." : "Log On"}
      </button>
    </form>
  );
}

export default Logon;
