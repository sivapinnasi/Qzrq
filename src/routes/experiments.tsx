import { createFileRoute } from "@tanstack/react-router";
import { TopNav } from "@/components/ide/TopNav";

export const Route = createFileRoute("/experiments")({ component: ExperimentsPage });

function ExperimentsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <TopNav />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-8">
        <header className="space-y-1 border-b border-line pb-4">
          <h1 className="text-2xl font-semibold tracking-tight">Saved Experiments</h1>
          <p className="text-xs text-secondary-fg">
            Experiments are persisted to SQLite via Prisma ORM.
          </p>
        </header>

        <div className="ide-panel p-6 text-center text-xs text-muted">
          Run an OpenQASM circuit from the Editor to record and compare experiments here.
        </div>
      </main>
    </div>
  );
}
