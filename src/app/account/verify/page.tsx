import type { Metadata } from "next";
import { VerifyLink } from "@/components/member/Account";
import { globalAlternates } from "@/lib/seo";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "Signing in", alternates: globalAlternates("/account/verify"), robots: { index: false, follow: false } };

export default function Page() {
  return (
    <main className="wrap">
      <h1>Signing in</h1>
      <VerifyLink />
    </main>
  );
}
