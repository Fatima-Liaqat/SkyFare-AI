import Link from "next/link";

// Shown for unknown URLs (special file from the Next.js lab)
export default function NotFound() {
  return (
    <div className="card narrow" style={{ textAlign: "center" }}>
      <h1>404</h1>
      <p className="page-sub">This page does not exist.</p>
      <Link href="/" className="btn">Back to home</Link>
    </div>
  );
}
