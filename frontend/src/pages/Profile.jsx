import { useEffect, useState } from "react";
import { ShieldCheck, Package, Pencil } from "lucide-react";
import TrustBadge from "../components/TrustBadge";
import { useAuth } from "../context/AuthContext";
import { getMyOrdersRequest } from "../api/orders";
import { updateMeRequest } from "../api/auth";
import { colleges, shifts } from "../data/listings";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [tab, setTab] = useState("orders");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [form, setForm] = useState({
    name: user?.name || "", college: user?.college || colleges[0], shift: user?.shift || shifts[0], phone: user?.phone || "",
  });

  useEffect(() => {
    getMyOrdersRequest()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoadingOrders(false));
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      const updated = await updateMeRequest(form);
      setUser((prev) => ({ ...prev, ...updated }));
      setEditing(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="corkboard-bg min-h-[70vh]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full bg-[var(--color-mustard)]/30 flex items-center justify-center font-display text-2xl text-[var(--color-ink)]">
            {user?.name?.charAt(0) || "?"}
          </div>
          <div>
            <h1 className="font-display text-2xl text-[var(--color-ink)]">{user?.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <TrustBadge score={user?.trustScore ?? 5} size="md" />
              <span className="text-xs text-[var(--color-ink-soft)] flex items-center gap-1">
                <ShieldCheck size={12} /> {user?.completedDeals ?? 0} completed deals
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mb-6">
          <TabButton active={tab === "orders"} onClick={() => setTab("orders")}>Order history</TabButton>
          <TabButton active={tab === "details"} onClick={() => setTab("details")}>Account details</TabButton>
        </div>

        {tab === "orders" ? (
          loadingOrders ? (
            <p className="text-sm text-[var(--color-ink-soft)]">Loading orders...</p>
          ) : orders.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-soft)]">No orders yet.</p>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o._id} className="flyer-card rounded-sm p-4 flex items-center gap-4" style={{ transform: "none" }}>
                  <div className="w-10 h-10 rounded-full bg-[var(--color-paper-dark)] flex items-center justify-center">
                    <Package size={18} className="text-[var(--color-ink-soft)]" />
                  </div>
                  <div className="flex-1">
                    <p className="font-display text-sm text-[var(--color-ink)]">
                      {o.items.map((i) => i.title).join(", ")}
                    </p>
                    <p className="text-xs text-[var(--color-ink-soft)] font-mono">{o._id.slice(-8).toUpperCase()}</p>
                  </div>
                  <span
                    className={`text-xs font-display uppercase tracking-wide px-2 py-1 rounded-full ${
                      o.status === "cancelled" ? "bg-[var(--color-coral)]/15 text-[var(--color-coral)]" : "bg-[var(--color-sage)]/20 text-[var(--color-sage-dark)]"
                    }`}
                  >
                    {o.status}
                  </span>
                  <p className="font-mono text-sm w-14 text-right">₹{o.total}</p>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="bg-[#FAF6EC] border border-[rgba(34,40,59,0.08)] rounded-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-display text-lg text-[var(--color-ink)]">Account details</h2>
              <button onClick={() => setEditing(!editing)} className="text-xs font-display uppercase tracking-wide text-[var(--color-coral)] flex items-center gap-1">
                <Pencil size={12} /> {editing ? "Cancel" : "Edit"}
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Name</label>
                <input
                  disabled={!editing}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-white text-sm disabled:opacity-60 disabled:bg-[var(--color-paper-dark)] focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">College</label>
                  <select
                    disabled={!editing}
                    value={form.college}
                    onChange={(e) => setForm({ ...form, college: e.target.value })}
                    className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-white text-sm disabled:opacity-60 disabled:bg-[var(--color-paper-dark)]"
                  >
                    {colleges.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Shift</label>
                  <select
                    disabled={!editing}
                    value={form.shift}
                    onChange={(e) => setForm({ ...form, shift: e.target.value })}
                    className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-white text-sm disabled:opacity-60 disabled:bg-[var(--color-paper-dark)]"
                  >
                    {shifts.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Phone</label>
                <input
                  disabled={!editing}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-white text-sm disabled:opacity-60 disabled:bg-[var(--color-paper-dark)] focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]"
                />
              </div>
              {editing && (
                <button onClick={handleSave} disabled={saving} className="w-full bg-[var(--color-mustard)] hover:bg-[var(--color-mustard-dark)] text-[var(--color-ink)] font-display uppercase tracking-wide py-2.5 rounded-md transition-colors disabled:opacity-60">
                  {saving ? "Saving..." : "Save changes"}
                </button>
              )}
            </div>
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
