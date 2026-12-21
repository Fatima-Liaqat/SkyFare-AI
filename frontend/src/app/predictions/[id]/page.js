"use client"; // CSR: dynamic route /predictions/<id>, private data
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import Card from "@/components/Card";
import Loader from "@/components/Loader";
import StateMessage from "@/components/StateMessage";
import useAuth from "@/hooks/useAuth";
import useFetch from "@/hooks/useFetch";
import { apiFetch } from "@/lib/api";
import { pretty } from "@/lib/options";

function Detail({ id }) {
  const { token } = useAuth();
  const router = useRouter();
  const { data, loading, error } = useFetch(`/predictions/${id}`);

  async function remove() {
    if (!window.confirm("Delete this prediction?")) return;
    await apiFetch(`/predictions/${id}`, { method: "DELETE", token });
    router.push("/dashboard"); // redirect after delete
  }

  if (loading) return <Loader />;
  if (error) return <StateMessage type="error">{error}</StateMessage>; // e.g. unknown id -> 404 message
  const p = data;
  return (
    <Card title={`Prediction: ₹${Math.round(p.predicted_price).toLocaleString("en-IN")}`}>
      <ul className="doc-list">
        {Object.entries(p.input).map(([key, value]) => (
          <li key={key}><strong>{pretty(key)}:</strong> {typeof value === "string" ? pretty(value) : value}</li>
        ))}
        <li><strong>Model version:</strong> {p.model_version}</li>
        <li><strong>Created:</strong> {new Date(p.created_at).toLocaleString()}</li>
        {p.note && <li><strong>Note:</strong> {p.note}</li>}
      </ul>
      <div className="row" style={{ marginTop: 16 }}>
        <Link href="/dashboard" className="btn btn-outline">Back</Link>
        <button className="btn btn-danger" onClick={remove}>Delete</button>
      </div>
    </Card>
  );
}

export default function PredictionPage() {
  const { id } = useParams(); // reads [id] from the URL
  return (
    <ProtectedRoute>
      <h1>Prediction details</h1>
      <Detail id={id} />
    </ProtectedRoute>
  );
}
