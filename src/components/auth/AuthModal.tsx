"use client";

import { useState, useEffect } from "react";
import {
  Mail,
  KeyRound,
  Sparkles,
  ArrowRight,
  School,
  GraduationCap,
  Briefcase,
  AlertCircle,
  Loader2,
  X,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { validatePassword } from "@/lib/password";

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: "signin" | "signup";
  onClose?: () => void;
  onSuccess: (user: { id: string; email: string; userType: string }) => void;
}

export default function AuthModal({
  isOpen,
  initialMode = "signin",
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup" | "forgot_password">(
    initialMode
  );
  const [step, setStep] = useState<"form" | "otp" | "forgot_reset">("form");

  // Form Fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState<"school" | "college" | "certification">(
    "school"
  );
  const [otp, setOtp] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Sync mode with initialMode prop whenever modal opens or mode changes
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setStep("form");
      setError(null);
      setInfoMsg(null);
      setOtp("");
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  // Real-time password criteria evaluation
  const passCriteria = validatePassword(
    mode === "forgot_password" ? newPassword : password
  ).criteria;

  // Handle Form Submission for Sign Up, Sign In, or Request Reset OTP
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (mode === "signup") {
      const validation = validatePassword(password);
      if (!validation.isValid) {
        setError(validation.errors[0]);
        return;
      }
    } else if (mode === "signin") {
      if (!password) {
        setError("Please enter your password.");
        return;
      }
    }

    setLoading(true);

    try {
      if (mode === "forgot_password") {
        // Request OTP for password reset
        const res = await fetch("/api/auth/send-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to send reset code.");
        }

        setInfoMsg(`Reset code sent to ${email}`);
        setStep("forgot_reset");
        return;
      }

      // Normal Sign Up / Sign In
      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/signin";
      const payload =
        mode === "signup"
          ? { name, email, password, userType }
          : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      setStep("otp");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle OTP Verification for Sign Up / Sign In
  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length < 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to verify code.");
      }

      onSuccess(data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle Password Reset Submission
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length < 6) {
      setError("Please enter the 6-digit reset code sent to your email.");
      return;
    }

    const validation = validatePassword(newPassword);
    if (!validation.isValid) {
      setError(validation.errors[0]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to reset password.");
      }

      onSuccess(data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetState = (newMode: "signin" | "signup" | "forgot_password") => {
    setMode(newMode);
    setStep("form");
    setError(null);
    setInfoMsg(null);
    setOtp("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-[#0F0F12] border border-white/[0.08] rounded-3xl p-7 shadow-2xl shadow-violet-950/40 text-white overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Glow background accent */}
        <div className="absolute -top-20 -right-20 w-44 h-44 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />

        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-white/40 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Brand Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-600/30 shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-extrabold text-xl tracking-tight text-white">Acadify</h2>
            <p className="text-xs text-white/40">
              {mode === "signup"
                ? "Create your student account"
                : mode === "signin"
                ? "Sign in to your account"
                : "Reset your password"}
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-2.5 text-xs text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Info Alert */}
        {infoMsg && (
          <div className="mb-4 p-3.5 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-start gap-2.5 text-xs text-violet-300">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        {/* STEP 1: SIGN UP / SIGN IN / FORGOT PASSWORD EMAIL FORM */}
        {step === "form" && (
          <form onSubmit={handleFormSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-bold text-white/70 mb-1.5 uppercase tracking-wider">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-3 w-4 h-4 text-white/40" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    required
                    className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-violet-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-white/20 focus:outline-none transition-all"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5 uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-white/40" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  required
                  className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-violet-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-white/20 focus:outline-none transition-all"
                />
              </div>
            </div>

            {mode !== "forgot_password" && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-white/70 uppercase tracking-wider">
                    Password
                  </label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      onClick={() => resetState("forgot_password")}
                      className="text-[11px] text-violet-400 hover:underline font-medium cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-white/40" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-violet-500 rounded-xl py-2.5 pl-10 pr-10 text-xs text-white placeholder-white/20 focus:outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-white/40 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* Live Strong Password Rules Checklist for Sign Up */}
            {mode === "signup" && password.length > 0 && (
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-1.5 text-[11px]">
                <p className="font-bold text-white/60 mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-violet-400" />
                  Strong Password Requirements:
                </p>
                <div className="grid grid-cols-2 gap-1 font-medium">
                  <span className={passCriteria.minLength ? "text-emerald-400" : "text-white/30"}>
                    {passCriteria.minLength ? "✓" : "○"} At least 8 characters
                  </span>
                  <span className={passCriteria.hasUppercase ? "text-emerald-400" : "text-white/30"}>
                    {passCriteria.hasUppercase ? "✓" : "○"} 1 Uppercase (A-Z)
                  </span>
                  <span className={passCriteria.hasLowercase ? "text-emerald-400" : "text-white/30"}>
                    {passCriteria.hasLowercase ? "✓" : "○"} 1 Lowercase (a-z)
                  </span>
                  <span className={passCriteria.hasSymbol ? "text-emerald-400" : "text-white/30"}>
                    {passCriteria.hasSymbol ? "✓" : "○"} 1 Symbol (!@#$%)
                  </span>
                </div>
              </div>
            )}

            {/* Profile Selection for Sign Up */}
            {mode === "signup" && (
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-bold text-white/70 uppercase tracking-wider">
                  Select Learning Profile
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setUserType("school")}
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      userType === "school"
                        ? "bg-violet-950/60 border-violet-500 text-white font-bold"
                        : "bg-white/[0.02] border-white/[0.06] text-white/50 hover:text-white"
                    }`}
                  >
                    <School className="w-4 h-4 mx-auto mb-1 text-violet-400" />
                    <span className="text-[10px] block">School</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUserType("college")}
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      userType === "college"
                        ? "bg-violet-950/60 border-violet-500 text-white font-bold"
                        : "bg-white/[0.02] border-white/[0.06] text-white/50 hover:text-white"
                    }`}
                  >
                    <GraduationCap className="w-4 h-4 mx-auto mb-1 text-indigo-400" />
                    <span className="text-[10px] block">College</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUserType("certification")}
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      userType === "certification"
                        ? "bg-violet-950/60 border-violet-500 text-white font-bold"
                        : "bg-white/[0.02] border-white/[0.06] text-white/50 hover:text-white"
                    }`}
                  >
                    <Briefcase className="w-4 h-4 mx-auto mb-1 text-purple-400" />
                    <span className="text-[10px] block">Certification</span>
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all shadow-lg shadow-violet-600/30 flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : mode === "signup" ? (
                <>
                  Create Account & Send Code <ArrowRight className="w-4 h-4" />
                </>
              ) : mode === "signin" ? (
                <>
                  Sign In & Send Code <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  Send Reset Code <RotateCcw className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Toggle Footer Links */}
            <div className="text-center pt-2 border-t border-white/[0.05]">
              {mode === "signin" && (
                <p className="text-xs text-white/50">
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={() => resetState("signup")}
                    className="text-violet-400 font-bold hover:underline cursor-pointer"
                  >
                    Sign Up
                  </button>
                </p>
              )}
              {mode === "signup" && (
                <p className="text-xs text-white/50">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => resetState("signin")}
                    className="text-violet-400 font-bold hover:underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </p>
              )}
              {mode === "forgot_password" && (
                <button
                  type="button"
                  onClick={() => resetState("signin")}
                  className="text-xs text-violet-400 font-bold hover:underline cursor-pointer"
                >
                  ← Back to Sign In
                </button>
              )}
            </div>
          </form>
        )}

        {/* STEP 2: OTP VERIFICATION (FOR SIGN IN / SIGN UP) */}
        {step === "otp" && (
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-white/70 uppercase tracking-wider">
                  6-Digit Verification Code
                </label>
                <button
                  type="button"
                  onClick={() => setStep("form")}
                  className="text-[11px] text-violet-400 hover:underline cursor-pointer"
                >
                  Back
                </button>
              </div>
              <p className="text-xs text-white/50 mb-3">
                A 6-digit verification code has been sent to <span className="text-white font-medium">{email}</span>. Please check your inbox.
              </p>

              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3.5 w-4 h-4 text-white/40" />
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  required
                  className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-violet-500 rounded-xl py-3 pl-10 pr-4 text-center tracking-[8px] font-mono text-lg font-bold text-white placeholder-white/20 focus:outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all shadow-lg shadow-violet-600/30 flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify Code & Complete Access"}
            </button>
          </form>
        )}

        {/* STEP 3: FORGOT PASSWORD RESET STEP */}
        {step === "forgot_reset" && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5 uppercase tracking-wider">
                6-Digit Reset Code
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3.5 w-4 h-4 text-white/40" />
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  required
                  className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-violet-500 rounded-xl py-3 pl-10 pr-4 text-center tracking-[8px] font-mono text-lg font-bold text-white placeholder-white/20 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 mb-1.5 uppercase tracking-wider">
                New Strong Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-white/40" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-violet-500 rounded-xl py-2.5 pl-10 pr-10 text-xs text-white placeholder-white/20 focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-white/40 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {newPassword.length > 0 && (
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-1.5 text-[11px]">
                <p className="font-bold text-white/60 mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-violet-400" />
                  Strong Password Requirements:
                </p>
                <div className="grid grid-cols-2 gap-1 font-medium">
                  <span className={passCriteria.minLength ? "text-emerald-400" : "text-white/30"}>
                    {passCriteria.minLength ? "✓" : "○"} At least 8 characters
                  </span>
                  <span className={passCriteria.hasUppercase ? "text-emerald-400" : "text-white/30"}>
                    {passCriteria.hasUppercase ? "✓" : "○"} 1 Uppercase (A-Z)
                  </span>
                  <span className={passCriteria.hasLowercase ? "text-emerald-400" : "text-white/30"}>
                    {passCriteria.hasLowercase ? "✓" : "○"} 1 Lowercase (a-z)
                  </span>
                  <span className={passCriteria.hasSymbol ? "text-emerald-400" : "text-white/30"}>
                    {passCriteria.hasSymbol ? "✓" : "○"} 1 Symbol (!@#$%)
                  </span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all shadow-lg shadow-violet-600/30 flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reset Password & Log In"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
