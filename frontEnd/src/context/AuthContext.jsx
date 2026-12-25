import React, { createContext, useContext, useState } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();

const LOGGED_OUT = { isLoggedIn: false, role: null, id: null, token: null };

// Reads the saved login, clearing it if it is invalid or expired.
function readStoredAuth() {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  if (!token) return LOGGED_OUT;

  try {
    const decoded = jwtDecode(token);
    if (decoded.exp * 1000 >= Date.now()) {
      return { isLoggedIn: true, role: decoded.role, id: decoded.id, token };
    }
  } catch (err) {
    console.error("[AuthContext] Invalid token:", err);
  }
  localStorage.removeItem("token");
  sessionStorage.removeItem("token");
  return LOGGED_OUT;
}

export function AuthProvider({ children }) {
  // Read before the first render, so that refreshing a protected page does not
  // redirect a logged-in user.
  const [auth, setAuth] = useState(readStoredAuth);

  const login = (token, rememberMe = false) => {
    try {
      console.log('[AuthContext] Login called with token:', token ? `${token.substring(0, 10)}...` : 'none');
      const decoded = jwtDecode(token);
      console.log('[AuthContext] Decoded token:', decoded);
      
      // Store token in appropriate storage
      if (rememberMe) {
        localStorage.setItem('token', token);
      } else {
        sessionStorage.setItem('token', token);
      }
      
      // Update auth state
      const newAuthState = {
        isLoggedIn: true,
        role: decoded.role,
        id: decoded.id,
        token,
      };
      
      console.log('[AuthContext] Setting auth state:', newAuthState);
      setAuth(newAuthState);
      
      // Only redirect if we're not already on a page that requires auth
      if (!window.location.pathname.startsWith('/shopping')) {
        window.location.href = "/";
      }
    } catch (error) {
      console.error('[AuthContext] Error during login:', error);
      throw error; // Re-throw to allow handling in the login component
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    setAuth({
      isLoggedIn: false,
      role: null,
      id: null,
      token: null,
    });
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
