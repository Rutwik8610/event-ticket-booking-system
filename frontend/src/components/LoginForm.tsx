import { FormEvent, useState } from "react";
import { CheckCircle2, Eye, EyeOff, Lock, LogIn, Mail, Sparkles, Ticket, X } from "lucide-react";

interface LoginFormProps {
  onLogin: (email: string, password: string) => Promise<string | null>;
  onSwitchToRegister: () => void;
  onClose: () => void;
}

export function LoginForm({ onLogin, onSwitchToRegister, onClose }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const err = await onLogin(email.trim(), password);
      if (err) {
        setError(err);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="grid w-full max-w-3xl overflow-hidden rounded-3xl border border-white/15 bg-[#11182B] shadow-2xl md:grid-cols-12">
        {/* Left Event-Themed Visual Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#8B5CF6]/25 via-[#17213A] to-[#3B82F6]/25 p-8 text-white md:col-span-5 md:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none -right-12 -top-12 absolute h-40 w-40 rounded-full bg-[#8B5CF6]/30 blur-2xl"
          />
          <div className="relative z-10">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#3B82F6] shadow-lg">
              <Ticket className="h-5 w-5 text-white" />
            </span>
            <h3 className="mt-5 text-2xl font-extrabold tracking-tight">Welcome Back</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Sign in to reserve seats for live concerts, tech summits, sports finals, and manage
              your bookings.
            </p>
          </div>

          <ul className="relative z-10 space-y-2.5 text-xs text-slate-200">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Instant ticket confirmation</span>
            </li>
            <li className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-violet-300" />
              <span>Unified USER &amp; ADMIN access</span>
            </li>
          </ul>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-8 md:col-span-7">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 id="login-modal-title" className="text-xl font-bold text-white">
                Sign In to EventPass
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Enter your credentials to continue.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close login modal"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-sm font-medium text-slate-300"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/15 bg-[#0B1020] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-sm font-medium text-slate-300"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-white/15 bg-[#0B1020] py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#8B5CF6]/25 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {isSubmitting ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-400">
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="font-semibold text-violet-300 hover:text-violet-200"
            >
              Register here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
