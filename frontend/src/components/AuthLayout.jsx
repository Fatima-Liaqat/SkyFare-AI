// Two-column layout shared by Login and Register
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <h2>Know the price before you book.</h2>
        <p>Machine-learning estimates trained on 300,000+ real flight records.</p>
        <ul>
          <li>✓ Instant price predictions</li>
          <li>✓ Live model accuracy charts</li>
          <li>✓ Secure, private history</li>
        </ul>
      </aside>
      <div className="auth-form">
        <h1>{title}</h1>
        <p className="page-sub">{subtitle}</p>
        {children}
        <p className="muted" style={{ marginTop: 18 }}>{footer}</p>
      </div>
    </div>
  );
}
