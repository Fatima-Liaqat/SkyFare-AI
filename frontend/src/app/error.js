"use client"; 

export default function Error({ error, reset }) {
  return (
    <div className="card narrow" style={{ textAlign: "center" }}>
      <h1>Something went wrong</h1>
      <p className="page-sub">{error.message}</p>
      <button className="btn" onClick={reset}>Try again</button>
    </div>
  );
}
