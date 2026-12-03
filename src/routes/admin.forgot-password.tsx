import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { KeyRound, Loader2, MailCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/forgot-password")({
  head: () => ({
    meta: [
      { title: "Forgot Password — Grain Crumbs Admin" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ForgotPasswordPage,
});

const inputCls =
  "w-full rounded-md border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-[color:var(--gold)] focus:ring-2 focus:ring-[color:var(--gold)]/30";

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      // Supabase emails a one-time link. The link is verified by Supabase's
      // servers, so no one can reset the password without access to the inbox.
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });
      if (error) throw error;
      // Same message whether or not the email exists (does not reveal accounts).
      setSent(true);
    } catch (e: any) {
      setErr(e?.message ?? "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="section">
      <div className="container-prose max-w-lg">
        <div className="rounded-[2rem] border border-border bg-card p-6 md:p-10">
          {sent ? (
            <>
              <div className="flex items-center gap-3 mb-5">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-[color:var(--chocolate-dark)] text-[color:var(--cream)]">
                  <MailCheck className="h-5 w-5" />
                </div>
                <h1 className="font-display text-2xl">Check your email</h1>
              </div>
              <p className="text-sm text-muted-foreground">
                If an admin account exists for <strong>{email.trim()}</strong>, we've sent a
                password reset link. The link works once and expires soon. Also check your spam
                folder.
              </p>
              <Link to="/admin/login" className="btn-outline mt-6 w-full justify-center">
                Back to Login
              </Link>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-7">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-[color:var(--chocolate-dark)] text-[color:var(--cream)]">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="font-display text-2xl">Forgot Password</h1>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Enter your admin email to receive a reset link
                  </p>
                </div>
              </div>
              <form onSubmit={onSubmit} className="space-y-5">
                <label className="block">
                  <span className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                    Admin Email
                  </span>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputCls}
                    autoComplete="email"
                  />
                </label>
                {err && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {err}
                  </p>
                )}
                <div className="flex gap-3 pt-1">
                  <Link to="/admin/login" className="btn-outline flex-1 justify-center">
                    Back to Login
                  </Link>
                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-primary flex-1 justify-center disabled:opacity-60"
                  >
                    {busy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                      </>
                    ) : (
                      "Send reset link"
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
