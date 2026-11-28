// The only code that visits a website. robots.txt is obeyed (a path it disallows is never asked for), the User-Agent names us,
// one request at a time per host with a pause between, 25 s timeouts, and a 401/403/429 or challenge page stops that host for
// the run: never retried, never worked around. Pattern: TCG Prices' lib/import/polite-http.ts.
export const USER_AGENT = "BrickCompareBot/1.0 (+https://brickcompare.app/about; price comparison)";

const robots = new Map<string, Promise<string[]>>();
const stopped = new Map<string, string>();
const lastAt = new Map<string, number>();

async function disallows(origin: string): Promise<string[]> {
  if (!robots.has(origin))
    robots.set(
      origin,
      (async () => {
        try {
          const r = await fetch(`${origin}/robots.txt`, { headers: { "User-Agent": USER_AGENT }, signal: AbortSignal.timeout(20000) });
          if (r.status === 404) return [];
          if (!r.ok) return ["/"]; // unreadable robots.txt allows nothing
          const out: string[] = [];
          let mine = false;
          for (const raw of (await r.text()).split(/\r?\n/)) {
            const line = raw.replace(/#.*/, "").trim();
            const m = /^(user-agent|disallow)\s*:\s*(.*)$/i.exec(line);
            if (!m) continue;
            if (m[1].toLowerCase() === "user-agent") mine = m[2] === "*" || /brickcompare/i.test(m[2]);
            else if (mine && m[2]) out.push(m[2]);
          }
          return out;
        } catch {
          return ["/"];
        }
      })(),
    );
  return robots.get(origin)!;
}

function matches(rule: string, path: string): boolean {
  const re = new RegExp("^" + rule.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
  return re.test(path);
}

export interface PoliteResult {
  status: number;
  text: string;
}

export async function politeGet(url: string, gapMs = 1500): Promise<PoliteResult | { refused: string }> {
  const u = new URL(url);
  if (stopped.has(u.host)) return { refused: stopped.get(u.host)! };
  const rules = await disallows(u.origin);
  if (rules.some((r) => matches(r, u.pathname + u.search))) return { refused: "robots" };
  const wait = (lastAt.get(u.host) ?? 0) + gapMs - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastAt.set(u.host, Date.now());
  try {
    const r = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/json" }, signal: AbortSignal.timeout(25000), redirect: "follow" });
    const text = await r.text();
    if (r.status === 401 || r.status === 403 || r.status === 429) {
      stopped.set(u.host, `http ${r.status}`);
      return { refused: `http ${r.status}` };
    }
    return { status: r.status, text };
  } catch (e) {
    return { refused: `fetch failed: ${(e as Error).message}` };
  }
}

export function stopHost(host: string, why: string) {
  stopped.set(host, why);
}
