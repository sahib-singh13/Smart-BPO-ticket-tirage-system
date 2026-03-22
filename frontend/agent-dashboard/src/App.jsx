import { useEffect, useMemo, useState } from "react";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost";

const api = axios.create({
  baseURL: `${API_BASE}/api`
});

function formatError(err) {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  return "Something went wrong. Please try again.";
}

function sentimentLabel(score) {
  if (score === null || score === undefined) return "Pending";
  if (score >= 8) return "Critical";
  if (score >= 5) return "Elevated";
  return "Normal";
}

function sentimentClass(score) {
  if (score === null || score === undefined) return "bg-white/10 text-white/70";
  if (score >= 8) return "bg-rose-500/20 text-rose-100 border-rose-400/40";
  if (score >= 5) return "bg-amber-500/20 text-amber-100 border-amber-400/40";
  return "bg-emerald-500/20 text-emerald-100 border-emerald-400/40";
}

export default function App() {
  const [authMode, setAuthMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessToken, setAccessToken] = useState(
    localStorage.getItem("bpo_agent_access") || ""
  );
  const [tickets, setTickets] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [lastSync, setLastSync] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);

  const isAuthed = Boolean(accessToken);

  const heading = useMemo(
    () => (isAuthed ? "Live ticket intelligence" : "Agent access"),
    [isAuthed]
  );

  async function handleAuth(event) {
    event.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const response =
        authMode === "register"
          ? await api.post("/auth/register", {
              email,
              password,
              role: "agent"
            })
          : await api.post("/auth/login", { email, password });

      setAccessToken(response.data.accessToken);
      localStorage.setItem("bpo_agent_access", response.data.accessToken);
      setStatus("idle");
    } catch (err) {
      setError(formatError(err));
      setStatus("idle");
    }
  }

  async function fetchTickets() {
    if (!accessToken) return;
    try {
      const response = await api.get("/tickets", {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });
      setTickets(response.data || []);
      setLastSync(new Date());
    } catch (err) {
      setError(formatError(err));
    }
  }

  useEffect(() => {
    if (!accessToken) return;
    fetchTickets();
    const id = setInterval(fetchTickets, 5000);
    return () => clearInterval(id);
  }, [accessToken]);

  function logout() {
    setAccessToken("");
    localStorage.removeItem("bpo_agent_access");
  }

  return (
    <div className="min-h-screen px-6 py-12">
      <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10">
        <header className="animate-rise">
          <span className="mb-4 inline-flex items-center rounded-full bg-white/10 px-4 py-1 text-xs uppercase tracking-[0.3em] text-white/70">
            Smart BPO Agent Desk
          </span>
          <h1 className="font-display text-4xl text-white sm:text-5xl">
            {heading}
          </h1>
          <p className="mt-4 max-w-2xl text-white/70">
            Create or sign in to access the live queue. Click any ticket to view
            the full customer message.
          </p>
        </header>

        {!isAuthed ? (
          <section className="dashboard-panel animate-rise w-full max-w-xl rounded-3xl p-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl text-white">Sign in</h2>
                <p className="mt-2 text-sm text-white/60">
                  Use your agent account to view incoming tickets.
                </p>
              </div>
              <button
                type="button"
                className="rounded-full border border-white/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-white/70 transition hover:border-white/40"
                onClick={() =>
                  setAuthMode(authMode === "register" ? "login" : "register")
                }
              >
                {authMode === "register" ? "I have an account" : "Create account"}
              </button>
            </div>

            <form className="mt-6 space-y-4" onSubmit={handleAuth}>
              <label className="block text-sm text-white/60">
                Email address
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/40"
                />
              </label>
              <label className="block text-sm text-white/60">
                Password
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/40"
                />
              </label>
              {error && (
                <div className="rounded-2xl border border-rose-300/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {status === "loading"
                  ? "Please wait..."
                  : authMode === "register"
                  ? "Create account"
                  : "Access dashboard"}
              </button>
            </form>
          </section>
        ) : (
          <section className="dashboard-panel animate-rise rounded-3xl p-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-display text-2xl text-white">Queue overview</h2>
                <p className="mt-1 text-sm text-white/60">
                  Updated {lastSync ? lastSync.toLocaleTimeString() : "just now"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={fetchTickets}
                  className="rounded-full border border-white/15 px-4 py-2 text-xs uppercase tracking-[0.2em] text-white/70 transition hover:border-white/40"
                >
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-full bg-white px-4 py-2 text-xs uppercase tracking-[0.2em] text-ink transition hover:-translate-y-0.5"
                >
                  Log out
                </button>
              </div>
            </div>

            {error && (
              <div className="mt-6 rounded-2xl border border-rose-300/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {error}
              </div>
            )}

            <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
              <table className="w-full border-collapse text-left text-sm text-white/80">
                <thead className="bg-white/5 text-xs uppercase tracking-[0.2em] text-white/60">
                  <tr>
                    <th className="px-4 py-3">Ticket</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Severity</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-4 py-6 text-center text-white/50"
                      >
                        No tickets yet. Keep this tab open for live updates.
                      </td>
                    </tr>
                  ) : (
                    tickets.map((ticket) => (
                      <tr
                        key={ticket.id}
                        onClick={() => setSelectedTicket(ticket)}
                        className="cursor-pointer border-t border-white/5 transition hover:bg-white/5"
                      >
                        <td className="px-4 py-4 font-semibold text-white">
                          {ticket.id?.slice(0, 8)}
                        </td>
                        <td className="px-4 py-4">
                          {ticket.customerName || "Customer"}
                        </td>
                        <td className="px-4 py-4">
                          {ticket.category || "Pending"}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${sentimentClass(
                              ticket.sentimentScore
                            )}`}
                          >
                            {sentimentLabel(ticket.sentimentScore)}
                            {ticket.sentimentScore
                              ? `(${ticket.sentimentScore})`
                              : ""}
                          </span>
                        </td>
                        <td className="px-4 py-4">{ticket.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-6">
          <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-[#111827] p-6 text-white shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-white/60">
                  Ticket message
                </p>
                <h3 className="mt-2 font-display text-2xl">
                  {selectedTicket.customerName || "Customer"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="rounded-full border border-white/15 px-3 py-2 text-xs uppercase tracking-[0.2em] text-white/70"
              >
                Close
              </button>
            </div>
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/80">
              {selectedTicket.description}
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-xs uppercase tracking-[0.2em] text-white/60">
              <span>Category: {selectedTicket.category || "Pending"}</span>
              <span>
                Severity: {selectedTicket.sentimentScore ?? "Pending"}
              </span>
              <span>Status: {selectedTicket.status}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
