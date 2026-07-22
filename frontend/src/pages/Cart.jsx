import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const { items, updateQty, removeFromCart, total } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="corkboard-bg min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <p className="font-display text-2xl text-[var(--color-ink)] mb-2">Your cart is empty.</p>
          <p className="text-sm text-[var(--color-ink-soft)] mb-6">Nothing pinned to your cart yet — go find something good.</p>
          <Link to="/browse" className="inline-flex items-center gap-2 bg-[var(--color-ink)] text-[var(--color-paper)] font-display uppercase tracking-wide px-6 py-3 rounded-md">
            Browse listings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="corkboard-bg min-h-[70vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl text-[var(--color-ink)] mb-8">Your cart</h1>

        <div className="space-y-4 mb-8">
          {items.map((item) => (
            <div key={item.id} className="flyer-card rounded-sm p-4 flex items-center gap-4" style={{ transform: "none" }}>
              <img src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop"} alt={item.title} className="w-20 h-20 object-cover rounded-sm" />
              <div className="flex-1">
                <p className="font-display text-base text-[var(--color-ink)]">{item.title}</p>
                <p className="font-mono text-sm text-[var(--color-coral)]">₹{item.price}</p>
              </div>
              <div className="flex items-center gap-2 border border-[var(--color-cork)] rounded-md px-2 py-1">
                <button onClick={() => updateQty(item.id, item.qty - 1)} className="p-1 hover:text-[var(--color-coral)]">
                  <Minus size={14} />
                </button>
                <span className="w-6 text-center font-mono text-sm">{item.qty}</span>
                <button onClick={() => updateQty(item.id, item.qty + 1)} className="p-1 hover:text-[var(--color-sage-dark)]">
                  <Plus size={14} />
                </button>
              </div>
              <p className="font-mono text-sm w-16 text-right">₹{item.price * item.qty}</p>
              <button onClick={() => removeFromCart(item.id)} className="p-2 text-[var(--color-coral)] hover:bg-[var(--color-coral)]/10 rounded-md">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between bg-[#FAF6EC] border border-[rgba(34,40,59,0.08)] rounded-sm p-5">
          <div>
            <p className="text-sm text-[var(--color-ink-soft)]">Total</p>
            <p className="font-display text-2xl text-[var(--color-ink)]">₹{total}</p>
          </div>
          <button
            onClick={() => navigate("/checkout")}
            className="inline-flex items-center gap-2 bg-[var(--color-mustard)] hover:bg-[var(--color-mustard-dark)] text-[var(--color-ink)] font-display uppercase tracking-wide px-6 py-3 rounded-md shadow-[0_3px_0_rgba(34,40,59,0.3)] transition-colors"
          >
            Checkout <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
