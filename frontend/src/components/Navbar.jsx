"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import useAuth from "@/hooks/useAuth";

function NavLink({ href, children }) {
  const pathname = usePathname();
  return (
    <Link href={href} className={`nav-link ${pathname === href ? "active" : ""}`}>
      {children}
    </Link>
  );
}

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const router = useRouter();

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <nav className="navbar">
      <Link href="/" className="brand">
        <span className="brand-logo">✈</span> SkyFare AI
      </Link>
      <div className="nav-links">
        <NavLink href="/model-docs">Model docs</NavLink>
        <NavLink href="/market-snapshot">Market snapshot</NavLink>
        {token ? (
          <>
            <NavLink href="/dashboard">Dashboard</NavLink>
            <NavLink href="/metrics">Metrics</NavLink>
            {user?.role === "admin" && <NavLink href="/admin">Admin</NavLink>}
            <div className="user-chip">
              <span className="avatar">{user?.username?.[0]}</span>
              <button className="btn btn-small btn-outline" onClick={handleLogout}>Logout</button>
            </div>
          </>
        ) : (
          <>
            <NavLink href="/login">Login</NavLink>
            <Link href="/register" className="btn btn-small">Get started</Link>
          </>
        )}
      </div>
    </nav>
  );
}
