"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import useAuth from "@/hooks/useAuth";
import Loader from "@/components/Loader";
import StateMessage from "@/components/StateMessage";

// Wrap private pages: not logged in -> redirect to /login
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { token, user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !token) router.replace("/login");
  }, [loading, token, router]);

  if (loading || !token) return <Loader text="Checking your session..." />;
  if (adminOnly && user?.role !== "admin") {
    return <StateMessage type="error">Admins only.</StateMessage>;
  }
  return children;
}
