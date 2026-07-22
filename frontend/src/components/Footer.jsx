export default function Footer() {
  return (
    <footer className="mt-20 border-t-2 border-[var(--color-cork)] bg-[var(--color-paper-dark)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
        <div>
          <p className="font-display text-lg text-[var(--color-ink)]">
            Campus<span className="text-[var(--color-coral)]">Swap</span>
          </p>
          <p className="text-sm text-[var(--color-ink-soft)] mt-2">
            Buy, sell, and barter with people on your own campus — no strangers, no ghosting.
          </p>
        </div>
        <div>
          <p className="font-display uppercase text-sm tracking-wide text-[var(--color-ink)] mb-2">Marketplace</p>
          <ul className="text-sm text-[var(--color-ink-soft)] space-y-1">
            <li>Browse listings</li>
            <li>Post an item</li>
            <li>How trust scores work</li>
          </ul>
        </div>
        <div>
          <p className="font-display uppercase text-sm tracking-wide text-[var(--color-ink)] mb-2">Support</p>
          <ul className="text-sm text-[var(--color-ink-soft)] space-y-1">
            <li>Safety guidelines</li>
            <li>Report a listing</li>
            <li>Contact admin</li>
          </ul>
        </div>
      </div>
      <div className="text-center text-xs text-[var(--color-ink-soft)] pb-6">
        Built for the campus community. Final year internship project.
      </div>
    </footer>
  );
}
