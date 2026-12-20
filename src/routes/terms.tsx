import { createFileRoute } from "@tanstack/react-router";
import { TopNav } from "@/components/ide/TopNav";
import { Footer } from "@/components/ide/Footer";

export const Route = createFileRoute("/terms")({ component: TermsPage });

function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <TopNav />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 px-4 py-8 text-sm text-secondary-fg">
        <h1 className="text-2xl font-semibold text-fg">Terms &amp; Conditions</h1>
        <p>
          Qzrq is provided as-is under the MIT License. You are responsible for your own quantum
          provider API keys, quotas, and hardware execution costs.
        </p>
      </main>
      <Footer />
    </div>
  );
}
