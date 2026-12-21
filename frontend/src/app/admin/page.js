"use client"; // CSR, admin only
import { useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import Card from "@/components/Card";
import Loader from "@/components/Loader";
import StateMessage from "@/components/StateMessage";
import useAuth from "@/hooks/useAuth";
import useFetch from "@/hooks/useFetch";
import { apiFetch } from "@/lib/api";

function AdminView() {
  const { token, user: me } = useAuth();
  const users = useFetch("/admin/users");
  const logs = useFetch("/admin/predictions?limit=20");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function run(path, options, okText) {
    setMessage("");
    setError("");
    try {
      const res = await apiFetch(path, { ...options, token });
      setMessage(res?.message || okText);
      users.reload();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <Card title="Model">
        <div className="row">
          <button className="btn" onClick={() => run("/admin/retrain", { method: "POST" })}>Retrain model</button>
          <button className="btn btn-outline" onClick={() => run("/admin/reload-model", { method: "POST" })}>Reload model</button>
        </div>
      </Card>
      {message && <StateMessage type="success">{message}</StateMessage>}
      {error && <StateMessage type="error">{error}</StateMessage>}

      <Card title="Users">
        {users.loading && <Loader />}
        {users.error && <StateMessage type="error">{users.error}</StateMessage>}
        <ul className="list">
          {users.data?.map((u) => (
            <li key={u.id}>
              <div><strong>{u.username}</strong> <span className="muted">{u.email}</span>{" "}<span className={`badge badge-${u.role}`}>{u.role}</span></div>
              {u.id !== me.id && (
                <div className="row">
                  <button
                    className="btn btn-small btn-outline"
                    onClick={() => run(`/admin/users/${u.id}`, { method: "PUT", body: { role: u.role === "admin" ? "user" : "admin" } }, "Role updated")}
                  >
                    Make {u.role === "admin" ? "user" : "admin"}
                  </button>
                  <button
                    className="btn btn-small btn-danger"
                    onClick={() => window.confirm(`Delete ${u.username}?`) && run(`/admin/users/${u.id}`, { method: "DELETE" }, "User deleted")}
                  >
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Latest predictions (all users)">
        {logs.loading && <Loader />}
        {logs.error && <StateMessage type="error">{logs.error}</StateMessage>}
        {logs.data?.length === 0 && <StateMessage>No predictions yet.</StateMessage>}
        <ul className="list">
          {logs.data?.map((p) => (
            <li key={p.id}>
              <span>{p.user_email}: ₹{Math.round(p.predicted_price)} ({p.input.source_city} → {p.input.destination_city})</span>
              <span className="muted">{new Date(p.created_at).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}

export default function AdminPage() {
  return (
    <ProtectedRoute adminOnly>
      <h1>Admin</h1>
      <p className="page-sub">Manage users, view logs and control the model.</p>
      <AdminView />
    </ProtectedRoute>
  );
}
