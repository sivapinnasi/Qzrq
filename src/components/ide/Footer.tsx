import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface px-4 py-6 text-xs text-secondary-fg">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono font-semibold text-accent">Qzrq</span> · Developed by{" "}
          <span className="text-fg">Pinnasi Siva Kumar</span>
        </div>
        <nav className="flex flex-wrap items-center gap-4">
          <Link to="/privacy" className="hover:text-fg">
            Privacy Policy
          </Link>
          <Link to="/terms" className="hover:text-fg">
            Terms &amp; Conditions
          </Link>
          <Link to="/data-deletion" className="hover:text-fg">
            Data Deletion
          </Link>
          <Link to="/dpdp" className="hover:text-fg">
            DPDP Act
          </Link>
        </nav>
      </div>
    </footer>
  );
}
