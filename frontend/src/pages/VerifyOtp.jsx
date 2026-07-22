import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { verifyOtpRequest, resendOtpRequest } from "../api/auth";
import { useAuth } from "../context/AuthContext";

export default function VerifyOtp() {
  const { completeAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await verifyOtpRequest({ email, otp });
      completeAuth(data);
      navigate("/browse");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setError("");
    setInfo("");
    setResending(true);
    try {
      await resendOtpRequest({ email });
      setInfo("A new code has been sent to your email.");
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  }

  if (!email) {
    return (
      <div className="corkboard-bg min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="font-display text-xl text-[var(--color-ink)] mb-2">Nothing to verify.</p>
          <Link to="/register" className="text-[var(--color-coral)] underline text-sm">Back to sign up</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="corkboard-bg min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm bg-[#FAF6EC] border border-[rgba(34,40,59,0.08)] rounded-sm p-8 shadow-[0_10px_20px_-8px_rgba(34,40,59,0.18)]">
        <h1 className="font-display text-2xl text-[var(--color-ink)] mb-1">Check your email</h1>
        <p className="text-sm text-[var(--color-ink-soft)] mb-6">
          We sent a 6-digit code to <strong>{email}</strong>.
        </p>

        {error && (
          <p className="text-sm text-[var(--color-coral)] bg-[var(--color-coral)]/10 border border-[var(--color-coral)]/30 rounded-md px-3 py-2 mb-4">
            {error}
          </p>
        )}
        {info && (
          <p className="text-sm text-[var(--color-sage-dark)] bg-[var(--color-sage)]/10 border border-[var(--color-sage)]/30 rounded-md px-3 py-2 mb-4">
            {info}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Verification code</label>
            <input
              required maxLength={6} inputMode="numeric" placeholder="123456"
              value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-white text-center text-2xl font-mono tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]"
            />
          </div>
          <button type="submit" disabled={submitting || otp.length !== 6} className="w-full bg-[var(--color-ink)] text-[var(--color-paper)] font-display uppercase tracking-wide py-3 rounded-md shadow-[0_3px_0_rgba(34,40,59,0.4)] disabled:opacity-60">
            {submitting ? "Verifying..." : "Verify & continue"}
          </button>
        </form>

        <button onClick={handleResend} disabled={resending} className="text-sm text-center w-full text-[var(--color-coral)] underline mt-4 disabled:opacity-60">
          {resending ? "Sending..." : "Resend code"}
        </button>
      </div>
    </div>
  );
}
