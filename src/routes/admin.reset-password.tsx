import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset Password — Grain Crumbs Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

const inputCls =
  "w-full rounded-md border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-[color:var(--gold)] focus:ring-2 focus:ring-[color:var(--gold)]/30";

type Status = "checking" | "ready" | "invalid";

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<Status>("checking");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Supabase reads the one-time token from the link's URL and fires
  // PASSWORD_RECOVERY once the link has been verified.
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setStatus("ready");
    });
    const timer = setTimeout(() => {
      setStatus((s) => (s === "checking" ? "invalid" : s));
    }, 5000);
    return () => {
      sub.subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (pw.length < 8) return setErr("Password must be at least 8 characters.");
    if (pw !== confirm) return setErr("Passwords do not match.");
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: pw });
      if (error) throw error;
      await supabase.auth.signOut();
      navigate({ to: "/admin/login" });
    } catch (e: any) {
      setErr(e?.message ?? "Failed to update password. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="section">
      <div className="container-prose max-w-lg">
        <div className="rounded-[2rem] border border-border bg-card p-6 md:p-10">
          {status === "checking" && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Verifying your reset link…
            </p>
          )}

          {status === "invalid" && (
            <>
              <h1 className="font-display text-2xl">Link invalid or expired</h1>
              <p className="mt-3 text-sm text-muted-foreground">
                This reset link can't be used. Please request a new one.
              </p>
              <Link to="/admin/forgot-password" className="btn-primary mt-6 w-full justify-center">
                Request a new link
              </Link>
            </>
          )}

          {status === "ready" && (
            <>
              <div className="flex items-center gap-3 mb-7">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-[color:var(--chocolate-dark)] text-[color:var(--cream)]">
                  <KeyRound className="h-5 w-5" />
                </div>
                <h1 className="font-display text-2xl">Set New Password</h1>
              </div>
              <form onSubmit={onSubmit} className="space-y-5">
                <label className="block">
                  <span className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                    New Password
                  </span>
                  <div className="relative">
                    <input
                      required
                      minLength={8}
                      type={show ? "text" : "password"}
                      value={pw}
                      onChange={(e) => setPw(e.target.value)}
                      className={inputCls + " pr-11"}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShow((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      aria-label={show ? "Hide password" : "Show password"}
                    >
                      {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </label>
                <label className="block">
                  <span className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                    Confirm Password
                  </span>
                  <input
                    required
                    minLength={8}
                    type={show ? "text" : "password"}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    className={inputCls}
                    autoComplete="new-password"
                  />
                </label>
                {err && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {err}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-primary w-full justify-center disabled:opacity-60"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                    </>
                  ) : (
                    "Update password"
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
