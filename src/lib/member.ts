// ACCOUNTS, ALERTS AND THE COLLECTION live in the family's ONE shared service (owner, 2026-11-28: "reuse the existing alert engine,
// do not build a second one"; the same auth as RiftCompare). This site has no database and no mail key: a signed-in member's
// browser holds one token the service signed for this site, and every call goes to the service's /api/sister-premium/* and
// /api/sister-alerts, which re-read the account each time. The service is white-labelled: nothing on this site names it
// (owner, 2026-11-25). Port of ScentCompare's lib/premium-member.ts.
export const SERVICE = "https://riftcompare.com";
export const SITE_KEY = "brick";
export const STORE_KEY = "brick_member_v1";

export interface Member {
  t: string;
  who: string;
  checkedAt: number;
}

export function readMember(): Member | null {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) || "null") as Partial<Member> | null;
    return v && typeof v.t === "string" && v.t ? { t: v.t, who: typeof v.who === "string" ? v.who : "", checkedAt: Number(v.checkedAt) || 0 } : null;
  } catch {
    return null;
  }
}

export function writeMember(v: Member | null) {
  try {
    if (v) localStorage.setItem(STORE_KEY, JSON.stringify(v));
    else localStorage.removeItem(STORE_KEY);
  } catch {
    /* private window: sign in again next time */
  }
}

type Answer = { ok?: boolean; error?: string; token?: string; who?: string; sent?: boolean; [k: string]: unknown };

async function call(path: string, body: unknown): Promise<{ status: number; j: Answer }> {
  try {
    const r = await fetch(`${SERVICE}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), credentials: "omit" });
    return { status: r.status, j: ((await r.json().catch(() => ({}))) as Answer) || {} };
  } catch {
    return { status: 0, j: { error: "Couldn't reach the server. Check your connection and try again." } };
  }
}

/** The page this visitor was going to when asked to sign in (?next=): the emailed link brings them back to it, in any tab or browser. */
export function nextFromUrl(): string | undefined {
  try {
    const n = new URLSearchParams(location.search).get("next") || "";
    return /^\/(?!\/)[\w\-/?=&.]*$/.test(n) ? n : undefined;
  } catch {
    return undefined;
  }
}

/** Email a 20-minute sign-in link that lands on /account/verify. */
export async function emailSignInLink(email: string): Promise<{ ok: boolean; message: string }> {
  const { j } = await call("/api/sister-premium/sign-in", { method: "email", email, next: nextFromUrl() });
  return j.ok && j.sent ? { ok: true, message: `Check ${email} for your sign-in link (it works for 20 minutes).` } : { ok: false, message: j.error || "Couldn't send the email. Try again." };
}

export function codeFromHash(hash: string): string | null {
  const m = /^#?(?:.*&)?c=([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)(?:&.*)?$/.exec(hash || "");
  return m && m[1].length < 4096 ? m[1] : null;
}

export async function signInWithCode(code: string): Promise<{ ok: true; m: Member } | { ok: false; message: string }> {
  const { j } = await call("/api/sister-premium/sign-in", { method: "link", code });
  if (!j.token) return { ok: false, message: j.error || "That link didn't work. Ask for a new one." };
  const m = { t: j.token, who: j.who ?? "", checkedAt: 0 }; // 0: Premium is asked at once (lib/premium-member.ts keeps the same record)
  writeMember(m);
  return { ok: true, m };
}

/** A price-drop alert (with a target) that also fires when the set comes back in stock, or a restock-only alert. */
export async function saveAlert(a: { productId: string; region: string; kind: "price" | "restock"; targetCents?: number; email?: string }): Promise<{ ok: true; active: boolean } | { ok: false; message: string }> {
  const m = readMember();
  const { status, j } = await call("/api/sister-alerts", { site: SITE_KEY, ...a, ...(a.kind === "price" ? { restock: true } : {}), ...(m ? { token: m.t } : {}) });
  if (j.ok) return { ok: true, active: j.status === "active" };
  if (status === 401 && m) writeMember(null);
  return { ok: false, message: j.error || "Couldn't save your alert. Please try again." };
}

export interface Watch {
  id: string;
  kind: "restock" | "price";
  region: string;
  targetCents: number | null;
  name: string | null;
  path: string | null;
  priceCents: number | null;
  notifiedAt: string | null;
}

export async function loadWatches(remove?: string): Promise<{ ok: true; watches: Watch[] } | { ok: false; signIn?: boolean; message: string }> {
  const m = readMember();
  if (!m) return { ok: false, signIn: true, message: "Sign in to see your alerts." };
  const { status, j } = await call("/api/sister-premium/watches", { token: m.t, ...(remove ? { remove } : {}) });
  if (status === 401) {
    writeMember(null);
    return { ok: false, signIn: true, message: "Please sign in again." };
  }
  return j.ok && Array.isArray(j.watches) ? { ok: true, watches: j.watches as Watch[] } : { ok: false, message: j.error || "Couldn't load your alerts." };
}

// ---------- the collection (stash) ----------
/** One set in a collection, the service's wire format (lib/sister-stash.ts there). */
export interface StashItem {
  id: string;
  m: string;
  q: number;
  /** what the member paid per set, cents (0 = not given) */
  a: number;
  at: string;
  n?: string;
  h?: string;
  img?: string;
}

export const LOCAL_KEY = "brick_collection_v1";

export function readLocal(): { items: StashItem[]; rev: number } {
  try {
    const v = JSON.parse(localStorage.getItem(LOCAL_KEY) || "null") as { items?: StashItem[]; rev?: number } | null;
    return { items: Array.isArray(v?.items) ? v!.items! : [], rev: Number(v?.rev) || 0 };
  } catch {
    return { items: [], rev: 0 };
  }
}

export function writeLocal(items: StashItem[], rev: number) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify({ items, rev }));
  } catch {
    /* storage full or blocked */
  }
}

export async function stashGet(): Promise<{ ok: true; rev: number; items: StashItem[] } | { ok: false; message: string }> {
  const m = readMember();
  if (!m) return { ok: false, message: "signed out" };
  const { status, j } = await call("/api/sister-premium/stash", { token: m.t, op: "get" });
  if (status === 401) writeMember(null);
  return j.ok ? { ok: true, rev: Number(j.rev) || 0, items: (j.items as StashItem[]) ?? [] } : { ok: false, message: j.error || "Couldn't load your collection." };
}

export async function stashPut(baseRev: number, items: StashItem[]): Promise<{ ok: true; rev: number } | { ok: false; conflict?: { rev: number; items: StashItem[] }; message: string }> {
  const m = readMember();
  if (!m) return { ok: false, message: "signed out" };
  const { status, j } = await call("/api/sister-premium/stash", { token: m.t, op: "put", baseRev, items });
  if (j.ok) return { ok: true, rev: Number(j.rev) || baseRev + 1 };
  if (status === 409) return { ok: false, conflict: { rev: Number(j.rev) || 0, items: (j.items as StashItem[]) ?? [] }, message: "conflict" };
  return { ok: false, message: j.error || "Couldn't save your collection." };
}

/** Union of two lists by (set, market): the larger quantity, the paid price either side gave. Used when two devices both changed it. */
export function mergeLists(a: StashItem[], b: StashItem[]): StashItem[] {
  const out = new Map<string, StashItem>();
  for (const i of [...b, ...a]) {
    const k = `${i.id}|${i.m}`;
    const prev = out.get(k);
    out.set(k, prev ? { ...prev, ...i, q: Math.max(prev.q, i.q), a: i.a || prev.a } : i);
  }
  return [...out.values()];
}
