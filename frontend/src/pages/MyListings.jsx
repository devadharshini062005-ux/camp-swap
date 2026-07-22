import { useEffect, useState } from "react";
import { Trash2, Archive } from "lucide-react";
import { getMyListingsRequest, deleteListingRequest } from "../api/listings";

export default function MyListings() {
  const [tab, setTab] = useState("active");
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    load();
  }, []);

  function load() {
    setLoading(true);
    getMyListingsRequest()
      .then(setListings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  async function handleDelete(id) {
    if (!confirm("Remove this listing?")) return;
    try {
      await deleteListingRequest(id);
      setListings((prev) => prev.filter((l) => l._id !== id));
    } catch (err) {
      alert(err.message);
    }
  }

  const shown = listings.filter((l) => (tab === "active" ? l.status === "active" : l.status !== "active"));

  return (
    <div className="corkboard-bg min-h-[70vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl text-[var(--color-ink)] mb-6">My listings</h1>

        <div className="flex gap-2 mb-6">
          <TabButton active={tab === "active"} onClick={() => setTab("active")}>Active</TabButton>
          <TabButton active={tab === "archived"} onClick={() => setTab("archived")}>Archived / Sold</TabButton>
        </div>

        {error && <p className="text-sm text-[var(--color-coral)] mb-4">{error}</p>}
        {loading && <p className="text-sm text-[var(--color-ink-soft)]">Loading...</p>}

        {!loading && shown.length === 0 && (
          <p className="text-sm text-[var(--color-ink-soft)]">Nothing here yet.</p>
        )}

        <div className="space-y-3">
          {shown.map((item) => (
            <div key={item._id} className="flyer-card rounded-sm p-4 flex items-center gap-4" style={{ transform: "none" }}>
              <img
                src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop"}
                alt={item.title}
                className="w-16 h-16 object-cover rounded-sm"
              />
              <div className="flex-1">
                <p className="font-display text-base text-[var(--color-ink)]">{item.title}</p>
                <p className="text-xs text-[var(--color-ink-soft)]">
                  {item.status === "active"
                    ? `Expires ${new Date(item.expiresAt).toLocaleDateString()}`
                    : item.status === "sold" ? "Sold" : "Archived — deadline passed"}
                </p>
              </div>
              <p className="font-mono text-sm text-[var(--color-coral)]">₹{item.price}</p>
              {item.status === "active" ? (
                <button onClick={() => handleDelete(item._id)} className="p-2 hover:bg-[var(--color-coral)]/10 text-[var(--color-coral)] rounded-md" title="Delete">
                  <Trash2 size={16} />
                </button>
              ) : (
                <span className="p-2 text-[var(--color-ink-soft)]" title="Archived">
                  <Archive size={16} />
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TabButton({ active, children, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`font-display uppercase text-sm tracking-wide px-4 py-2 rounded-md border transition-colors ${
        active ? "bg-[var(--color-ink)] text-[var(--color-paper)] border-[var(--color-ink)]" : "bg-[#FAF6EC] border-[var(--color-cork)] text-[var(--color-ink)]"
      }`}
    >
      {children}
    </button>
  );
}
