import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { MapPin, Clock, Repeat, MessageCircle, ShoppingCart, Check } from "lucide-react";
import TrustBadge from "../components/TrustBadge";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { getListingByIdRequest } from "../api/listings";
import CartPopup from "../components/CartPopup";

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [added, setAdded] = useState(false);
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCartPopup, setShowCartPopup] = useState(false);

  useEffect(() => {
    setLoading(true);
    getListingByIdRequest(id)
      .then(setListing)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="corkboard-bg min-h-[70vh] flex items-center justify-center text-sm text-[var(--color-ink-soft)]">Loading...</div>;
  }

  if (error || !listing) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <p className="font-display text-xl">This listing has been archived or doesn't exist.</p>
        <Link to="/browse" className="text-[var(--color-coral)] underline text-sm">Back to browse</Link>
      </div>
    );
  }

  async function handleAddToCart() {
    if (!isAuthenticated) {
      window.location.href = "/login";
      return;
    }

    await addToCart(listing);

    setAdded(true);
    setShowCartPopup(true);

    setTimeout(() => {
      setAdded(false);
      setShowCartPopup(false);
    }, 5000);
  }

  return (
    <div className="corkboard-bg min-h-[70vh]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid md:grid-cols-2 gap-10">
        <div className="rounded-sm overflow-hidden aspect-[4/3] bg-[var(--color-paper-dark)]">
          <img
            src={listing.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=450&fit=crop"}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[11px] font-display uppercase tracking-wide text-[var(--color-ink-soft)] bg-[var(--color-paper-dark)] px-2 py-1 rounded-full">
              {listing.category}
            </span>
            {listing.barter && (
              <span className="inline-flex items-center gap-1 text-[11px] font-display uppercase tracking-wide text-[var(--color-sage-dark)] bg-[var(--color-sage)]/15 px-2 py-1 rounded-full">
                <Repeat size={11} /> Barter OK
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl text-[var(--color-ink)] mb-2">{listing.title}</h1>
          <p className="font-mono text-2xl font-semibold text-[var(--color-coral)] mb-4">₹{listing.price}</p>

          <p className="text-[var(--color-ink-soft)] mb-6 leading-relaxed">{listing.description}</p>

          <div className="flex items-center gap-4 text-sm text-[var(--color-ink-soft)] mb-6">
            <span className="flex items-center gap-1"><MapPin size={14} /> {listing.college} · {listing.shift} shift</span>
            <span className="flex items-center gap-1">
              <Clock size={14} /> Expires {new Date(listing.expiresAt).toLocaleDateString()}
            </span>
          </div>

          <div className="flex items-center gap-3 mb-8 p-3 rounded-md bg-[#FAF6EC] border border-[rgba(34,40,59,0.08)]">
            <div className="w-10 h-10 rounded-full bg-[var(--color-mustard)]/30 flex items-center justify-center font-display text-[var(--color-ink)]">
              {listing.seller?.name?.charAt(0) || "?"}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-[var(--color-ink)]">{listing.seller?.name}</p>
              <TrustBadge score={listing.seller?.trustScore ?? 5} />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleAddToCart}
              className="inline-flex items-center gap-2 bg-[var(--color-ink)] text-[var(--color-paper)] font-display uppercase tracking-wide px-6 py-3 rounded-md shadow-[0_3px_0_rgba(34,40,59,0.4)] hover:translate-y-[-1px] transition-transform"
            >
              {added ? <Check size={16} /> : <ShoppingCart size={16} />}
              {added ? "Added!" : "Add to cart"}
            </button>
            {listing.barter && (
              <button className="inline-flex items-center gap-2 bg-[var(--color-sage)] hover:bg-[var(--color-sage-dark)] text-white font-display uppercase tracking-wide px-6 py-3 rounded-md shadow-[0_3px_0_rgba(34,40,59,0.3)] transition-colors">
                <Repeat size={16} /> Propose a barter
              </button>
            )}
            <Link
              to={`/chat?listingId=${listing._id}&sellerId=${listing.seller._id}`}
              className="inline-flex items-center gap-2 border border-[var(--color-ink)] text-[var(--color-ink)] font-display uppercase tracking-wide px-6 py-3 rounded-md hover:bg-[var(--color-ink)] hover:text-[var(--color-paper)] transition-colors"
            >
              <MessageCircle size={16} /> Message seller
            </Link>
          </div>
          <p className="text-xs text-[var(--color-ink-soft)] mt-4">
            For your safety, contact details stay hidden until both sides confirm a deal in chat.
          </p>
          <CartPopup
            show={showCartPopup}
            onClose={() => setShowCartPopup(false)}
          />
        </div>
      </div>
    </div>
  );
}
