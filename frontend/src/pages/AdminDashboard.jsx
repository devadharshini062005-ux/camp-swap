import { useEffect, useState } from "react";
import { Users, Package, ShoppingBag, Flag, Trash2, ShieldCheck, Pencil, Ban, ShieldOff, X } from "lucide-react";
import { getListingsRequest, updateListingRequest } from "../api/listings";
import {
  getAdminStatsRequest,
  adminRemoveListingRequest,
  getAllUsersRequest,
  getAllOrdersRequest,
  toggleBanUserRequest,
  updateUserRoleRequest,
  updateOrderStatusRequest,
} from "../api/admin";
import { categories, colleges, shifts } from "../data/listings";

const ORDER_STATUSES = ["placed", "confirmed", "delivered", "cancelled"];

export default function AdminDashboard() {
  const [tab, setTab] = useState("listings");
  const [stats, setStats] = useState(null);
  const [listings, setListings] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingListing, setEditingListing] = useState(null);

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
    setLoading(true);
    getAllUsersRequest()
      .then(setUsers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  function loadOrders() {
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
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleSaveListing(updated) {
    try {
      const saved = await updateListingRequest(updated._id, updated);
      setListings((prev) => prev.map((l) => (l._id === saved._id ? saved : l)));
      setEditingListing(null);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleToggleBan(userId) {
    try {
      const { isBanned } = await toggleBanUserRequest(userId);
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, isBanned } : u)));
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleToggleRole(u) {
    const nextRole = u.role === "admin" ? "student" : "admin";
    if (!confirm(`Make ${u.name} ${nextRole === "admin" ? "an admin" : "a regular student"}?`)) return;
    try {
      const { role } = await updateUserRoleRequest(u._id, nextRole);
      setUsers((prev) => prev.map((x) => (x._id === u._id ? { ...x, role } : x)));
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleStatusChange(orderId, status) {
    try {
      const updated = await updateOrderStatusRequest(orderId, status);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updated : o)));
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
          <ListingsTab listings={listings} onRemove={handleRemoveListing} onEdit={setEditingListing} />
        ) : tab === "users" ? (
          <UsersTab users={users} onToggleBan={handleToggleBan} onToggleRole={handleToggleRole} />
        ) : (
          <OrdersTab orders={orders} onStatusChange={handleStatusChange} />
        )}
      </div>

      {editingListing && (
        <EditListingModal
          listing={editingListing}
          onClose={() => setEditingListing(null)}
          onSave={handleSaveListing}
        />
      )}
    </div>
  );
}

function ListingsTab({ listings, onRemove, onEdit }) {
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
          <button onClick={() => onEdit(item)} className="p-2 hover:bg-[var(--color-mustard)]/20 text-[var(--color-mustard-dark)] rounded-md" title="Edit listing">
            <Pencil size={16} />
          </button>
          <button onClick={() => onRemove(item._id)} className="p-2 hover:bg-[var(--color-coral)]/10 text-[var(--color-coral)] rounded-md" title="Remove listing">
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

function UsersTab({ users, onToggleBan, onToggleRole }) {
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
              {u.name}{" "}
              {u.role === "admin" && <span className="text-[10px] text-[var(--color-coral)] uppercase ml-1">Admin</span>}
              {u.isBanned && <span className="text-[10px] text-white bg-[var(--color-coral)] px-1.5 py-0.5 rounded-full uppercase ml-1">Banned</span>}
            </p>
            <p className="text-xs text-[var(--color-ink-soft)]">{u.email} · {u.college} ({u.shift})</p>
          </div>
          <span className="flex items-center gap-1 text-xs text-[var(--color-sage-dark)]">
            <ShieldCheck size={12} /> {u.trustScore?.toFixed(1) ?? "5.0"}
          </span>
          <button
            onClick={() => onToggleRole(u)}
            className="text-xs font-display uppercase tracking-wide px-2 py-1 rounded-md border border-[var(--color-cork)] hover:bg-[var(--color-paper-dark)]"
            title={u.role === "admin" ? "Demote to student" : "Promote to admin"}
          >
            {u.role === "admin" ? "Demote" : "Promote"}
          </button>
          <button
            onClick={() => onToggleBan(u._id)}
            className={`p-2 rounded-md ${u.isBanned ? "text-[var(--color-sage-dark)] hover:bg-[var(--color-sage)]/10" : "text-[var(--color-coral)] hover:bg-[var(--color-coral)]/10"}`}
            title={u.isBanned ? "Unban user" : "Ban user"}
          >
            {u.isBanned ? <ShieldOff size={16} /> : <Ban size={16} />}
          </button>
        </div>
      ))}
    </div>
  );
}

function OrdersTab({ orders, onStatusChange }) {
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
          <span className="text-xs text-[var(--color-ink-soft)]">{o.paymentMethod === "razorpay" ? "Paid online" : "Cash"}</span>
          <p className="font-mono text-sm w-16 text-right">₹{o.total}</p>
          <select
            value={o.status}
            onChange={(e) => onStatusChange(o._id, e.target.value)}
            className="text-xs font-display uppercase tracking-wide px-2 py-1.5 rounded-md border border-[var(--color-cork)] bg-white"
          >
            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}

function EditListingModal({ listing, onClose, onSave }) {
  const [form, setForm] = useState({
    title: listing.title,
    description: listing.description,
    category: listing.category,
    college: listing.college,
    shift: listing.shift,
    price: listing.price,
    image: listing.image || "",
  });
  const [saving, setSaving] = useState(false);

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    await onSave({ _id: listing._id, ...form, price: Number(form.price) });
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-[#FAF6EC] rounded-sm p-6 w-full max-w-md max-h-[85vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-display text-xl text-[var(--color-ink)]">Edit listing</h2>
          <button onClick={onClose} className="p-1 hover:bg-[var(--color-paper-dark)] rounded-md">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Title</label>
            <input required value={form.title} onChange={update("title")}
              className="w-full mt-1 px-3 py-2 rounded-md border border-[var(--color-cork)] bg-white text-sm" />
          </div>
          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Description</label>
            <textarea required rows={2} value={form.description} onChange={update("description")}
              className="w-full mt-1 px-3 py-2 rounded-md border border-[var(--color-cork)] bg-white text-sm" />
          </div>
          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Image URL (paste to replace)</label>
            <input value={form.image} onChange={update("image")}
              className="w-full mt-1 px-3 py-2 rounded-md border border-[var(--color-cork)] bg-white text-sm" />
            {form.image && <img src={form.image} alt="Preview" className="mt-2 w-full max-h-40 object-cover rounded-md" />}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Category</label>
              <select value={form.category} onChange={update("category")} className="w-full mt-1 px-3 py-2 rounded-md border border-[var(--color-cork)] bg-white text-sm">
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Price (₹)</label>
              <input required type="number" min="0" value={form.price} onChange={update("price")}
                className="w-full mt-1 px-3 py-2 rounded-md border border-[var(--color-cork)] bg-white text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">College</label>
              <select value={form.college} onChange={update("college")} className="w-full mt-1 px-3 py-2 rounded-md border border-[var(--color-cork)] bg-white text-sm">
                {colleges.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Shift</label>
              <select value={form.shift} onChange={update("shift")} className="w-full mt-1 px-3 py-2 rounded-md border border-[var(--color-cork)] bg-white text-sm">
                {shifts.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <button type="submit" disabled={saving} className="w-full bg-[var(--color-mustard)] hover:bg-[var(--color-mustard-dark)] text-[var(--color-ink)] font-display uppercase tracking-wide py-2.5 rounded-md mt-2 disabled:opacity-60">
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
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
