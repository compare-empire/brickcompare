import type { Metadata } from "next";
import { AccountPanel } from "@/components/member/Account";
import { globalAlternates } from "@/lib/seo";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "Sign in", alternates: globalAlternates("/account"), robots: { index: false, follow: false } };

export default function Page() {
  return (
    <main className="wrap" style={{ maxWidth: 560 }}>
      <AccountPanel />
    </main>
  );
}
