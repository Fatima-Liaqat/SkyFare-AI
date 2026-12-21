import Card from "@/components/Card";
import StateMessage from "@/components/StateMessage";
import { API } from "@/lib/api";

// ISR: static page that Next.js regenerates at most once per hour
export const revalidate = 3600;

// Server-side fetch: Node may resolve "localhost" to IPv6 (::1) while uvicorn listens on IPv4, so use 127.0.0.1
const SERVER_API = API.replace("localhost", "127.0.0.1");

async function getSnapshot() {
  try {
    const res = await fetch(`${SERVER_API}/public/snapshot`, { next: { revalidate: 3600 } });
    return res.ok ? await res.json() : null;
  } catch {
    return null; // backend offline at build time -> shown as unavailable, refreshed later
  }
}

const inr = (v) => `₹${Math.round(v).toLocaleString("en-IN")}`;

export default async function MarketSnapshotPage() {
  const data = await getSnapshot();
  return (
    <>
      <h1>Flight market snapshot</h1>
      <p className="page-sub">Route price benchmarks and model summary, refreshed hourly.</p>

      {!data ? (
        <Card title="No data yet">
          <StateMessage>The API is unreachable or no model has been trained yet. Please try again later.</StateMessage>
        </Card>
      ) : (
        <>
          <div className="stats">
            <div className="metric"><span>Model version</span><strong style={{ fontSize: "1.05rem" }}>{data.model_version}</strong></div>
            <div className="metric"><span>R² score</span><strong>{data.metrics.r2.toFixed(4)}</strong></div>
            <div className="metric"><span>Test MAE</span><strong>{inr(data.metrics.mae)}</strong></div>
            <div className="metric"><span>Test RMSE</span><strong>{inr(data.metrics.rmse)}</strong></div>
          </div>

          <Card title="Top 10 popular routes">
            <p className="muted">Average, minimum and maximum observed fares</p>
            {data.route_stats.length === 0 ? (
              <StateMessage>Route statistics appear after the training pipeline is run again.</StateMessage>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Route</th><th>Flights</th><th>Avg price</th><th>Min</th><th>Max</th></tr>
                  </thead>
                  <tbody>
                    {data.route_stats.map((r) => (
                      <tr key={r.route}>
                        <td>{r.route}</td>
                        <td>{r.flights.toLocaleString("en-IN")}</td>
                        <td>{inr(r.avg)}</td>
                        <td className="good">{inr(r.min)}</td>
                        <td className="bad">{inr(r.max)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </>
  );
}
