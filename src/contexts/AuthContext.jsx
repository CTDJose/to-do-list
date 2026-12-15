import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}

export function AuthProvider({ children }) {
  const [email, setEmail] = useState(
    () => sessionStorage.getItem("email") || ""
  );

  const [token, setToken] = useState(
    () => sessionStorage.getItem("csrfToken") || ""
  );

  const login = async (userEmail, password) => {
    // Validate inputs before making the API request.
    if (
      typeof userEmail !== "string" ||
      !userEmail.trim() ||
      userEmail.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail.trim())
    ) {
      return {
        success: false,
        error: "Please enter a valid email address.",
      };
    }

    if (
      typeof password !== "string" ||
      !password ||
      password.length > 128
    ) {
      return {
        success: false,
        error: "Please enter a valid password.",
      };
    }

    try {
      const res = await fetch("/api/users/logon", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: userEmail.trim(),
          password,
        }),
        credentials: "include",
      });

      // Safely handle responses that are not valid JSON.
      const data = await res.json().catch(() => ({}));

      if (
        res.ok &&
        typeof data.email === "string" &&
        typeof data.csrfToken === "string" &&
        data.csrfToken.length > 0
      ) {
        setEmail(data.email);
        setToken(data.csrfToken);

        sessionStorage.setItem("email", data.email);
        sessionStorage.setItem("csrfToken", data.csrfToken);

        return { success: true };
      }

      return {
        success: false,
        error: "Unable to log in. Please check your credentials and try again.",
      };

    } catch {
      return {
        success: false,
        error: "Unable to connect. Please try again later.",
      };
    }
  };

  const logout = async () => {
    try {
      if (token) {
        const res = await fetch("/api/users/logoff", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": token,
          },
          credentials: "include",
        });

        if (!res.ok) {
          return {
            success: false,
            error: "Unable to log out. Please try again.",
          };
        }
      }

      setEmail("");
      setToken("");

      sessionStorage.removeItem("email");
      sessionStorage.removeItem("csrfToken");

      return { success: true };

    } catch {
      return {
        success: false,
        error: "Unable to connect. Please try again later.",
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
