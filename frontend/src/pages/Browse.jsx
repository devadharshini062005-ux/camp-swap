import { useEffect, useState } from "react";
import { Search, Repeat } from "lucide-react";
import ListingCard from "../components/ListingCard";
import { categories, colleges, shifts } from "../data/listings";
import { getListingsRequest } from "../api/listings";

export default function Browse() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [college, setCollege] = useState("All");
  const [shift, setShift] = useState("All");
  const [barterOnly, setBarterOnly] = useState(false);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    // Debounce the search box a little so we're not firing a request on every keystroke
    const timer = setTimeout(() => {
      getListingsRequest({ search: query, category, college, shift, barter: barterOnly ? "true" : undefined })
        .then((data) => !cancelled && setListings(data))
        .catch((err) => !cancelled && setError(err.message))
        .finally(() => !cancelled && setLoading(false));
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, category, college, shift, barterOnly]);

  return (
    <div className="corkboard-bg min-h-[70vh]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl text-[var(--color-ink)] mb-6">Browse the board</h1>

        <div className="flex flex-col lg:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-ink-soft)]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for textbooks, gadgets, cycles..."
              className="w-full pl-9 pr-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)] text-sm"
            />
          </div>

          <select value={category} onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm font-display uppercase tracking-wide">
            <option>All</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>

          <select value={college} onChange={(e) => setCollege(e.target.value)}
            className="px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm font-display uppercase tracking-wide">
            <option>All</option>
            {colleges.map((c) => <option key={c}>{c}</option>)}
          </select>

          <select value={shift} onChange={(e) => setShift(e.target.value)}
            className="px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm font-display uppercase tracking-wide">
            <option>All</option>
            {shifts.map((s) => <option key={s}>{s}</option>)}
          </select>

          <button
            onClick={() => setBarterOnly(!barterOnly)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-display uppercase tracking-wide border transition-colors ${
              barterOnly ? "bg-[var(--color-sage)] text-white border-[var(--color-sage)]" : "bg-[#FAF6EC] border-[var(--color-cork)] text-[var(--color-ink)]"
            }`}
          >
            <Repeat size={15} /> Barter only
          </button>
        </div>

        {error && (
          <p className="text-sm text-[var(--color-coral)] bg-[var(--color-coral)]/10 border border-[var(--color-coral)]/30 rounded-md px-3 py-2 mb-4">
            Couldn't load listings: {error}
          </p>
        )}

        {loading ? (
          <p className="text-sm text-[var(--color-ink-soft)]">Loading listings...</p>
        ) : (
          <>
            <p className="text-sm text-[var(--color-ink-soft)] mb-4">
              {listings.length} item{listings.length !== 1 ? "s" : ""} found
            </p>
            {listings.length === 0 ? (
              <div className="text-center py-20">
                <p className="font-display text-xl text-[var(--color-ink)] mb-2">Nothing pinned here yet.</p>
                <p className="text-sm text-[var(--color-ink-soft)]">Try a different search or filter — or be the first to post one.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                {listings.map((l) => (
                  <ListingCard key={l._id} listing={l} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
