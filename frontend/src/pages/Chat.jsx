import { useEffect, useState } from "react";
import { Send, ShieldCheck } from "lucide-react";
import { getMyThreadsRequest, getThreadRequest, sendMessageRequest } from "../api/messages";
import { useAuth } from "../context/AuthContext";
import { useSearchParams } from "react-router-dom";
import { getListingByIdRequest } from "../api/listings";

export default function Chat() {
  const { user } = useAuth();
  const [threads, setThreads] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const [listingInfo, setListingInfo] = useState(null);

  const listingId = searchParams.get("listingId");
  const sellerId = searchParams.get("sellerId");

  useEffect(() => {
    getMyThreadsRequest()
      .then((data) => {
        console.log("Threads:", data); // <-- Add this
        setThreads(data);

        if (data.length > 0) {
          setActive(data[0]);
        }
      })
      .catch((err) => {
        console.error(err);
        setThreads([]);
      })
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    if (!listingId) return;

    getListingByIdRequest(listingId)
      .then((data) => {
        setListingInfo(data);
      })
      .catch(console.error);
  }, [listingId]);

  useEffect(() => {
    if (!active) return;
    getThreadRequest(active.listing._id, active.otherUser._id)
      .then(setMessages)
      .catch(() => setMessages([]));
  }, [active]);

  async function send(e) {
    e.preventDefault();
    if (!input.trim()) return;

    const finalListingId = active?.listing?._id || listingId;
    const finalRecipientId = active?.otherUser?._id || sellerId; try {
      const msg = await sendMessageRequest({
        listingId: finalListingId,
        recipientId: finalRecipientId,
        text: input,
      });
      setMessages((prev) => [...prev, msg]);
      setInput("");
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="corkboard-bg min-h-[70vh]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl text-[var(--color-ink)] mb-2">Messages</h1>
        <p className="text-xs flex items-center gap-1.5 text-[var(--color-sage-dark)] mb-6">
          <ShieldCheck size={14} /> Phone numbers stay hidden until a deal is confirmed
        </p>

        <div className="grid md:grid-cols-3 gap-4 bg-[#FAF6EC] border border-[rgba(34,40,59,0.08)] rounded-sm overflow-hidden" style={{ minHeight: "480px" }}>
          <div className="border-r border-[rgba(34,40,59,0.08)]">
            {loading ? (
              <p className="p-4 text-sm text-[var(--color-ink-soft)]">Loading...</p>
            ) : threads.length === 0 ? (
              <p className="p-4 text-sm text-[var(--color-ink-soft)]">
                No conversations yet — message a seller from a listing page to start one.
              </p>
            ) : (
              threads.map((t, i) => (
                <button
                  key={i}
                  onClick={() => setActive(t)}
                  className={`w-full text-left px-4 py-3 border-b border-[rgba(34,40,59,0.06)] transition-colors ${active?.otherUser._id === t.otherUser._id ? "bg-[var(--color-mustard)]/20" : "hover:bg-[var(--color-paper-dark)]"
                    }`}
                >
                  <p className="font-display text-sm text-[var(--color-ink)]">{t.otherUser.name}</p>
                  <p className="text-xs text-[var(--color-ink-soft)]">{t.listing.title}</p>
                  <p className="text-xs text-[var(--color-ink-soft)] truncate mt-0.5">{t.lastMessage}</p>
                </button>
              ))
            )}
          </div>

          <div className="md:col-span-2 flex flex-col">
            {active || listingInfo ? (
              <>
                <div className="px-4 py-3 border-b border-[rgba(34,40,59,0.08)]">
                  <p className="font-display text-sm text-[var(--color-ink)]">{active?.otherUser?.name || listingInfo?.seller?.name}</p>
                  <p className="text-xs text-[var(--color-ink-soft)]">Re: {active?.listing?.title || listingInfo?.title}</p>
                </div>
                <div className="flex-1 p-4 space-y-3 overflow-y-auto">
                  {messages.length === 0 && (
                    <p className="text-center text-sm text-[var(--color-ink-soft)]">
                      No messages yet. Start the conversation!
                    </p>
                  )}
                  {messages.map((m) => (
                    <div key={m._id} className={`flex ${m.sender === user?._id ? "justify-end" : "justify-start"}`}>
                      <span
                        className={`max-w-[75%] px-3 py-2 rounded-lg text-sm ${m.sender === user?._id ? "bg-[var(--color-ink)] text-[var(--color-paper)]" : "bg-[var(--color-paper-dark)] text-[var(--color-ink)]"
                          }`}
                      >
                        {m.text}
                      </span>
                    </div>
                  ))}
                </div>
                <form onSubmit={send} className="p-3 border-t border-[rgba(34,40,59,0.08)] flex gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 rounded-md border border-[var(--color-cork)] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-mustard)]"
                  />
                  <button type="submit" className="bg-[var(--color-mustard)] hover:bg-[var(--color-mustard-dark)] p-2.5 rounded-md transition-colors">
                    <Send size={16} />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-sm text-[var(--color-ink-soft)]">
                Select a conversation
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
