import { useMemo, useState } from "react";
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

export default function App() {
  const [authMode, setAuthMode] = useState("register");
  const [authStatus, setAuthStatus] = useState("idle");
  const [authError, setAuthError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessToken, setAccessToken] = useState(
    localStorage.getItem("bpo_access") || ""
  );

  const [customerName, setCustomerName] = useState("");
  const [description, setDescription] = useState("");
  const [ticketId, setTicketId] = useState(null);
  const [ticketStatus, setTicketStatus] = useState("idle");
  const [ticketError, setTicketError] = useState("");

  const isAuthed = Boolean(accessToken);

  const headline = useMemo(
    () => (authMode === "register" ? "Create a quick profile" : "Welcome back"),
    [authMode]
  );

  async function handleAuth(event) {
    event.preventDefault();
    setAuthError("");
    setAuthStatus("loading");

    try {
      const response =
        authMode === "register"
          ? await api.post("/auth/register", {
              email,
              password,
              role: "customer"
            })
          : await api.post("/auth/login", { email, password });

      setAccessToken(response.data.accessToken);
      localStorage.setItem("bpo_access", response.data.accessToken);
      localStorage.setItem("bpo_refresh", response.data.refreshToken || "");
      setAuthStatus("idle");
    } catch (err) {
      setAuthError(formatError(err));
      setAuthStatus("idle");
    }
  }

  async function submitTicket(event) {
    event.preventDefault();
    setTicketError("");
    setTicketStatus("loading");
    setTicketId(null);

    try {
      const ticket = await api.post(
        "/tickets",
        { description, customerName },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      );

      setTicketId(ticket.data.id);
      setTicketStatus("success");
      setDescription("");
    } catch (err) {
      setTicketError(formatError(err));
      setTicketStatus("idle");
    }
  }

  function logout() {
    setAccessToken("");
    localStorage.removeItem("bpo_access");
    localStorage.removeItem("bpo_refresh");
  }

  return (
    <div className="min-h-screen grid-lines">
      <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-12 lg:flex-row lg:items-center lg:gap-16">
        <section className="mb-12 flex-1 animate-float">
          <span className="mb-4 inline-flex items-center rounded-full bg-white/10 px-4 py-1 text-xs uppercase tracking-[0.3em] text-white/70">
            Smart BPO Customer Intake
          </span>
          <h1 className="font-display text-4xl leading-tight text-white sm:text-5xl">
            Share your story. We will route it to the right team instantly.
          </h1>
          <p className="mt-6 max-w-xl text-base text-white/70">
            Sign in or create an account, then submit your message. The triage
            engine scores urgency and places your request at the right priority.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {[
              { label: "Realtime triage", value: "< 1 sec response" },
              { label: "Auto routing", value: "Billing · Tech · General" },
              { label: "Sentiment aware", value: "Anger score 1 - 10" },
              { label: "Secure workflow", value: "JWT + audit logs" }
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <p className="text-xs uppercase tracking-[0.2em] text-white/50">
                  {item.label}
                </p>
                <p className="mt-2 text-lg font-semibold text-white">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="glow-card w-full max-w-xl animate-float rounded-3xl p-8">
          {!isAuthed ? (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-white/60">
                    Ticket Access
                  </p>
                  <h2 className="font-display text-2xl text-white">{headline}</h2>
                </div>
                <button
                  type="button"
                  className="rounded-full border border-white/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-white/70 transition hover:border-white/40"
                  onClick={() =>
                    setAuthMode(authMode === "register" ? "login" : "register")
                  }
                >
                  {authMode === "register"
                    ? "I have an account"
                    : "Create account"}
                </button>
              </div>

              <form className="mt-8 space-y-5" onSubmit={handleAuth}>
                <label className="block text-sm text-white/60">
                  Email address
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/40"
                    placeholder="you@company.com"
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
                    placeholder="Minimum 6 characters"
                  />
                </label>

                {authError && (
                  <div className="rounded-2xl border border-rose-300/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authStatus === "loading"}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {authStatus === "loading" ? "Please wait..." : "Continue"}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-white/60">
                    Customer Dashboard
                  </p>
                  <h2 className="font-display text-2xl text-white">
                    Welcome. Send your message.
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-full border border-white/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-white/70 transition hover:border-white/40"
                >
                  Log out
                </button>
              </div>

              <form className="mt-8 space-y-5" onSubmit={submitTicket}>
                <label className="block text-sm text-white/60">
                  Your name
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/40"
                    placeholder="Riya Sharma"
                  />
                </label>
                <label className="block text-sm text-white/60">
                  Your message
                  <textarea
                    required
                    rows="4"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/40"
                    placeholder="My screen is broken and I need a refund..."
                  />
                </label>

                {ticketError && (
                  <div className="rounded-2xl border border-rose-300/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                    {ticketError}
                  </div>
                )}

                {ticketStatus === "success" && (
                  <div className="rounded-2xl border border-emerald-300/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-50">
                    Ticket submitted. Reference ID: {ticketId}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={ticketStatus === "loading"}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {ticketStatus === "loading" ? "Sending..." : "Send message"}
                </button>
              </form>
            </>
          )}

          <p className="mt-6 text-xs text-white/50">
            We will never share your details. For urgent issues, our AI triage
            prioritizes sentiment score 8-10.
          </p>
        </section>
      </main>
    </div>
  );
}
