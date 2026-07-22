import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { placeOrderRequest } from "../api/orders";
import { createRazorpayOrderRequest, verifyPaymentRequest } from "../api/payment";
import { colleges, shifts } from "../data/listings";
import { loadRazorpayScript } from "../utils/loadRazorpay";

export default function Checkout() {
  const { items, total, clearCartLocal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash_on_pickup");
  const [form, setForm] = useState({
    name: user?.name || "",
    college: user?.college || colleges[0],
    shift: user?.shift || shifts[0],
    meetingSpot: "",
    phone: user?.phone || "",
  });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function payWithRazorpay() {
    const ok = await loadRazorpayScript();
    if (!ok) throw new Error("Couldn't load the payment window. Check your connection and try again.");

    const { orderId, amount, currency, keyId } = await createRazorpayOrderRequest();

    return new Promise((resolve, reject) => {
      const rzp = new window.Razorpay({
        key: keyId,
        amount,
        currency,
        order_id: orderId,
        name: "CampusSwap",
        description: `Order for ${items.length} item${items.length !== 1 ? "s" : ""}`,
        prefill: { name: form.name, email: user?.email, contact: form.phone },
        theme: { color: "#C98C24" },
        handler: async (response) => {
          try {
            await verifyPaymentRequest({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              pickup: form,
            });
            resolve();
          } catch (err) {
            reject(err);
          }
        },
        modal: {
          ondismiss: () => reject(new Error("Payment window closed before completing.")),
        },
      });
      rzp.open();
    });
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (paymentMethod === "razorpay") {
        await payWithRazorpay();
      } else {
        await placeOrderRequest({ pickup: form, paymentMethod: "cash_on_pickup" });
      }
      clearCartLocal();
      setConfirmed(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmed) {
    return (
      <div className="corkboard-bg min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <CheckCircle2 size={48} className="mx-auto text-[var(--color-sage)] mb-4" />
          <h1 className="font-display text-2xl text-[var(--color-ink)] mb-2">Order confirmed!</h1>
          <p className="text-sm text-[var(--color-ink-soft)] mb-6">
            A confirmation email is on its way. The seller has been notified — meet at your chosen
            spot to complete the pickup.
          </p>
          <button onClick={() => navigate("/browse")} className="bg-[var(--color-ink)] text-[var(--color-paper)] font-display uppercase tracking-wide px-6 py-3 rounded-md">
            Keep browsing
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="corkboard-bg min-h-[70vh] flex items-center justify-center">
        <p className="font-display text-xl text-[var(--color-ink)]">Your cart is empty — nothing to check out.</p>
      </div>
    );
  }
 
  return (
    <div className="corkboard-bg min-h-[70vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 grid md:grid-cols-5 gap-8">
        <form onSubmit={handlePlaceOrder} className="md:col-span-3 space-y-4">
          <h1 className="font-display text-2xl text-[var(--color-ink)] mb-2">Pickup details</h1>

          {error && (
            <p className="text-sm text-[var(--color-coral)] bg-[var(--color-coral)]/10 border border-[var(--color-coral)]/30 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Full name</label>
            <input required name="name" value={form.name} onChange={handleChange}
              className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">College</label>
              <select required name="college" value={form.college} onChange={handleChange}
                className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm">
                {colleges.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Shift</label>
              <select required name="shift" value={form.shift} onChange={handleChange}
                className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm">
                {shifts.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Meeting spot on campus</label>
            <input required name="meetingSpot" value={form.meetingSpot} onChange={handleChange}
              placeholder="e.g. Near the library entrance, Gate 2"
              className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]" />
          </div>

          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Phone number</label>
            <input required name="phone" value={form.phone} onChange={handleChange}
              className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]" />
          </div>

          <div className="pt-2">
            <p className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)] mb-2">Payment</p>
            <div className="flex gap-3">
              <label className={`flex-1 flex items-center gap-2 border rounded-md px-3 py-2.5 text-sm cursor-pointer ${paymentMethod === "cash_on_pickup" ? "border-[var(--color-mustard-dark)] bg-[var(--color-mustard)]/10" : "border-[var(--color-cork)] bg-[#FAF6EC]"}`}>
                <input type="radio" name="paymentMethod" checked={paymentMethod === "cash_on_pickup"} onChange={() => setPaymentMethod("cash_on_pickup")} />
                Cash on pickup
              </label>
              <label className={`flex-1 flex items-center gap-2 border rounded-md px-3 py-2.5 text-sm cursor-pointer ${paymentMethod === "razorpay" ? "border-[var(--color-mustard-dark)] bg-[var(--color-mustard)]/10" : "border-[var(--color-cork)] bg-[#FAF6EC]"}`}>
                <input type="radio" name="paymentMethod" checked={paymentMethod === "razorpay"} onChange={() => setPaymentMethod("razorpay")} />
                Pay online (Razorpay)
              </label>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="w-full mt-4 bg-[var(--color-mustard)] hover:bg-[var(--color-mustard-dark)] text-[var(--color-ink)] font-display uppercase tracking-wide py-3 rounded-md shadow-[0_3px_0_rgba(34,40,59,0.3)] transition-colors disabled:opacity-60">
            {submitting
              ? paymentMethod === "razorpay" ? "Opening payment..." : "Placing order..."
              : paymentMethod === "razorpay" ? `Pay ₹${total}` : `Place order · ₹${total}`}
          </button>
        </form>

        <div className="md:col-span-2">
          <div className="bg-[#FAF6EC] border border-[rgba(34,40,59,0.08)] rounded-sm p-5 sticky top-24">
            <h2 className="font-display text-lg text-[var(--color-ink)] mb-4">Order summary</h2>
            <div className="space-y-2 mb-4">
              {items.map((i) => (
                <div key={i.id} className="flex justify-between text-sm">
                  <span className="text-[var(--color-ink-soft)]">{i.title} × {i.qty}</span>
                  <span className="font-mono">₹{i.price * i.qty}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-dashed border-[var(--color-cork)] pt-3 flex justify-between font-display text-lg">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}