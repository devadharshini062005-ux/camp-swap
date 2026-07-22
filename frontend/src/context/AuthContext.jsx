import { createContext, useContext, useEffect, useState } from "react";
import { loginRequest, googleAuthRequest, getMeRequest } from "../api/auth";
import { signInWithGoogle } from "../firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("campusswap_token");
    if (!token) {
      setLoading(false);
      return;
    }
    getMeRequest()
      .then(setUser)
      .catch(() => localStorage.removeItem("campusswap_token"))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const data = await loginRequest({ email, password });
    localStorage.setItem("campusswap_token", data.token);
    setUser(data);
    return data;
  }

  // Called after OTP verification succeeds -- the verify-otp endpoint itself
  // returns the token + user, same shape as login.
  function completeAuth(data) {
    localStorage.setItem("campusswap_token", data.token);
    setUser(data);
  }

  // college/shift only needed the first time (new account via Google)
  async function loginWithGoogle({ college, shift } = {}) {
    const idToken = await signInWithGoogle();
    const data = await googleAuthRequest({ idToken, college, shift });
    localStorage.setItem("campusswap_token", data.token);
    setUser(data);
    return data;
  }

  function logout() {
    localStorage.removeItem("campusswap_token");
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, loginWithGoogle, completeAuth, logout, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside an AuthProvider");
  return ctx;
}
