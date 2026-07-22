import { Link } from "react-router-dom";
import { MapPin, Clock, Repeat } from "lucide-react";
import TrustBadge from "./TrustBadge";

// Deterministic slight rotation per card id so flyers look pinned, not chaotic
function rotationFor(id) {
  const angles = [-2.5, 1.5, -1, 2, -1.8, 1];
  const seed = typeof id === "string" ? id.charCodeAt(id.length - 1) : id;
  return angles[seed % angles.length];
}

function formatExpiry(listing) {
  // Supports both the mock data shape (expiresIn: "5 days") and the real API shape (expiresAt: ISO date)
  if (listing.expiresIn) return listing.expiresIn;
  if (!listing.expiresAt) return "";
  const days = Math.ceil((new Date(listing.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
  if (days <= 0) return "expiring today";
  return `${days} day${days !== 1 ? "s" : ""}`;
}

export default function ListingCard({ listing }) {
  const id = listing._id ?? listing.id;
  const rotate = rotationFor(id);
  const trustScore = listing.trustScore ?? listing.seller?.trustScore ?? 5.0;

  return (
    <Link
      to={`/listing/${id}`}
      className="flyer-card block rounded-sm p-3 pt-5"
      
    >
      <span className="pin-dot" />
      <div className="overflow-hidden rounded-sm mb-3 aspect-[4/3] bg-[var(--color-paper-dark)]">
        <img
          src={listing.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=450&fit=crop"}
          alt={listing.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>

      <h3 className="font-display text-base leading-tight text-[var(--color-ink)] mb-1">
        {listing.title}
      </h3>

      <div className="flex items-center justify-between mb-2">
        <span className="font-mono font-semibold text-[var(--color-coral)]">₹{listing.price}</span>
        {listing.barter && (
          <span className="inline-flex items-center gap-1 text-[11px] font-display uppercase tracking-wide text-[var(--color-sage-dark)] bg-[var(--color-sage)]/15 px-2 py-0.5 rounded-full">
            <Repeat size={11} /> Barter OK
          </span>
        )}
      </div>

      <p className="text-xs text-[var(--color-ink-soft)] line-clamp-2 mb-3">{listing.description}</p>

      <div className="flex items-center justify-between text-[11px] text-[var(--color-ink-soft)] border-t border-dashed border-[var(--color-cork)] pt-2">
        <span className="flex items-center gap-1">
          <MapPin size={12} /> {listing.college} · {listing.shift}
        </span>
        <span className="flex items-center gap-1">
          <Clock size={12} /> {formatExpiry(listing)}
        </span>
      </div>

      <div className="mt-2">
        <TrustBadge score={trustScore} />
      </div>
    </Link>
  );
}
