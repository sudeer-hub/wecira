import { useState, type FormEvent } from "react";
import { supabaseClient } from "../lib/supabase";
import { LockKeyhole, Mail, ArrowRight } from "lucide-react";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data, error: loginError } =
        await supabaseClient.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) throw loginError;

      if (
        !data.user ||
        data.user.email?.toLowerCase() !==
          import.meta.env.VITE_ADMIN_EMAIL?.toLowerCase()
      ) {
        await supabaseClient.auth.signOut();
        throw new Error("You are not authorized as an administrator.");
      }

      window.location.href = "/admin/dashboard";
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={handleLogin}>
        <div className="admin-login-brand">
          <span className="admin-login-logo">W</span>
          <span>WECIRA</span>
        </div>

        <p className="admin-login-label">ADMINISTRATION</p>
        <h1>Welcome back</h1>
        <p className="admin-login-description">
          Sign in to manage your website enquiries.
        </p>

        <label htmlFor="admin-email">Email address</label>
        <div className="admin-login-input">
          <Mail size={18} />
          <input
            id="admin-email"
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <label htmlFor="admin-password">Password</label>
        <div className="admin-login-input">
          <LockKeyhole size={18} />
          <input
            id="admin-password"
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        {error && <p className="admin-login-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
          {!loading && <ArrowRight size={18} />}
        </button>

        <p className="admin-login-footer">WECIRA · Secure Admin Access</p>
      </form>
    </main>
  );
}

