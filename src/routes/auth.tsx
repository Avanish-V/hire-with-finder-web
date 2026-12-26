import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { BriefcaseBusiness, Loader2, Radio, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/authContext";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Collabbit Pro" },
      {
        name: "description",
        content: "Sign in to your Collabbit Pro recruiter workspace.",
      },
      { property: "og:title", content: "Sign in — Collabbit Pro" },
      {
        property: "og:description",
        content: "Sign in to your Collabbit Pro recruiter workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.8Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.08 7.94-2.93l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.27a7.2 7.2 0 0 1 0-4.54v-3.1H1.28a12 12 0 0 0 0 10.74l4.01-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.18 15.23 0 12 0A12 12 0 0 0 1.28 6.63l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75Z"
      />
    </svg>
  );
}

function AuthPage() {
  const navigate = useNavigate();
  const { isAuthenticated, signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      void navigate({ to: "/" });
    }
  }, [isAuthenticated, navigate]);

  const handleGoogleAuth = async () => {
    setLoading(true);
    try {
      const res = await signInWithGoogle();
      if (res.success) {
        toast.success("Welcome back! Redirecting...");
        void navigate({ to: "/" });
      } else {
        toast.error(res.error || "Google sign-in could not be completed.");
        setLoading(false);
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred during sign-in.");
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#2563EB] text-white">
      {/* Atmospheric background */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 20%, rgba(255,255,255,0.18), transparent 45%), radial-gradient(circle at 85% 80%, rgba(15,23,42,0.28), transparent 50%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.25) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Top Brand Header */}
      <header className="relative mx-auto flex w-full max-w-6xl items-center px-6 pt-8 sm:px-10">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-white font-display text-lg font-bold text-[#2563EB] shadow-sm">
            C
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-white">
            Collabbit Pro
          </span>
        </div>
      </header>

      {/* Main Centered Content */}
      <main className="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 py-12 sm:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        {/* Left: Workspace Overview */}
        <section className="hidden max-w-lg space-y-8 lg:block">
          <div className="space-y-3">
            <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-white xl:text-5xl">
              Recruiter Workspace
            </h1>
            <p className="text-base text-blue-100">
              Hire talent and host live skill sessions in one place.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3.5 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/20">
                <BriefcaseBusiness className="size-5 text-white" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">Jobs &amp; Internships</p>
                <p className="text-xs text-blue-100">Publish &amp; manage openings</p>
              </div>
              <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-medium text-emerald-100">
                Open
              </span>
            </div>

            <div className="ml-6 flex items-center gap-3.5 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/20">
                <Radio className="size-5 text-white" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">Live Skill Sessions</p>
                <p className="text-xs text-blue-100">Host interactive Meet rooms</p>
              </div>
              <span className="flex items-center gap-1 rounded-full bg-rose-400/25 px-2.5 py-0.5 text-[11px] font-medium text-rose-100">
                <span className="size-1.5 rounded-full bg-rose-300" /> Live
              </span>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/20">
                <Users className="size-5 text-white" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">Applicants</p>
                <p className="text-xs text-blue-100">Review candidates faster</p>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Sign-In Card */}
        <section className="flex justify-center lg:justify-end">
          <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-[#0F172A] shadow-[0_24px_60px_-15px_rgba(15,23,42,0.38)] sm:p-9">
            <div className="mb-6 flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-lg bg-[#2563EB] font-display text-sm font-bold text-white shadow-[0_2px_10px_rgba(37,99,235,0.35)]">
                C
              </span>
              <span className="font-display text-lg font-semibold text-[#0F172A]">
                Collabbit Pro
              </span>
            </div>

            <h2 className="font-display text-2xl font-semibold text-[#0F172A]">Sign in</h2>
            <p className="mt-1 text-sm text-[#64748B]">Continue to your workspace</p>

            <Button
              size="lg"
              disabled={loading}
              onClick={handleGoogleAuth}
              className="mt-7 h-12 w-full justify-center gap-3 rounded-xl bg-[#2563EB] font-medium text-white shadow-[0_4px_14px_0_rgba(37,99,235,0.38)] transition-all hover:bg-[#1D4ED8] hover:shadow-[0_6px_22px_rgba(37,99,235,0.5)]"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <span className="grid size-6 place-items-center rounded-full bg-white shadow-xs">
                  <GoogleMark className="size-3.5" />
                </span>
              )}
              <span>Continue with Google</span>
            </Button>
          </div>
        </section>
      </main>

      {/* Bottom Footer */}
      <footer className="relative mx-auto w-full max-w-6xl px-6 pb-8 sm:px-10">
        <p className="text-xs text-blue-100/80">Collabbit Pro</p>
      </footer>
    </div>
  );
}
