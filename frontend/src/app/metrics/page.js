"use client"; // CSR: fetched after login with the JWT
import {
  Bar, BarChart, CartesianGrid, LabelList, ReferenceLine, Scatter, ScatterChart, Tooltip, XAxis, YAxis,
} from "recharts";
import ProtectedRoute from "@/components/ProtectedRoute";
import ChartCard from "@/components/ChartCard";
import Loader from "@/components/Loader";
import StateMessage from "@/components/StateMessage";
import useFetch from "@/hooks/useFetch";

const inr = (v) => Number(v).toLocaleString("en-IN");

function MetricsView({ m }) {
  const { r2, mae, rmse } = m.metrics;
  const { scatter, residuals } = m.charts;
  const maxPrice = Math.max(...scatter.map((p) => Math.max(p.actual, p.predicted)));

  // one series, log scale: R² (as %) and the INR errors fit on the same axis
  const bars = [
    { name: "R² (%)", value: +(r2 * 100).toFixed(2) },
    { name: "MAE (INR)", value: +mae.toFixed(2) },
    { name: "RMSE (INR)", value: +rmse.toFixed(2) },
  ];

  return (
    <>
      <div className="stats">
        <div className="metric"><span>R² score</span><strong>{r2.toFixed(4)}</strong><small>Variance explained</small></div>
        <div className="metric"><span>MAE</span><strong>₹{inr(Math.round(mae))}</strong><small>Average error</small></div>
        <div className="metric"><span>RMSE</span><strong>₹{inr(Math.round(rmse))}</strong><small>Penalises big misses</small></div>
        <div className="metric"><span>Test rows</span><strong>{inr(m.n_test)}</strong><small>{inr(m.n_train)} used for training</small></div>
      </div>

      {/* row 1: two scatter charts side by side */}
      <div className="grid-2">
        <ChartCard title="1. Actual vs predicted prices" note={`Points close to the dashed diagonal mean accurate predictions (${scatter.length} test samples)`}>
          <ScatterChart margin={{ top: 10, right: 20, left: 10, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" dataKey="actual" name="Actual" tickFormatter={inr}
              label={{ value: "Actual price (INR)", position: "insideBottom", offset: -15 }} />
            <YAxis type="number" dataKey="predicted" name="Predicted" tickFormatter={inr} width={75}
              label={{ value: "Predicted price (INR)", angle: -90, position: "insideLeft", offset: -5, style: { textAnchor: "middle" } }} />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} formatter={(v) => `₹${inr(Math.round(v))}`} />
            <ReferenceLine segment={[{ x: 0, y: 0 }, { x: maxPrice, y: maxPrice }]} stroke="#64748b" strokeDasharray="6 4" />
            <Scatter data={scatter} fill="#059669" fillOpacity={0.65} />
          </ScatterChart>
        </ChartCard>

        <ChartCard title="2. Error residuals plot" note="Residual = actual − predicted. Points scattered evenly around 0 mean unbiased errors">
          <ScatterChart margin={{ top: 10, right: 20, left: 10, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" dataKey="predicted" name="Predicted" tickFormatter={inr}
              label={{ value: "Predicted price (INR)", position: "insideBottom", offset: -15 }} />
            <YAxis type="number" dataKey="residual" name="Residual" tickFormatter={inr} width={75}
              label={{ value: "Residual (INR)", angle: -90, position: "insideLeft", offset: -5, style: { textAnchor: "middle" } }} />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} formatter={(v) => `₹${inr(Math.round(v))}`} />
            <ReferenceLine y={0} stroke="#f59e0b" strokeDasharray="6 4" />
            <Scatter data={residuals} fill="#7c3aed" fillOpacity={0.65} />
          </ScatterChart>
        </ChartCard>
      </div>

      {/* row 2: full-width bar chart */}
      <ChartCard title="3. Model metrics summary" note="Test evaluation metrics from MongoDB (log scale: R² in %, errors in INR)">
        <BarChart data={bars} margin={{ top: 25, right: 20, left: 10, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis scale="log" domain={[1, "auto"]} allowDataOverflow tickFormatter={inr} width={75} />
          <Tooltip formatter={(v) => inr(v)} />
          <Bar dataKey="value" fill="#14a085" radius={[8, 8, 0, 0]}>
            <LabelList dataKey="value" position="top" />
          </Bar>
        </BarChart>
      </ChartCard>
    </>
  );
}

export default function MetricsPage() {
  const { data, loading, error } = useFetch("/metrics");
  return (
    <ProtectedRoute>
      <h1>Model performance metrics</h1>
      <p className="page-sub">
        Loaded live from MongoDB through the protected <code>GET /metrics</code> endpoint{data ? ` (model ${data.model_version})` : ""}.
      </p>
      {loading && <Loader text="Loading metrics..." />}
      {error && <StateMessage type="error">{error}</StateMessage>}
      {data && <MetricsView m={data} />}
    </ProtectedRoute>
  );
}
