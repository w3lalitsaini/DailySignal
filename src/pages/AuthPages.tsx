import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, Check, CheckCircle2, Eye, EyeOff, KeyRound, LogIn, RefreshCw, UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, setAccessToken, setCsrfToken } from "@/lib/api";
import { updateSEO } from "@/lib/seo";
import type { UserProfile } from "@/types/editorial";

export function LoginPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    updateSEO({ title: "Sign In", noIndex: true });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const csrfRes = await apiFetch<{ csrfToken?: string }>("/auth/csrf").catch(() => null);
      if (csrfRes?.data?.csrfToken) setCsrfToken(csrfRes.data.csrfToken);
      const res = await apiFetch<{ user: UserProfile; accessToken?: string; refreshToken?: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      if (res.data.accessToken) setAccessToken(res.data.accessToken, res.data.refreshToken);
      setUser(res.data.user);
      if (["super_admin", "admin", "editor", "author"].includes(res.data.user.role)) {
        navigate("/admin");
      } else {
        navigate("/account");
      }
    } catch (err) {
      const e2 = err as Error & { code?: string };
      if (e2.code === "EMAIL_NOT_VERIFIED") {
        navigate(`/verify-email?email=${encodeURIComponent(email)}`);
        return;
      }
      setError(e2.message || "Sign in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6 sm:p-8 shadow-sm">
      <h1 className="font-serif text-2xl sm:text-3xl font-semibold mb-1">Welcome Back</h1>
      <p className="text-xs text-[#57534e] dark:text-[#8b949e] mb-6">
        Sign in to your DailySignal account.
      </p>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium mb-1">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-medium">Password</label>
            <Link to="/forgot-password" className="text-[11px] text-teal-700 dark:text-teal-400 hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#57534e] cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>{loading ? "Signing in..." : "Sign In"}</span>
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[#e7e5e0] dark:border-[#262c36] flex items-center justify-between text-xs text-[#57534e] dark:text-[#8b949e]">
        <span>New reader?</span>
        <Link to="/register" className="font-semibold text-teal-700 dark:text-teal-400 hover:underline">
          Create an account &rarr;
        </Link>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    updateSEO({ title: "Create Account", noIndex: true });
  }, []);

  const checks = [
    { ok: password.length >= 8, label: "8+ characters" },
    { ok: /[A-Z]/.test(password), label: "Uppercase" },
    { ok: /[a-z]/.test(password), label: "Lowercase" },
    { ok: /[0-9]/.test(password), label: "Number" }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (checks.some((c) => !c.ok)) {
      setError("Password must be at least 8 characters and include uppercase, lowercase, and a number.");
      return;
    }
    setLoading(true);
    try {
      await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password })
      });
      navigate(`/verify-email?email=${encodeURIComponent(email)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6 sm:p-8 shadow-sm">
      <h1 className="font-serif text-2xl sm:text-3xl font-semibold mb-1">Create Reader Account</h1>
      <p className="text-xs text-[#57534e] dark:text-[#8b949e] mb-6">
        Verify your email via 6-digit OTP to activate your account.
      </p>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium mb-1">Full Name</label>
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#57534e] cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {checks.map((c) => (
              <span
                key={c.label}
                className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border ${
                  c.ok
                    ? "bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800"
                    : "text-[#57534e] dark:text-[#8b949e] border-[#e7e5e0] dark:border-[#262c36]"
                }`}
              >
                {c.ok && <Check className="w-2.5 h-2.5" />} {c.label}
              </span>
            ))}
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>{loading ? "Creating account..." : "Register & Send OTP"}</span>
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[#e7e5e0] dark:border-[#262c36] flex items-center justify-between text-xs text-[#57534e] dark:text-[#8b949e]">
        <span>Already have an account?</span>
        <Link to="/login" className="font-semibold text-teal-700 dark:text-teal-400 hover:underline">
          Sign in &rarr;
        </Link>
      </div>
    </div>
  );
}

export function VerifyEmailPage() {
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [email, setEmail] = useState(sp.get("email") || "");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    updateSEO({ title: "Verify Email", noIndex: true });
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch<{ user: UserProfile; accessToken?: string; refreshToken?: string }>("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ email, otp })
      });
      if (res.data.accessToken) setAccessToken(res.data.accessToken, res.data.refreshToken);
      setUser(res.data.user);
      navigate("/account");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || !email) return;
    setError("");
    setInfo("");
    try {
      const res = await apiFetch("/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify({ email })
      });
      setInfo(res.message || "Verification code resent.");
      setCooldown(60);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend OTP.");
    }
  };

  return (
    <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6 sm:p-8 shadow-sm">
      <KeyRound className="w-8 h-8 text-teal-700 dark:text-teal-400 mb-3" />
      <h1 className="font-serif text-2xl font-semibold mb-1">Verify Your Account</h1>
      <p className="text-xs text-[#57534e] dark:text-[#8b949e] mb-6">
        Enter the 6-digit OTP code sent to your inbox.
      </p>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {info && (
        <div className="mb-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{info}</span>
        </div>
      )}

      <form onSubmit={handleVerify} className="space-y-4">
        <div>
          <label className="block text-xs font-medium mb-1">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">6-Digit OTP</label>
          <input
            type="text"
            required
            maxLength={6}
            pattern="\d{6}"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="000000"
            className="w-full px-3.5 py-2.5 text-center font-mono text-xl tracking-[0.45em] rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
        >
          {loading ? "Verifying..." : "Verify & Continue"}
        </button>
      </form>

      <div className="mt-5 flex items-center justify-between text-xs">
        <button
          onClick={handleResend}
          disabled={cooldown > 0}
          className="inline-flex items-center gap-1.5 font-medium text-teal-700 dark:text-teal-400 hover:underline disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}</span>
        </button>
        <Link to="/login" className="text-[#57534e] dark:text-[#8b949e] hover:underline">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    updateSEO({ title: "Forgot Password", noIndex: true });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiFetch("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email })
      });
      navigate(`/reset-password?email=${encodeURIComponent(email)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6 sm:p-8 shadow-sm">
      <h1 className="font-serif text-2xl font-semibold mb-1">Forgot Password</h1>
      <p className="text-xs text-[#57534e] dark:text-[#8b949e] mb-6">
        We will send a 6-digit reset code to your registered email.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@domain.com"
          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
        >
          {loading ? "Sending..." : "Send Reset Code"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs">
        <Link to="/login" className="text-teal-700 dark:text-teal-400 hover:underline">
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}

export function ResetPasswordPage() {
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState(sp.get("email") || "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    updateSEO({ title: "Reset Password", noIndex: true });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await apiFetch("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ email, otp, newPassword })
      });
      navigate("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6 sm:p-8 shadow-sm">
      <h1 className="font-serif text-2xl font-semibold mb-1">Reset Password</h1>
      <p className="text-xs text-[#57534e] dark:text-[#8b949e] mb-6">
        Enter the 6-digit OTP and choose a strong new password.
      </p>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
        />
        <input
          type="text"
          required
          maxLength={6}
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="6-digit OTP"
          className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
        />
        <input
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New password (8+ chars, upper, lower, number)"
          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#0d1117]"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
        >
          {loading ? "Resetting..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
