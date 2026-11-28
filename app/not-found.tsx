import Link from "next/link";

export default function NotFound() {
  return (
    <main
      id="top"
      style={{
        minHeight: "100svh",
        display: "grid",
        placeItems: "center",
        padding: "var(--s-7) var(--gut)",
        background: "var(--bg)",
      }}
    >
      <div style={{ maxWidth: "440px" }} className="spa-stack-sm">
        <p className="t-label muted">404</p>
        <h1>Page not found</h1>
        <p className="muted">The page you asked for is not here. Return to the main page to view treatments and hours.</p>
        <div>
          <Link href="/en" className="spa-btn">
            Return to Rocky Mountain Serenity
          </Link>
        </div>
      </div>
    </main>
  );
}
