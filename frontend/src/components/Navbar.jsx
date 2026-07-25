import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, ShoppingCart, PlusCircle, MessageCircle, User, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const navLinks = [
  { to: "/browse", label: "Browse" },
  { to: "/sell", label: "Sell" },
  { to: "/my-listings", label: "My Listings" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    `font-display uppercase tracking-wide text-sm px-3 py-2 transition-colors ${
      isActive ? "text-[var(--color-coral)]" : "text-[var(--color-ink)] hover:text-[var(--color-mustard-dark)]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[var(--color-cork)] bg-[var(--color-paper)]/95 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[var(--color-mustard)] rotate-[-6deg] shadow-[0_2px_0_rgba(34,40,59,0.25)] group-hover:rotate-0 transition-transform">
              <span className="font-display font-bold text-[var(--color-ink)] text-lg">C</span>
            </span>
            <span className="font-display font-semibold text-xl tracking-tight text-[var(--color-ink)]">
              Campus<span className="text-[var(--color-coral)]">Swap</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/chat" className="p-2 rounded-full hover:bg-[var(--color-paper-dark)] transition-colors" title="Chat">
              <MessageCircle size={20} className="text-[var(--color-ink)]" />
            </Link>
            <Link to="/cart" className="p-2 rounded-full hover:bg-[var(--color-paper-dark)] transition-colors" title="Cart">
              <ShoppingCart size={20} className="text-[var(--color-ink)]" />
            </Link>
            <Link
              to="/sell"
              className="hidden lg:inline-flex items-center gap-1.5 bg-[var(--color-mustard)] hover:bg-[var(--color-mustard-dark)] text-[var(--color-ink)] font-display uppercase text-sm tracking-wide px-4 py-2 rounded-md shadow-[0_2px_0_rgba(34,40,59,0.3)] transition-colors"
            >
              <PlusCircle size={16} /> Post Item
            </Link>
            <Link to="/profile" className="p-2 rounded-full hover:bg-[var(--color-paper-dark)] transition-colors" title="Profile">
              <User size={20} className="text-[var(--color-ink)]" />
            </Link>
            {user?.role === "admin" && (
              <Link
                to="/admin"
                className="hidden lg:inline-flex items-center gap-1.5 border border-[var(--color-coral)] text-[var(--color-coral)] font-display uppercase text-sm tracking-wide px-3 py-2 rounded-md hover:bg-[var(--color-coral)] hover:text-white transition-colors"
              >
                <ShieldCheck size={14} /> Admin
              </Link>
            )}
            {isAuthenticated ? (
              <button
                onClick={() => {
                  logout();
                  navigate("/");
                }}
                className="font-display uppercase text-sm tracking-wide px-3 py-2 border border-[var(--color-ink)] rounded-md hover:bg-[var(--color-ink)] hover:text-[var(--color-paper)] transition-colors flex items-center gap-1.5"
                title={`Log out ${user?.name || ""}`}
              >
                <LogOut size={14} /> Log Out
              </button>
            ) : (
              <Link
                to="/login"
                className="font-display uppercase text-sm tracking-wide px-3 py-2 border border-[var(--color-ink)] rounded-md hover:bg-[var(--color-ink)] hover:text-[var(--color-paper)] transition-colors"
              >
                Log In
              </Link>
            )}
          </div>

          <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-[var(--color-cork)] bg-[var(--color-paper)] px-4 pb-4">
          <nav className="flex flex-col gap-1 pt-2">
            {navLinks.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
            <NavLink to="/cart" className={linkClass} onClick={() => setOpen(false)}>Cart</NavLink>
            <NavLink to="/chat" className={linkClass} onClick={() => setOpen(false)}>Chat</NavLink>
            <NavLink to="/profile" className={linkClass} onClick={() => setOpen(false)}>Profile</NavLink>
            {user?.role === "admin" && (
              <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>Admin Dashboard</NavLink>
            )}
            {isAuthenticated ? (
              <button
                onClick={() => {
                  logout();
                  setOpen(false);
                  navigate("/");
                }}
                className="text-left font-display uppercase tracking-wide text-sm px-3 py-2 text-[var(--color-ink)]"
              >
                Log Out
              </button>
            ) : (
              <NavLink to="/login" className={linkClass} onClick={() => setOpen(false)}>Log In</NavLink>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
