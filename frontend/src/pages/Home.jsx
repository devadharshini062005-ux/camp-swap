import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Repeat, ShieldCheck, Clock3 } from "lucide-react";
import ListingCard from "../components/ListingCard";
import { getListingsRequest } from "../api/listings";

export default function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getListingsRequest()
      .then((data) => setListings(data.slice(0, 6)))
      .catch(() => setListings([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="corkboard-bg">
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-14">
        <div className="max-w-2xl">
          <span className="inline-block font-mono text-xs uppercase tracking-widest text-[var(--color-sage-dark)] bg-[var(--color-sage)]/15 px-3 py-1 rounded-full mb-5">
            Only verified campus students
          </span>
          <h1 className="font-display font-semibold text-4xl sm:text-5xl leading-[1.05] text-[var(--color-ink)] mb-5">
            The corkboard for your campus —
            <span className="text-[var(--color-coral)]"> now online.</span>
          </h1>
          <p className="text-[var(--color-ink-soft)] text-base sm:text-lg mb-8 max-w-xl">
            Sell what you don't need, barter for what you do. Every listing is tied to a
            real student on your campus — no strangers, no ghosting, no scrolling through
            5 different WhatsApp groups.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/browse"
              className="inline-flex items-center gap-2 bg-[var(--color-ink)] text-[var(--color-paper)] font-display uppercase tracking-wide px-6 py-3 rounded-md shadow-[0_3px_0_rgba(34,40,59,0.4)] hover:translate-y-[-1px] transition-transform"
            >
              Browse listings <ArrowRight size={16} />
            </Link>
            <Link
              to="/sell"
              className="inline-flex items-center gap-2 bg-[var(--color-mustard)] hover:bg-[var(--color-mustard-dark)] text-[var(--color-ink)] font-display uppercase tracking-wide px-6 py-3 rounded-md shadow-[0_3px_0_rgba(34,40,59,0.3)] transition-colors"
            >
              Post an item
            </Link>
          </div>
        </div>

        {/* Why it's different — the three unique features, framed as real problems solved */}
        <div className="grid sm:grid-cols-3 gap-4 mt-16">
          <FeatureNote
            icon={<ShieldCheck size={20} />}
            title="Trust Score, not vibes"
            body="Every deal you complete builds a visible trust score, so you know who's reliable before you meet up."
          />
          <FeatureNote
            icon={<Repeat size={20} />}
            title="Swap, don't just spend"
            body="Toggle barter on any listing — trade your old kettle for someone else's textbook, no cash needed."
          />
          <FeatureNote
            icon={<Clock3 size={20} />}
            title="Listings that expire"
            body="Set a deadline when you post. Sold or not, it auto-archives — no dead listings cluttering the board."
          />
        </div>
      </section>

      {/* Featured listings */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="flex items-end justify-between mb-6">
          <h2 className="font-display text-2xl text-[var(--color-ink)]">Fresh on the board</h2>
          <Link to="/browse" className="text-sm font-display uppercase tracking-wide text-[var(--color-coral)] hover:underline flex items-center gap-1">
            See all <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {loading ? (
            <p className="text-sm text-[var(--color-ink-soft)]">Loading listings...</p>
          ) : listings.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-soft)]">
              No listings yet — be the first to <Link to="/sell" className="text-[var(--color-coral)] underline">post one</Link>.
            </p>
          ) : (
            listings.map((l) => <ListingCard key={l._id} listing={l} />)
          )}
        </div>
      </section>
    </div>
  );
}

function FeatureNote({ icon, title, body }) {
  return (
    <div className="bg-[#FAF6EC] border border-[rgba(34,40,59,0.08)] rounded-sm p-5 shadow-[0_2px_0_rgba(34,40,59,0.06)]">
      <div className="w-9 h-9 rounded-full bg-[var(--color-mustard)]/25 flex items-center justify-center text-[var(--color-ink)] mb-3">
        {icon}
      </div>
      <h3 className="font-display text-base text-[var(--color-ink)] mb-1">{title}</h3>
      <p className="text-sm text-[var(--color-ink-soft)] leading-snug">{body}</p>
    </div>
  );
}
