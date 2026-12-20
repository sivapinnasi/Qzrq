import { createFileRoute } from "@tanstack/react-router";
import { TopNav } from "@/components/ide/TopNav";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

  const handleGoogleLogin = () => {
    if (!googleClientId) return;
    const redirectUri = `${window.location.origin}/`;
    const url =
      `https://accounts.google.com/o/oauth2/v2/auth` +
      `?client_id=${encodeURIComponent(googleClientId)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=token` +
      `&scope=${encodeURIComponent("openid email profile")}`;
    window.location.href = url;
  };

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <TopNav />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
        <div className="ide-panel space-y-5 p-6 text-center">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold text-fg">Sign in to Qzrq</h1>
            <p className="text-xs text-secondary-fg">
              Cloud-based OpenQASM IDE. Only Google sign-in is enabled.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={!googleClientId}
            className="ide-primary-btn w-full"
          >
            <span>Continue with Google</span>
          </button>

          {!googleClientId && (
            <p className="text-[11px] text-muted">
              Set <code className="font-mono text-fg">VITE_GOOGLE_CLIENT_ID</code> in{" "}
              <code className="font-mono text-fg">.env</code> to enable Google OAuth.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
