"use client";
import { useContext } from "react";
import { AuthContext } from "@/components/AuthProvider";

// Custom hook: gives any component { token, user, loading, login, logout }
export default function useAuth() {
  return useContext(AuthContext);
}
