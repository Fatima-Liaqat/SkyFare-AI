"use client";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import useAuth from "@/hooks/useAuth";

// Custom hook: GET a protected API path and track loading / error state.
// Call reload() to fetch again. An expired token (401) logs the user out.
export default function useFetch(path) {
  const { token, logout } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!token || !path) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    apiFetch(path, { token })
      .then((d) => !cancelled && setData(d))
      .catch((e) => {
        if (cancelled) return;
        if (e.status === 401) logout();
        setError(e.message);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [path, token, tick, logout]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, loading, error, reload };
}
