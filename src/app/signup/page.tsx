"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import Icon from "@/components/Icon";
import { createClient } from "@/lib/supabase/client";

const SUPABASE_CONFIGURED =
  !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) { setError("Please fill in all fields."); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    setLoading(true); setError("");

    if (!SUPABASE_CONFIGURED) {
      setTimeout(() => { router.push("/dashboard"); }, 800);
      return;
    }

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    // Supabase may require email confirmation depending on project settings
    // If email confirm is disabled, user is logged in immediately
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      router.push("/dashboard");
      router.refresh();
    } else {
      // Email confirmation required
      setSuccess(true);
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    if (!SUPABASE_CONFIGURED) { router.push("/dashboard"); return; }
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  if (success) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div className="bg-aura" />
        <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 420, textAlign: "center" }}>
          <Logo size={32} href="/" />
          <div className="glass" style={{ padding: 40, borderRadius: "var(--r-xl)", marginTop: 32 }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(52,232,158,.15)", border: "1px solid rgba(52,232,158,.3)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", color: "var(--green)" }}>
              <Icon name="mail" size={24} />
            </div>
            <h2 style={{ fontSize: 22, marginBottom: 10 }}>Check your email</h2>
            <p style={{ color: "var(--tx-2)", fontSize: 14.5, lineHeight: 1.6 }}>
              We sent a confirmation link to <strong style={{ color: "var(--tx)" }}>{email}</strong>. Click it to activate your account.
            </p>
            <Link href="/login" className="btn btn-ghost" style={{ marginTop: 24, display: "inline-flex" }}>Back to login</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div className="bg-aura" />
      <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 440 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}><Logo size={32} href="/" /></div>

        {!SUPABASE_CONFIGURED && (
          <div style={{ marginBottom: 16, padding: "10px 14px", borderRadius: 10, background: "rgba(255,182,72,.1)", border: "1px solid rgba(255,182,72,.3)", fontSize: 12.5, color: "var(--amber)", textAlign: "center" }}>
            ⚠️ Supabase not configured — using mock auth. Add env vars to enable real auth.
          </div>
        )}

        <div className="glass" style={{ padding: 32, borderRadius: "var(--r-xl)" }}>
          <h1 style={{ fontSize: 26, marginBottom: 6, textAlign: "center" }}>Create your page</h1>
          <p style={{ fontSize: 14.5, color: "var(--tx-2)", textAlign: "center", marginBottom: 8 }}>Free forever · No card required</p>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
            <div className="chip"><span className="dot" /> Set up in under 2 minutes</div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label>Full name</label>
              <input className="input" placeholder="Maya Creates" value={name} onChange={e => setName(e.target.value)} autoComplete="name" suppressHydrationWarning />
            </div>
            <div>
              <label>Email</label>
              <input className="input" type="email" placeholder="you@email.com" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" suppressHydrationWarning />
            </div>
            <div>
              <label>Password</label>
              <input className="input" type="password" placeholder="At least 8 characters" value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" suppressHydrationWarning />
            </div>
            {error && (
              <div style={{ fontSize: 13, color: "var(--red)", background: "rgba(255,93,108,.1)", border: "1px solid rgba(255,93,108,.2)", borderRadius: 8, padding: "8px 12px" }}>{error}</div>
            )}
            <button type="submit" className="btn btn-primary" style={{ width: "100%", justifyContent: "center", marginTop: 6 }} disabled={loading}>
              {loading ? "Creating account…" : <>Create free account <Icon name="arrow" /></>}
            </button>
          </form>

          <p style={{ fontSize: 11.5, color: "var(--tx-3)", textAlign: "center", marginTop: 14 }}>
            By signing up you agree to our <a href="#" style={{ color: "var(--tx-2)" }}>Terms</a> and <a href="#" style={{ color: "var(--tx-2)" }}>Privacy Policy</a>.
          </p>

          <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "20px 0" }}>
            <div style={{ flex: 1, height: 1, background: "var(--hair)" }} />
            <span style={{ fontSize: 12.5, color: "var(--tx-3)" }}>or</span>
            <div style={{ flex: 1, height: 1, background: "var(--hair)" }} />
          </div>

          <button className="btn btn-ghost" style={{ width: "100%", justifyContent: "center" }} onClick={handleGoogle}>
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>
        </div>

        <p style={{ textAlign: "center", marginTop: 22, fontSize: 14, color: "var(--tx-2)" }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "var(--blue-2)", fontWeight: 600 }}>Log in</Link>
        </p>
      </div>
    </div>
  );
}
