import { createFileRoute } from "@tanstack/react-router";
import { TopNav } from "@/components/ide/TopNav";
import { Footer } from "@/components/ide/Footer";

export const Route = createFileRoute("/dpdp")({ component: DpdpPage });

function DpdpPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <TopNav />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 px-4 py-8 text-sm text-secondary-fg">
        <h1 className="text-2xl font-semibold text-fg">DPDP Act Compliance (India)</h1>
        <p>
          In accordance with the Digital Personal Data Protection (DPDP) Act, Qzrq processes
          personal data only with explicit consent, minimizes data collection to Google sign-in
          identity, and honors all data access and erasure requests.
        </p>
      </main>
      <Footer />
    </div>
  );
}
