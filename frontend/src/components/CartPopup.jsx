import { Check, ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function CartPopup({ show, onClose }) {
  const navigate = useNavigate();

  if (!show) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-5 duration-300">
      <div className="flex items-center gap-4 rounded-md border border-[rgba(34,40,59,0.12)] bg-[var(--color-paper)] px-5 py-4 shadow-[0_5px_18px_rgba(34,40,59,0.18)]">
        
        <div className="flex items-center gap-2 text-[var(--color-ink)]">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-sage)]/20">
            <Check size={16} className="text-[var(--color-sage-dark)]" />
          </div>

          <div>
            <p className="font-display text-sm uppercase tracking-wide">
              Added to Cart
            </p>
            <p className="text-xs text-[var(--color-ink-soft)]">
              Your item is ready for checkout.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            navigate("/cart");
            onClose();
          }}
          className="inline-flex items-center gap-2 bg-[var(--color-ink)] text-[var(--color-paper)] font-display uppercase tracking-wide px-5 py-2 rounded-md shadow-[0_3px_0_rgba(34,40,59,0.4)] hover:translate-y-[-1px] transition-transform"
        >
          <ShoppingCart size={15} />
          View Cart
        </button>
      </div>
    </div>
  );
}