import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      navigate("/browse");
    } catch (err) {
      if (err.needsVerification) {
        navigate("/verify-otp", { state: { email: err.email || form.email } });
        return;
      }
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setGoogleLoading(true);
    try {
      await loginWithGoogle(); // no college/shift -- fine for an existing account
      navigate("/browse");
    } catch (err) {
      if (err.isNewUser) {
        setError("No account found for that Google sign-in yet — please use \"Continue with Google\" on the Sign Up page first, so we can ask for your college and shift.");
      } else {
        setError(err.message);
      }
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <div className="corkboard-bg min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm bg-[#FAF6EC] border border-[rgba(34,40,59,0.08)] rounded-sm p-8 shadow-[0_10px_20px_-8px_rgba(34,40,59,0.18)]">
        <h1 className="font-display text-2xl text-[var(--color-ink)] mb-1">Welcome back</h1>
        <p className="text-sm text-[var(--color-ink-soft)] mb-6">Log in to your CampusSwap account.</p>

        {error && (
          <p className="text-sm text-[var(--color-coral)] bg-[var(--color-coral)]/10 border border-[var(--color-coral)]/30 rounded-md px-3 py-2 mb-4">
            {error}
          </p>
        )}

        <button
          onClick={handleGoogle}
          disabled={googleLoading}
          className="w-full flex items-center justify-center gap-2 border border-[var(--color-cork)] bg-white text-[var(--color-ink)] font-display uppercase tracking-wide text-sm py-2.5 rounded-md mb-4 disabled:opacity-60"
        >
          {googleLoading ? "Connecting..." : "Continue with Google"}
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px bg-[var(--color-cork)]" />
          <span className="text-xs text-[var(--color-ink-soft)] font-display uppercase">or</span>
          <div className="flex-1 h-px bg-[var(--color-cork)]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Email</label>
            <input
              required type="email" placeholder="you@example.com"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]"
            />
          </div>
          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Password</label>
            <input
              required type="password" placeholder="••••••••"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]"
            />
          </div>
          <button type="submit" disabled={submitting} className="w-full bg-[var(--color-ink)] text-[var(--color-paper)] font-display uppercase tracking-wide py-3 rounded-md shadow-[0_3px_0_rgba(34,40,59,0.4)] disabled:opacity-60">
            {submitting ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="text-sm text-center text-[var(--color-ink-soft)] mt-6">
          New here?{" "}
          <Link to="/register" className="text-[var(--color-coral)] underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
