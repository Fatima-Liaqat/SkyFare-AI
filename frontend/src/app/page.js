import Link from "next/link";

// SSG: static content, no data fetching -> built once at build time (fast + SEO)
const FEATURES = [
  ["⚡", "Instant predictions", "Pick airline, route, class and days left, and get a price estimate in under a second."],
  ["📊", "Transparent metrics", "See R², MAE, RMSE and error charts for the live model. No black box."],
  ["🔒", "Secure by design", "Hashed passwords, short-lived JWT tokens and role-based access control."],
];
const STEPS = [
  ["Create an account", "Register in seconds with email and a strong password."],
  ["Enter your trip", "Choose the route, airline, class and travel dates."],
  ["Get your estimate", "The model returns a price and a typical error range."],
  ["Track accuracy", "Open the metrics page to inspect how the model performs."],
];

export default function Landing() {
  return (
    <div className="full-bleed">
      <section className="hero">
        <span className="pill">✈ Machine learning for air travel</span>
        <h1>Predict flight ticket prices with AI</h1>
        <p>
          A model trained on 300,000+ Indian domestic flights. Enter your trip and get an
          instant, data-driven price estimate.
        </p>
        <div className="row">
          <Link href="/register" className="btn btn-light">Get started free</Link>
          <Link href="/model-docs" className="btn btn-ghost">How accurate is it?</Link>
        </div>
      </section>

      <div className="stats-strip">
        <div className="stat-tile"><strong>300k+</strong><span className="muted">Flights analysed</span></div>
        <div className="stat-tile"><strong>6</strong><span className="muted">Airlines</span></div>
        <div className="stat-tile"><strong>6</strong><span className="muted">Major cities</span></div>
        <div className="stat-tile"><strong>R²</strong><span className="muted">Live accuracy metrics</span></div>
      </div>

      <div className="container" style={{ paddingTop: 0 }}>
        <h2 className="section-title">Everything you need</h2>
        <div className="grid">
          {FEATURES.map(([icon, title, text]) => (
            <div key={title} className="card feature">
              <div className="icon">{icon}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>

        <h2 className="section-title">How it works</h2>
        <div className="steps">
          {STEPS.map(([title, text]) => (
            <div key={title} className="step">
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>

        <section className="cta">
          <h2>Ready to try it?</h2>
          <p>Create a free account and make your first prediction.</p>
          <div className="row">
            <Link href="/register" className="btn btn-light">Create account</Link>
            <Link href="/login" className="btn btn-ghost">Login</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
