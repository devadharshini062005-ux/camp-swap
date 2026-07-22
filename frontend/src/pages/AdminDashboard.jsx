import { useEffect, useState } from "react";
import { Users, Package, ShoppingBag, Flag, Trash2 } from "lucide-react";
import { getListingsRequest } from "../api/listings";
import { getAdminStatsRequest } from "../api/admin";
import { adminRemoveListingRequest } from "../api/admin";

export default function AdminDashboard() {
  const [tab, setTab] = useState("listings");
  const [stats, setStats] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    load();
  }, []);

  function load() {
    setLoading(true);
    Promise.all([getAdminStatsRequest(), getListingsRequest()])
      .then(([s, l]) => {
        setStats(s);
        setListings(l);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  async function handleRemove(id) {
    if (!confirm("Remove this listing as admin?")) return;
    try {
      await adminRemoveListingRequest(id);
      setListings((prev) => prev.filter((l) => l._id !== id));
    } catch (err) {
      alert(err.message);
    }
  }

  const statCards = [
    { label: "Active listings", value: stats?.activeListings ?? "—", icon: Package },
    { label: "Registered users", value: stats?.userCount ?? "—", icon: Users },
    { label: "Total orders", value: stats?.orderCount ?? "—", icon: ShoppingBag },
    { label: "Flagged listings", value: 0, icon: Flag },
  ];

  return (
    <div className="corkboard-bg min-h-[70vh]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl text-[var(--color-ink)] mb-8">Admin dashboard</h1>

        {error && <p className="text-sm text-[var(--color-coral)] mb-4">{error}</p>}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {statCards.map((s) => (
            <div key={s.label} className="bg-[#FAF6EC] border border-[rgba(34,40,59,0.08)] rounded-sm p-4">
              <s.icon size={18} className="text-[var(--color-mustard-dark)] mb-2" />
              <p className="font-display text-2xl text-[var(--color-ink)]">{s.value}</p>
              <p className="text-xs text-[var(--color-ink-soft)]">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mb-6">
          <TabButton active={tab === "listings"} onClick={() => setTab("listings")}>All Listings</TabButton>
        </div>

        {loading ? (
          <p className="text-sm text-[var(--color-ink-soft)]">Loading...</p>
        ) : (
          <div className="space-y-3">
            {listings.map((item) => (
              <div key={item._id} className="flyer-card rounded-sm p-4 flex items-center gap-4" style={{ transform: "none" }}>
                <img
                  src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop"}
                  alt={item.title}
                  className="w-14 h-14 object-cover rounded-sm"
                />
                <div className="flex-1">
                  <p className="font-display text-sm text-[var(--color-ink)]">{item.title}</p>
                  <p className="text-xs text-[var(--color-ink-soft)]">
                    Seller: {item.seller?.name || "Unknown"} · {item.college} ({item.shift})
                  </p>
                </div>
                <p className="font-mono text-sm text-[var(--color-coral)]">₹{item.price}</p>
                <button onClick={() => handleRemove(item._id)} className="p-2 hover:bg-[var(--color-coral)]/10 text-[var(--color-coral)] rounded-md" title="Remove listing">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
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
