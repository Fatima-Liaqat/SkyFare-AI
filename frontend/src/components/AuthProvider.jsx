"use client";
import { createContext, useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export const AuthContext = createContext(null);

// Keeps the JWT + current user in state and in localStorage.
export default function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On page load: restore the saved token and check it is still valid
  useEffect(() => {
    const saved = localStorage.getItem("token");
    if (!saved) {
      setLoading(false);
      return;
    }
    apiFetch("/me", { token: saved })
      .then((u) => {
        setToken(saved);
        setUser(u);
      })
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const form = new URLSearchParams({ username: email, password });
    const data = await apiFetch("/token", { method: "POST", form });
    const me = await apiFetch("/me", { token: data.access_token });
    localStorage.setItem("token", data.access_token);
    setToken(data.access_token);
    setUser(me);
  }

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
