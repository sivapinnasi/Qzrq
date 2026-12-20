import { createFileRoute } from "@tanstack/react-router";
import { TopNav } from "@/components/ide/TopNav";
import { Footer } from "@/components/ide/Footer";

export const Route = createFileRoute("/data-deletion")({ component: DataDeletionPage });

function DataDeletionPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <TopNav />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 px-4 py-8 text-sm text-secondary-fg">
        <h1 className="text-2xl font-semibold text-fg">Data Deletion</h1>
        <p>
          To delete your Qzrq account and all associated experiment records, email{" "}
          <a href="mailto:pinnasishivakumar2004@gmail.com" className="text-accent underline">
            pinnasishivakumar2004@gmail.com
          </a>{" "}
          from your registered Google email address.
        </p>
      </main>
      <Footer />
    </div>
  );
}
