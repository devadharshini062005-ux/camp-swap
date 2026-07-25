import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { colleges, shifts } from "../data/listings";
import { registerRequest } from "../api/auth";
import { signUpWithEmail } from "../firebase";
import { useAuth } from "../context/AuthContext";

// Wraps any promise so it can never hang the UI forever.
function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out. Please check your connection and try again.`)), ms)
    ),
  ]);
}

export default function Register() {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", college: colleges[0], shift: shifts[0], password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    let firebaseUser = null;

    try {
      // 1. Create account in Firebase
      const cred = await withTimeout(signUpWithEmail(form.email, form.password), 15000, "Account creation");
      firebaseUser = cred?.user ?? null;

      // 2. Continue existing backend registration
      await withTimeout(registerRequest(form), 15000, "Backend registration");

      navigate("/verify-otp", {
        state: { email: form.email },
      });
    } catch (err) {
      // If the Firebase account was created but the backend call failed,
      // roll it back so retrying doesn't hit "email already in use".
      if (firebaseUser) {
        try {
          await firebaseUser.delete();
        } catch (cleanupErr) {
          console.error("Failed to roll back Firebase user after backend error:", cleanupErr);
        }
      }
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      // Guaranteed to run even if a request hangs past the timeout above.
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setGoogleLoading(true);
    try {
      await withTimeout(loginWithGoogle({ college: form.college, shift: form.shift }), 15000, "Google sign-in");
      navigate("/browse");
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <div className="corkboard-bg min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm bg-[#FAF6EC] border border-[rgba(34,40,59,0.08)] rounded-sm p-8 shadow-[0_10px_20px_-8px_rgba(34,40,59,0.18)]">
        <h1 className="font-display text-2xl text-[var(--color-ink)] mb-1">Join the board</h1>
        <p className="text-sm text-[var(--color-ink-soft)] mb-6">Pick your college and shift so listings match your campus.</p>

        {error && (
          <p className="text-sm text-[var(--color-coral)] bg-[var(--color-coral)]/10 border border-[var(--color-coral)]/30 rounded-md px-3 py-2 mb-4">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">College</label>
            <select value={form.college} onChange={update("college")} className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-white text-sm">
              {colleges.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Shift</label>
            <select value={form.shift} onChange={update("shift")} className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-white text-sm">
              {shifts.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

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
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Full name</label>
            <input required value={form.name} onChange={update("name")}
              className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]" />
          </div>
          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Email</label>
            <input required type="email" placeholder="you@example.com" value={form.email} onChange={update("email")}
              className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]" />
          </div>
          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Password</label>
            <input required type="password" placeholder="At least 6 characters" value={form.password} onChange={update("password")}
              className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]" />
          </div>
          <button type="submit" disabled={submitting} className="w-full bg-[var(--color-mustard)] hover:bg-[var(--color-mustard-dark)] text-[var(--color-ink)] font-display uppercase tracking-wide py-3 rounded-md shadow-[0_3px_0_rgba(34,40,59,0.3)] transition-colors disabled:opacity-60">
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-sm text-center text-[var(--color-ink-soft)] mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-[var(--color-coral)] underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
