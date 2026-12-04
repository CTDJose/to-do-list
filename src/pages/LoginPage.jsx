//LoginPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { useAuth } from '../contexts/AuthContext';

function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isLoggingOn, setIsLoggingOn] = useState(false);
  // Get intended destination from location state, default to /todos
  const from = location.state?.from?.pathname || '/todos';

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Handle login form submission
  async function handleSubmit(e) {
    e.preventDefault();
    setIsLoggingOn(true);
    setAuthError("");
    try {
    
    const result = await login(email, password);
    if (!result.success) {
                setAuthError(result.error);
            }
        } catch (error) {
            setAuthError(`Error: ${error.message}`);
        } finally {
            setIsLoggingOn(false);
        }
    }
  
 return (
        <form onSubmit={handleSubmit}>
            {authError && <p>{authError}</p>}

            <label htmlFor="emailID">Email
                <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    id="emailID"
                />
            </label>

            <label htmlFor="passwordID">Password
                <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    id="passwordID"
                />
            </label>

            <button type="submit" disabled={isLoggingOn}>
                {isLoggingOn ? "Logging in..." : "Log On"}
            </button>
        </form>
    )
}
export default LoginPage