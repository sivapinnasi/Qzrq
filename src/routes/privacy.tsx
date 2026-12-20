import { createFileRoute } from "@tanstack/react-router";
import { TopNav } from "@/components/ide/TopNav";
import { Footer } from "@/components/ide/Footer";

export const Route = createFileRoute("/privacy")({ component: PrivacyPage });

function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <TopNav />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 px-4 py-8 text-sm text-secondary-fg">
        <h1 className="text-2xl font-semibold text-fg">Privacy Policy</h1>
        <p>
          Qzrq collects only your Google account email and name when you sign in to save
          experiments. Your quantum provider API keys stay in your browser and are never stored
          on our servers.
        </p>
      </main>
      <Footer />
    </div>
  );
}
