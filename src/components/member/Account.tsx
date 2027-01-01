"use client";
import { TrialNote } from "@/components/plans/TrialNote";
import { DayBar } from "@/components/plans/DayBar";
import { useEffect, useState } from "react";
import { usePremium } from "@/components/premium/usePremium";
import { TIER_NAME } from "@/lib/plans";
import { untilLine } from "@/lib/premium-member";
import { codeFromHash, emailSignInLink, readMember, signInWithCode, writeMember, type Member } from "@/lib/member";

export function useMember(): Member | null | undefined {
  const [m, set] = useState<Member | null | undefined>(undefined);
  useEffect(() => {
    set(readMember());
    const on = () => set(readMember());
    window.addEventListener("storage", on);
    window.addEventListener("brick-member", on);
    return () => {
      window.removeEventListener("storage", on);
      window.removeEventListener("brick-member", on);
    };
  }, []);
  return m;
}

const NEXT_KEY = "bc:next";
/** Where the person was going when they asked to sign in: read once. */
function takeNext(): string {
  try {
    const n = localStorage.getItem(NEXT_KEY);
    localStorage.removeItem(NEXT_KEY);
    if (n && /^\/[a-z]/.test(n)) return n;
  } catch {}
  return "/collection";
}

export function SignInForm({ compact }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form
      className={compact ? "signin compact" : "signin"}
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        // A press on a plan while signed out comes here with ?next=, and goes back to that plan after the emailed link.
        try {
          const next = new URLSearchParams(location.search).get("next");
          if (next && /^\/[a-z]/.test(next)) localStorage.setItem(NEXT_KEY, next);
          else localStorage.removeItem(NEXT_KEY);
        } catch {}
        const r = await emailSignInLink(email.trim());
        setBusy(false);
        setMsg({ ok: r.ok, text: r.message });
      }}
    >
      <label htmlFor="signin-email">Your email</label>
      <div className="row">
        <input id="signin-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Sending…" : "Email me a sign-in link"}
        </button>
      </div>
      {msg ? <p className={msg.ok ? "ok" : "err"}>{msg.text}</p> : <p className="muted small">No password. We email you a link that works for 20 minutes.</p>}
    </form>
  );
}

export function AccountPanel() {
  const m = useMember();
  const plan = usePremium();
  const member = plan.status === "member" ? plan.info : null;
  if (m === undefined) return <div aria-busy="true" style={{ minHeight: "12rem" }} />;
  if (!m)
    return (
      <div className="card pad">
        <h1>Sign in</h1>
        <TrialNote />
        <p>Sign in to keep your collection on every device, and to get price-drop and back-in-stock emails without confirming each one.</p>
        <SignInForm />
      </div>
    );
  return (
    <div className="card pad">
      <h1>My account</h1>
      <p className="muted">{m.who ? `Signed in as ${m.who}` : "Signed in"}</p>
      <p>
        {member ? `You have ${TIER_NAME[member.level ?? "silver"]}${member.until ? ` until ${untilLine(member.until)}` : ""}.` : "You're on Bronze, the free plan."} <a href="/premium">{member ? "Your tools and billing" : "See the plans"}</a>
      </p>
      <DayBar place="account" className="pl-daily-gap" />
      <ul className="stack">
        <li>
          <a className="btn" href="/collection">
            My collection
          </a>
        </li>
        <li>
          <a className="btn ghost" href="/watches">
            My price alerts
          </a>
        </li>
      </ul>
      <button
        type="button"
        className="linkish"
        onClick={() => {
          writeMember(null);
          window.dispatchEvent(new Event("brick-member"));
        }}
      >
        Sign out
      </button>
    </div>
  );
}

/** The page an emailed link carries as &n= (the one they were going to), or null. */
function carried(hash: string): string | null {
  const n = /[#&]n=([^&]+)/.exec(hash)?.[1];
  const p = n ? decodeURIComponent(n) : "";
  return /^\/(?!\/)[\w\-/?=&.]*$/.test(p) ? p : null;
}

export function VerifyLink() {
  const [state, set] = useState<"working" | "ok" | "err">("working");
  const [msg, setMsg] = useState("");
  useEffect(() => {
    const code = codeFromHash(location.hash);
    const to = carried(location.hash);
    history.replaceState(null, "", location.pathname);
    if (!code) {
      set("err");
      setMsg("This link is missing its code. Ask for a new one.");
      return;
    }
    signInWithCode(code).then((r) => {
      if (r.ok) {
        set("ok");
        window.dispatchEvent(new Event("brick-member"));
        setTimeout(() => {
          const kept = takeNext();
          location.replace(to ?? kept);
        }, 800);
      } else {
        set("err");
        setMsg(r.message);
      }
    });
  }, []);
  return <p className={state === "err" ? "err" : undefined}>{state === "working" ? "Signing you in…" : state === "ok" ? "Signed in. One moment…" : msg}</p>;
}
