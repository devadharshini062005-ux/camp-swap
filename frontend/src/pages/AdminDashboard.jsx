import { useEffect, useState } from "react";
import { Users, Package, ShoppingBag, Flag, Trash2, ShieldCheck } from "lucide-react";
import { getListingsRequest } from "../api/listings";
import { getAdminStatsRequest, adminRemoveListingRequest, getAllUsersRequest, getAllOrdersRequest } from "../api/admin";

export default function AdminDashboard() {
  const [tab, setTab] = useState("listings");
  const [stats, setStats] = useState(null);
  const [listings, setListings] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminStatsRequest().then(setStats).catch((err) => setError(err.message));
    loadListings();
  }, []);

  function loadListings() {
    setLoading(true);
    getListingsRequest()
      .then(setListings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  function loadUsers() {
    if (users.length > 0) return; 
    setLoading(true);
    getAllUsersRequest()
      .then(setUsers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  function loadOrders() {
    if (orders.length > 0) return;
    setLoading(true);
    getAllOrdersRequest()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  function switchTab(next) {
    setTab(next);
    setError("");
    if (next === "listings") loadListings();
    if (next === "users") loadUsers();
    if (next === "orders") loadOrders();
  }

  async function handleRemoveListing(id) {
    if (!confirm("Remove this listing as admin?")) return;
    try {
      await adminRemoveListingRequest(id);
      setListings((prev) => prev.filter((l) => l._id !== id));
      setStats((prev) => prev && { ...prev, activeListings: prev.activeListings - 1 });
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
          <TabButton active={tab === "listings"} onClick={() => switchTab("listings")}>Listings</TabButton>
          <TabButton active={tab === "users"} onClick={() => switchTab("users")}>Users</TabButton>
          <TabButton active={tab === "orders"} onClick={() => switchTab("orders")}>Orders</TabButton>
        </div>

        {loading ? (
          <p className="text-sm text-[var(--color-ink-soft)]">Loading...</p>
        ) : tab === "listings" ? (
          <ListingsTab listings={listings} onRemove={handleRemoveListing} />
        ) : tab === "users" ? (
          <UsersTab users={users} />
        ) : (
          <OrdersTab orders={orders} />
        )}
      </div>
    </div>
  );
}

function ListingsTab({ listings, onRemove }) {
  if (listings.length === 0) return <p className="text-sm text-[var(--color-ink-soft)]">No listings.</p>;
  return (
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
          <button onClick={() => onRemove(item._id)} className="p-2 hover:bg-[var(--color-coral)]/10 text-[var(--color-coral)] rounded-md" title="Remove listing">
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

function UsersTab({ users }) {
  if (users.length === 0) return <p className="text-sm text-[var(--color-ink-soft)]">No users found.</p>;
  return (
    <div className="space-y-3">
      {users.map((u) => (
        <div key={u._id} className="flyer-card rounded-sm p-4 flex items-center gap-4" style={{ transform: "none" }}>
          <div className="w-10 h-10 rounded-full bg-[var(--color-mustard)]/30 flex items-center justify-center font-display text-[var(--color-ink)]">
            {u.name?.charAt(0) || "?"}
          </div>
          <div className="flex-1">
            <p className="font-display text-sm text-[var(--color-ink)]">
              {u.name} {u.role === "admin" && <span className="text-[10px] text-[var(--color-coral)] uppercase ml-1">Admin</span>}
            </p>
            <p className="text-xs text-[var(--color-ink-soft)]">{u.email} · {u.college} ({u.shift})</p>
          </div>
          <span className="flex items-center gap-1 text-xs text-[var(--color-sage-dark)]">
            <ShieldCheck size={12} /> {u.trustScore?.toFixed(1) ?? "5.0"}
          </span>
          <span className="text-xs text-[var(--color-ink-soft)]">{u.completedDeals ?? 0} deals</span>
        </div>
      ))}
    </div>
  );
}

function OrdersTab({ orders }) {
  if (orders.length === 0) return <p className="text-sm text-[var(--color-ink-soft)]">No orders yet.</p>;
  return (
    <div className="space-y-3">
      {orders.map((o) => (
        <div key={o._id} className="flyer-card rounded-sm p-4 flex items-center gap-4" style={{ transform: "none" }}>
          <div className="flex-1">
            <p className="font-display text-sm text-[var(--color-ink)]">
              {o.items?.map((i) => i.title).join(", ")}
            </p>
            <p className="text-xs text-[var(--color-ink-soft)]">
              {o.buyer?.name} ({o.buyer?.email}) · {o._id.slice(-8).toUpperCase()}
            </p>
          </div>
          <span
            className={`text-xs font-display uppercase tracking-wide px-2 py-1 rounded-full ${
              o.status === "cancelled" ? "bg-[var(--color-coral)]/15 text-[var(--color-coral)]" : "bg-[var(--color-sage)]/20 text-[var(--color-sage-dark)]"
            }`}
          >
            {o.status}
          </span>
          <span className="text-xs text-[var(--color-ink-soft)]">{o.paymentMethod === "razorpay" ? "Paid online" : "Cash"}</span>
          <p className="font-mono text-sm w-16 text-right">₹{o.total}</p>
        </div>
      ))}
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
