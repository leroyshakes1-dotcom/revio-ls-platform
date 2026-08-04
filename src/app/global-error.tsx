"use client";

import React from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ background: "#020817", color: "#fff", fontFamily: "sans-serif", display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", margin: 0, padding: 20 }}>
        <div style={{ background: "#0D1425", border: "1px solid #1E2D45", borderRadius: 24, padding: 32, maxWidth: 400, width: "100%", textAlign: "center" }}>
          <h2 style={{ fontSize: 20, fontWeight: 900, marginBottom: 8 }}>Application Error</h2>
          <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 20 }}>An unexpected error occurred in the root application layout.</p>
          <button
            onClick={() => reset()}
            style={{ background: "#f97316", color: "#fff", border: "none", borderRadius: 12, padding: "12px 24px", fontWeight: 700, cursor: "pointer", width: "100%" }}
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
