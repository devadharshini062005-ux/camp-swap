import { useState } from "react";
import { Repeat, ImagePlus } from "lucide-react";
import { categories, colleges, shifts } from "../data/listings";
import { createListingRequest } from "../api/listings";

export default function Sell() {
  const [barter, setBarter] = useState(false);
  const [posted, setPosted] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [imageData, setImageData] = useState(""); // base64 string, doubles as preview + payload
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: categories[0],
    college: colleges[0],
    shift: shifts[0],
    price: "",
    expiresAt: "",
  });

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Keep it reasonable -- base64 in MongoDB is fine for a student project,
    // but a huge photo will bloat the document. 2MB is a sane cap.
    if (file.size > 2 * 1024 * 1024) {
      setError("Image is too large — please choose one under 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setImageData(reader.result); // e.g. "data:image/png;base64,..."
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!imageData) {
      setError("Please upload a product image.");
      return;
    }

    setSubmitting(true);
    try {
      await createListingRequest({
        ...form,
        price: Number(form.price),
        barter,
        image: imageData,
      });

      setPosted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (posted) {
    return (
      <div className="corkboard-bg min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <h1 className="font-display text-2xl text-[var(--color-ink)] mb-2">Pinned to the board!</h1>
          <p className="text-sm text-[var(--color-ink-soft)] mb-6">
            Your listing is live. It'll auto-archive on its expiry date if it doesn't sell.
          </p>
          <button
            onClick={() => setPosted(false)}
            className="bg-[var(--color-ink)] text-[var(--color-paper)] font-display uppercase tracking-wide px-6 py-3 rounded-md"
          >
            Post another item
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="corkboard-bg min-h-[70vh]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl text-[var(--color-ink)] mb-2">Post an item</h1>
        <p className="text-sm text-[var(--color-ink-soft)] mb-8">
          Fill this out like a flyer — clear photo, honest price, real deadline.
        </p>

        {error && (
          <p className="text-sm text-[var(--color-coral)] bg-[var(--color-coral)]/10 border border-[var(--color-coral)]/30 rounded-md px-3 py-2 mb-4">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="border-2 border-dashed border-[var(--color-cork)] rounded-sm p-8 text-center bg-[#FAF6EC]">
            <ImagePlus size={28} className="mx-auto text-[var(--color-ink-soft)] mb-2" />
            <p className="text-sm text-[var(--color-ink-soft)] mb-2">Upload your product image</p>
            <input type="file" className="text-center cursor-pointer " accept="image/*" onChange={handleImageChange} />

            {imageData && (
              <img src={imageData} alt="Preview" className="mt-4 w-full max-h-64 object-cover rounded-lg border" />
            )}
            <p className="text-[11px] text-[var(--color-ink-soft)] mt-2">Choose an image from your device (under 2MB).</p>
          </div>

          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Title</label>
            <input
              required
              value={form.title}
              onChange={update("title")}
              placeholder="e.g. Data Structures Textbook, 3rd edition"
              className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]"
            />
          </div>

          <div>
            <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Description</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={update("description")}
              placeholder="Condition, why you're selling, what you'd swap for..."
              className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Category</label>
              <select required value={form.category} onChange={update("category")} className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm">
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">College</label>
              <select required value={form.college} onChange={update("college")} className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm">
                {colleges.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Shift</label>
              <select required value={form.shift} onChange={update("shift")} className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm">
                {shifts.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Price (₹)</label>
              <input
                required
                type="number"
                min="0"
                value={form.price}
                onChange={update("price")}
                placeholder="350"
                className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]"
              />
            </div>
            <div>
              <label className="text-xs font-display uppercase tracking-wide text-[var(--color-ink-soft)]">Expires on</label>
              <input
                required
                type="date"
                value={form.expiresAt}
                onChange={update("expiresAt")}
                className="w-full mt-1 px-3 py-2.5 rounded-md border border-[var(--color-cork)] bg-[#FAF6EC] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setBarter(!barter)}
            className={`w-full flex items-center justify-center gap-2 border rounded-md py-2.5 text-sm font-display uppercase tracking-wide transition-colors ${
              barter ? "bg-[var(--color-sage)] text-white border-[var(--color-sage)]" : "bg-[#FAF6EC] border-[var(--color-cork)] text-[var(--color-ink)]"
            }`}
          >
            <Repeat size={15} /> {barter ? "Barter enabled" : "Allow barter offers"}
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[var(--color-mustard)] hover:bg-[var(--color-mustard-dark)] text-[var(--color-ink)] font-display uppercase tracking-wide py-3 rounded-md shadow-[0_3px_0_rgba(34,40,59,0.3)] transition-colors disabled:opacity-60"
          >
            {submitting ? "Posting..." : "Pin to the board"}
          </button>
        </form>
      </div>
    </div>
  );
}