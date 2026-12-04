
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}

export function AuthProvider({ children }) {
  // Restore authentication information after a page refresh
  const [email, setEmail] = useState(
    () => sessionStorage.getItem('email') || ''
  );

  const [token, setToken] = useState(
    () => sessionStorage.getItem('csrfToken') || ''
  );

  const login = async (userEmail, password) => {
    try {
      const options = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userEmail,
          password,
        }),
        credentials: 'include',
      };

      const res = await fetch('/api/users/logon', options);
      const data = await res.json();

      if (res.status === 200 && data.email && data.csrfToken) {
        setEmail(data.email);
        setToken(data.csrfToken);

        sessionStorage.setItem('email', data.email);
        sessionStorage.setItem('csrfToken', data.csrfToken);

        return { success: true };
      }

      return {
        success: false,
        error: `Authentication failed: ${data?.message}`,
      };
    } catch (error) {
      return {
        success: false,
        error: 'Network error during login',
      };
    }
  };

  const logout = async () => {
    try {
      if (token) {
        const res = await fetch('/api/users/logoff', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': token,
          },
          credentials: 'include',
        });

        if (!res.ok) {
          return {
            success: false,
            error: 'Logout request failed',
          };
        }
      }

      // Clear authentication only after successful logout
      setEmail('');
      setToken('');

      sessionStorage.removeItem('email');
      sessionStorage.removeItem('csrfToken');

      return { success: true };

    } catch (error) {
      return {
        success: false,
        error: 'Network error during logout',
      };
    }
  };

  const value = {
    email,
    token,
    isAuthenticated: !!token,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
