"use client"; // CSR: per-user data and live inference states
import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import Card from "@/components/Card";
import FormInput from "@/components/FormInput";
import Loader from "@/components/Loader";
import StateMessage from "@/components/StateMessage";
import useAuth from "@/hooks/useAuth";
import useFetch from "@/hooks/useFetch";
import { apiFetch } from "@/lib/api";
import { OPTIONS, pretty } from "@/lib/options";

const INITIAL = {
  airline: "indigo", source_city: "delhi", destination_city: "mumbai",
  departure_time: "morning", arrival_time: "afternoon", stops: "zero",
  travel_class: "economy", duration: "2.5", days_left: "8",
};
const money = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const money2 = (n) => "₹" + Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ---------- 1. Estimate form ---------- */
function EstimateForm({ onResult }) {
  const { token } = useAuth();
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function validate() {
    const e = {};
    const d = Number(form.duration), days = Number(form.days_left);
    if (!form.duration || isNaN(d) || d <= 0.2 || d >= 60) e.duration = "Enter hours between 0.3 and 59";
    if (!Number.isInteger(days) || days < 1 || days > 49) e.days_left = "Whole number from 1 to 49";
    if (form.source_city === form.destination_city) e.destination_city = "Must differ from source city";
    return e;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    setError("");
    try {
      const body = { ...form, duration: Number(form.duration), days_left: Number(form.days_left) };
      const res = await apiFetch("/predict", { method: "POST", body, token });
      onResult({ ...res, input: body });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card title="1. Estimate flight price">
      <p className="muted">Enter itinerary details to run the ML model</p>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <FormInput label="Airline" name="airline" value={form.airline} onChange={handleChange} options={OPTIONS.airline} />
          <FormInput label="Cabin class" name="travel_class" value={form.travel_class} onChange={handleChange} options={OPTIONS.travel_class} />
          <FormInput label="From city" name="source_city" value={form.source_city} onChange={handleChange} options={OPTIONS.source_city} />
          <FormInput label="To city" name="destination_city" value={form.destination_city} onChange={handleChange} options={OPTIONS.destination_city} error={errors.destination_city} />
          <FormInput label="Departure time" name="departure_time" value={form.departure_time} onChange={handleChange} options={OPTIONS.departure_time} />
          <FormInput label="Arrival time" name="arrival_time" value={form.arrival_time} onChange={handleChange} options={OPTIONS.arrival_time} />
          <FormInput label="Stops" name="stops" value={form.stops} onChange={handleChange} options={OPTIONS.stops} />
          <FormInput label="Duration (hours)" name="duration" value={form.duration} onChange={handleChange} error={errors.duration} />
          <FormInput label="Days left before flight" name="days_left" value={form.days_left} onChange={handleChange} error={errors.days_left} />
        </div>
        <button className="btn btn-block" disabled={loading}>{loading ? "Predicting..." : "Predict ticket price"}</button>
      </form>
      {error && <StateMessage type="error">{error}</StateMessage>}
    </Card>
  );
}

/* ---------- 2. Result + save to watchlist ---------- */
function ResultCard({ result, onSaved }) {
  const { token } = useAuth();
  const [budget, setBudget] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  // when a new prediction arrives, suggest its price as the default target budget
  const [lastId, setLastId] = useState(null);
  if (result && result.id !== lastId) {
    setLastId(result.id);
    setBudget(String(Math.round(result.predicted_price)));
    setNote("");
    setMessage({ type: "", text: "" });
  }

  async function save() {
    const target = Number(budget);
    if (!target || target <= 0) {
      setMessage({ type: "error", text: "Enter a target budget greater than 0" });
      return;
    }
    setSaving(true);
    try {
      const i = result.input;
      await apiFetch("/saved", {
        method: "POST",
        token,
        body: {
          source_city: i.source_city, destination_city: i.destination_city, airline: i.airline,
          travel_class: i.travel_class, predicted_price: result.predicted_price, target_budget: target, note,
        },
      });
      setMessage({ type: "success", text: "Saved to your watchlist" });
      onSaved();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card title="2. AI prediction result">
      <p className="muted">Live inference from the trained model</p>
      {!result ? (
        <div className="result-empty">Fill in the form and click “Predict ticket price” to see the estimated fare here.</div>
      ) : (
        <>
          <div className="price-panel">
            <div className="label">Estimated fare</div>
            <div className="price">{money2(result.predicted_price)}</div>
            <div className="range-bar"><span className="range-dot" /></div>
            <div className="range-labels">
              <span>{money2(result.price_range_low)}</span>
              <span>Expected range</span>
              <span>{money2(result.price_range_high)}</span>
            </div>
            <div className="range" style={{ marginTop: 12 }}>
              Model accuracy (R²): {(result.model_r2 * 100).toFixed(2)}% · {result.model_version}
            </div>
          </div>

          <div className="save-box">
            <h3>Save to watchlist</h3>
            <div className="form-grid">
              <FormInput label="Target budget (INR)" name="budget" value={budget} onChange={(e) => setBudget(e.target.value)} />
              <FormInput label="Notes (optional)" name="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Summer trip alert" maxLength={200} />
            </div>
            <button className="btn btn-green" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save estimate"}</button>
            {message.text && <StateMessage type={message.type}>{message.text}</StateMessage>}
          </div>
        </>
      )}
    </Card>
  );
}

/* ---------- 3. Saved fare watchlist (CRUD) ---------- */
function Watchlist({ saved, filters, setFilters }) {
  const { token } = useAuth();
  const [city, setCity] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [actionError, setActionError] = useState("");
  const { data, loading, error, reload } = saved;

  const applyFilter = () => {
    const params = new URLSearchParams();
    if (city.trim()) params.set("city", city.trim());
    if (maxBudget.trim() && Number(maxBudget) > 0) params.set("max_budget", maxBudget.trim());
    setFilters(params.toString());
  };

  const remove = useCallback(async (id) => {
    setActionError("");
    try {
      await apiFetch(`/saved/${id}`, { method: "DELETE", token });
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }, [token, reload]);

  async function edit(item) {
    const value = window.prompt(`New target budget for ${item.route_label} (INR):`, item.target_budget);
    if (value === null) return;
    const target = Number(value);
    if (!target || target <= 0) {
      setActionError("Target budget must be a number greater than 0");
      return;
    }
    setActionError("");
    try {
      await apiFetch(`/saved/${item.id}`, { method: "PUT", body: { target_budget: target }, token });
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  return (
    <Card title="3. Saved fare watchlist">
      <p className="muted">Filter, edit your target budget, or delete saved routes (stored in MongoDB)</p>
      <div className="filter-row">
        <FormInput label="Filter by city" name="city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. delhi" />
        <FormInput label="Max budget" name="maxBudget" value={maxBudget} onChange={(e) => setMaxBudget(e.target.value)} placeholder="e.g. 8000" />
        <button className="btn" onClick={applyFilter} style={{ marginBottom: 0 }}>Apply filter</button>
      </div>

      {loading && <Loader />}
      {error && <StateMessage type="error">{error}</StateMessage>}
      {actionError && <StateMessage type="error">{actionError}</StateMessage>}
      {!loading && !error && data?.length === 0 && <StateMessage>No saved estimates{filters ? " match this filter" : " yet. Save one from the result card"}.</StateMessage>}

      {data?.map((s) => (
        <div key={s.id} className="watch-item">
          <div>
            <div className="title">{s.route_label} <span className="muted">({pretty(s.airline)} · {s.travel_class})</span></div>
            <div className="muted">
              Predicted: <strong>{money(s.predicted_price)}</strong> | Target budget: <strong>{money(s.target_budget)}</strong>
              {s.note && <> | {s.note}</>}
            </div>
          </div>
          <div className="row">
            <button className="btn btn-small btn-outline" onClick={() => edit(s)}>Edit</button>
            <button className="btn btn-small btn-danger" onClick={() => remove(s.id)}>Delete</button>
          </div>
        </div>
      ))}
    </Card>
  );
}

/* ---------- 4. Prediction history ---------- */
function History({ history }) {
  const { data, loading, error } = history;
  const [search, setSearch] = useState("");

  // useMemo: filter only when the data or the search text changes
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data || [];
    return (data || []).filter((p) =>
      [p.input.airline, p.input.source_city, p.input.destination_city, p.input.travel_class]
        .join(" ").replace(/_/g, " ").includes(q)
    );
  }, [data, search]);

  return (
    <Card title="4. Recent prediction history">
      <p className="muted">Every prediction is logged automatically in MongoDB. Click a fare to see its details.</p>
      {loading && <Loader />}
      {error && <StateMessage type="error">{error}</StateMessage>}
      {data?.length > 0 && (
        <FormInput label="Search history" name="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="airline, city or class" />
      )}
      {!loading && !error && data?.length === 0 && <StateMessage>No predictions yet. Make your first one above.</StateMessage>}
      {data?.length > 0 && visible.length === 0 && <StateMessage>No predictions match your search.</StateMessage>}
      {visible.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Route</th><th>Airline</th><th>Class</th><th>Days left</th><th>Predicted fare</th></tr>
            </thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.id}>
                  <td>{pretty(p.input.source_city)} → {pretty(p.input.destination_city)}</td>
                  <td>{pretty(p.input.airline)}</td>
                  <td>{pretty(p.input.travel_class)}</td>
                  <td>{p.input.days_left}</td>
                  <td><Link href={`/predictions/${p.id}`}>{money2(p.predicted_price)}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

export default function DashboardPage() {
  const [result, setResult] = useState(null);
  const [filters, setFilters] = useState("");
  const history = useFetch("/predictions?limit=20");
  const saved = useFetch(`/saved${filters ? `?${filters}` : ""}`);

  function handleResult(res) {
    setResult(res);
    history.reload(); // the new prediction was logged by the API
  }

  return (
    <ProtectedRoute>
      <h1>AI workspace</h1>
      <p className="page-sub">Estimate a fare, save it to your watchlist and review your history.</p>
      <div className="grid-2">
        <EstimateForm onResult={handleResult} />
        <ResultCard result={result} onSaved={saved.reload} />
      </div>
      <Watchlist saved={saved} filters={filters} setFilters={setFilters} />
      <History history={history} />
    </ProtectedRoute>
  );
}
