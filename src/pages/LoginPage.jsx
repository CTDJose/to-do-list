import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import styles from '../Login.module.css';

function LoginPage() {
  const { login, isAuthenticated } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");
  const [isLoggingOn, setIsLoggingOn] = useState(false);

  const from = location.state?.from?.pathname || '/todos';

  // Redirect authenticated users.
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Handle login submission.
  async function handleSubmit(event) {
    event.preventDefault();

    if (isLoggingOn) return;

    setAuthError("");

    const validationErrors = {};

    const cleanEmail = email.trim();

    // Validate email.
    if (!cleanEmail) {
      validationErrors.email = "Email is required.";
    } else if (cleanEmail.length > 254) {
      validationErrors.email =
        "Email cannot exceed 254 characters.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      validationErrors.email =
        "Please enter a valid email address.";
    }

    // Validate password.
    if (!password) {
      validationErrors.password =
        "Password is required.";
    } else if (password.length > 128) {
      validationErrors.password =
        "Password cannot exceed 128 characters.";
    }

    setErrors(validationErrors);

    // Stop submission if validation fails.
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsLoggingOn(true);

    try {
      const result = await login(cleanEmail, password);

      if (!result.success) {
        setAuthError(
          result.error ||
          "Unable to log in. Please check your credentials and try again."
        );
      }

    } catch {
      setAuthError(
        "Unable to log in. Please try again later."
      );

    } finally {
      setIsLoggingOn(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={styles.loginArea}
      noValidate
    >

      {authError && (
        <p
          role="alert"
          
        >
          {authError}
        </p>
      )}

      <label
        htmlFor="emailID"
        className={styles.loginLabelArea}
      >
        Email:

        <input
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);

            setErrors((previous) => ({
              ...previous,
              email: "",
            }));

            setAuthError("");
          }}
          maxLength={254}
          autoComplete="username"
          required
          id="emailID"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={
            errors.email ? "email-error" : undefined
          }
        />

        {errors.email && (
          <span
            id="email-error"
            role="alert"
          >
            {errors.email}
          </span>
        )}
      </label>

      <label
        htmlFor="passwordID"
        className={styles.loginLabelArea}
      >
        Password:

        <input
          type="password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);

            setErrors((previous) => ({
              ...previous,
              password: "",
            }));

            setAuthError("");
          }}
          maxLength={128}
          autoComplete="current-password"
          required
          id="passwordID"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={
            errors.password ? "password-error" : undefined
          }
        />

        {errors.password && (
          <span
            id="password-error"
            role="alert"
          >
            {errors.password}
          </span>
        )}
      </label>

      <button
        type="submit"
        disabled={isLoggingOn}
        className={styles.loginButton}
      >
        {isLoggingOn ? "Logging in..." : "Log On"}
      </button>

    </form>
  );
}

export default LoginPage;
