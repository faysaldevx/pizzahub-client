"use client";

// Last-resort error page (used if the root layout itself fails)
export default function GlobalError({ retry }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", background: "#fff8f0", color: "#2b2522", margin: 0 }}>
        <div style={{ textAlign: "center", padding: 24 }}>
          <p style={{ fontSize: 56, margin: 0 }}>🍕</p>
          <h1>Something went wrong</h1>
          <p>PizzaHub hit an unexpected error.</p>
          <button
            onClick={() => retry()}
            style={{ background: "#c8102e", color: "#fff", border: 0, borderRadius: 999, padding: "12px 24px", fontSize: 16, cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
