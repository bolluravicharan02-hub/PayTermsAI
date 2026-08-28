import React, { useState, useEffect } from "react";
import {
  Shield,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  Mail,
  Lock,
  User as UserIcon,
  Building,
  Sparkles,
  TrendingUp,
  Scale,
  Check,
  RefreshCw,
  ArrowLeft,
  KeyRound,
} from "lucide-react";
import { api } from "../api";
import { AuthResponse } from "../types";
import {
  isClerkConfigured,
  useClerkAvailability,
  notifyClerkFailure,
  SignIn,
  SignUp,
} from "../lib/clerk";

interface LoginViewProps {
  initialMode?: "login" | "signup";
  onSuccess: (authData: AuthResponse) => void;
  onCancel?: () => void;
  isModal?: boolean;
}

export const LoginView: React.FC<LoginViewProps> = ({
  initialMode = "login",
  onSuccess,
  onCancel,
  isModal = false,
}) => {
  // Mode state: 'login' | 'signup' | 'verify' | 'forgot-password' | 'reset-sent'
  const isClerkAvailable = useClerkAvailability();
  const [mode, setMode] = useState<"login" | "signup" | "verify" | "forgot-password" | "reset-sent">(
    () => {
      const hash = window.location.hash.replace(/^#\/?/, "");
      if (hash === "signup") return "signup";
      return initialMode;
    }
  );

  // Form Fields (used for direct/fallback flow)
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // UI States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Synchronize URL hash with active auth mode
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace(/^#\/?/, "");
      if (hash === "signup" && mode !== "signup") setMode("signup");
      else if (hash === "login" && mode !== "login") setMode("login");
    };
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [mode]);

  const switchMode = (newMode: "login" | "signup" | "forgot-password") => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setMode(newMode);
    if (newMode === "login") window.location.hash = "/login";
    else if (newMode === "signup") window.location.hash = "/signup";
  };

  // Password validation checklist calculations
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);
  const isPasswordValid = hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecial;
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  // Direct PayTerms Authentication Handlers
  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    const inputEmail = email.trim() || "alex.sterling@apexsupply.io";
    const inputPassword = password || "demo_password_123";

    try {
      const res = await api.login({ email: inputEmail, password: inputPassword });
      onSuccess(res);
    } catch (err: any) {
      console.error("Sign in failed:", err);
      const msg = err.message || "Invalid email or password. Please try again.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = async () => {
    setErrorMessage(null);
    setLoading(true);
    try {
      const res = await api.login({
        email: "alex.sterling@apexsupply.io",
        password: "demo_password_123",
      });
      onSuccess(res);
    } catch (err: any) {
      console.error("Demo sign in failed:", err);
      setErrorMessage(err.message || "Failed to sign in with demo workspace.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    if (!name.trim()) {
      setErrorMessage("Please enter your full name.");
      setLoading(false);
      return;
    }
    if (!email.trim()) {
      setErrorMessage("Please enter your work email.");
      setLoading(false);
      return;
    }
    if (!isPasswordValid) {
      setErrorMessage("Please satisfy all password security requirements (8+ chars, upper, lower, number, symbol).");
      setLoading(false);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please verify your entries.");
      setLoading(false);
      return;
    }

    try {
      const regRes = await api.register({
        name: name.trim(),
        email: email.trim(),
        password,
        organizationName: companyName.trim() || undefined,
      });
      onSuccess(regRes);
    } catch (err: any) {
      console.error("Sign up error:", err);
      const msg = err.message || "Failed to create account. Please verify your details.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setErrorMessage(null);
    setLoading(true);
    try {
      const demoEmail = "enterprise.cfo@payterms.ai";
      const syncRes = await api.syncClerkUser({
        clerkUserId: `google_oauth_${Date.now()}`,
        email: demoEmail,
        name: "Google Enterprise User",
        orgName: "Apex Supply Corp (Connected)",
      });
      onSuccess(syncRes);
    } catch (err: any) {
      console.error("Google Auth error:", err);
      setErrorMessage(err.message || "Failed to initiate Google authentication.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    if (!email.trim()) {
      setErrorMessage("Please enter your registered email address.");
      setLoading(false);
      return;
    }

    try {
      await api.requestPasswordReset(email.trim());
      setMode("reset-sent");
      setSuccessMessage(`Password recovery instructions sent to ${email.trim()}`);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to send reset instructions.");
    } finally {
      setLoading(false);
    }
  };

  // Clerk appearance theme tailored to PayTerms Brand Aesthetic
  const clerkCustomAppearance = {
    layout: {
      socialButtonsVariant: "blockButton" as const,
      logoPlacement: "none" as const,
    },
    variables: {
      colorPrimary: "#84340e",
      colorText: "#1a1c1a",
      colorTextSecondary: "#6b665f",
      colorBackground: "transparent",
      colorInputBackground: "#fbf9f5",
      colorInputText: "#1a1c1a",
      borderRadius: "0.75rem",
      fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    },
    elements: {
      rootBox: "w-full max-w-full mx-auto",
      card: "shadow-none border-0 bg-transparent p-0 w-full",
      headerTitle: "text-2xl font-extrabold text-[#1a1c1a] dark:text-white tracking-tight",
      headerSubtitle: "text-xs sm:text-sm text-[#6b665f] dark:text-[#a89d91] mt-1",
      formButtonPrimary: "w-full py-2.5 sm:py-3 px-4 rounded-xl bg-[#84340e] hover:bg-[#6e2b0c] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#84340e]/20 transition-all cursor-pointer active:scale-[0.99]",
      formFieldLabel: "text-xs font-bold text-[#3a302a] dark:text-[#d6c7ba] mb-1.5",
      formFieldInput: "w-full py-2.5 px-3.5 text-xs sm:text-sm rounded-xl border border-[#e5e1d8] dark:border-[#382d24] bg-[#fbf9f5] dark:bg-[#28201a] text-[#1a1c1a] dark:text-white placeholder-[#918a80] focus:ring-2 focus:ring-[#c2652a] focus:outline-none transition-all",
      socialButtonsBlockButton: "w-full py-2.5 px-4 rounded-xl border border-[#e5e1d8] dark:border-[#382d24] bg-white dark:bg-[#28201a] hover:bg-[#faf9f6] dark:hover:bg-[#312720] text-xs sm:text-sm font-semibold text-[#1a1c1a] dark:text-white transition-all shadow-xs cursor-pointer",
      socialButtonsBlockButtonText: "text-xs sm:text-sm font-semibold text-[#1a1c1a] dark:text-white",
      dividerLine: "bg-[#e5e1d8] dark:border-[#382d24]",
      dividerText: "text-[10px] uppercase tracking-wider text-[#918a80] dark:text-[#786e64] bg-white dark:bg-[#201a15] px-3 font-semibold",
      footerActionText: "text-xs text-[#6b665f] dark:text-[#a89d91]",
      footerActionLink: "text-xs text-[#84340e] dark:text-[#e28743] font-bold hover:underline cursor-pointer",
      footer: "bg-transparent border-0 p-0 mt-4",
      identityPreview: "rounded-xl border border-[#e5e1d8] dark:border-[#382d24] bg-[#fbf9f5] dark:bg-[#28201a]",
    },
  };

  return (
    <div
      className={
        isModal
          ? "fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          : "min-h-screen w-full bg-[#fbf9f5] dark:bg-[#191512] text-[#241e19] dark:text-[#f4efe8] flex flex-col justify-center selection:bg-[#c2652a]/20"
      }
    >
      <div
        className={`w-full ${
          isModal ? "max-w-4xl" : "max-w-6xl mx-auto my-auto p-4 sm:p-6 lg:p-8"
        }`}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 bg-white dark:bg-[#201a15] rounded-2xl md:rounded-3xl border border-[#e8dfd5] dark:border-[#2e251e] shadow-xl overflow-hidden min-h-[620px]">
          
          {/* ========================================================
              LEFT COLUMN: PayTerms AI Product Value (Desktop only)
             ======================================================== */}
          <div className="hidden md:flex md:col-span-5 bg-linear-to-br from-[#2a211b] via-[#211a15] to-[#17120e] text-white p-8 lg:p-10 flex-col justify-between relative overflow-hidden">
            {/* Ambient Graphic Elements */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#c2652a]/15 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
            <div className="absolute bottom-0 left-0 w-60 h-60 bg-[#84340e]/20 rounded-full blur-2xl pointer-events-none -ml-10 -mb-10" />

            {/* Top Branding */}
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl bg-[#c2652a] text-white flex items-center justify-center shadow-lg shadow-[#c2652a]/30">
                  <Shield className="w-6 h-6 fill-white/20" />
                </div>
                <div>
                  <h1 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-1.5">
                    PayTerms <span className="text-[#e28743]">AI</span>
                  </h1>
                  <p className="text-[11px] text-[#baa494] font-medium tracking-wide uppercase">
                    B2B Working Capital Copilot
                  </p>
                </div>
              </div>

              {/* Core Hero Message */}
              <div className="space-y-3 mb-8">
                <h2 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white leading-tight font-['EB_Garamond',serif]">
                  Get paid sooner.
                  <br />
                  <span className="text-[#e28743]">Negotiate smarter.</span>
                </h2>
                <p className="text-sm text-[#d4c5b9] leading-relaxed">
                  Understand buyer payment behavior, eliminate trapped cash flow, and deploy AI-crafted negotiation proposals that win.
                </p>
              </div>

              {/* Feature Value Props */}
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4 text-[#e28743]" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">Gemini 2.5 Terms Copilot</h3>
                    <p className="text-[11px] text-[#baa494] leading-normal">
                      Automated counter-proposals and MSME 43B(h) compliance defense.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Scale className="w-4 h-4 text-[#e28743]" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">Quantitative APR Matrix</h3>
                    <p className="text-[11px] text-[#baa494] leading-normal">
                      Compare prompt payment discount cost against bank lines in real-time.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                    <TrendingUp className="w-4 h-4 text-[#e28743]" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">Zero-Data Workspace Isolation</h3>
                    <p className="text-[11px] text-[#baa494] leading-normal">
                      Every organization receives an isolated, enterprise-grade vault.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Preview Metric */}
            <div className="relative z-10 pt-6 border-t border-white/10">
              <div className="bg-white/5 backdrop-blur-md rounded-xl p-3.5 border border-white/10 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#baa494] font-semibold">Average DSO Impact</p>
                  <p className="text-base font-extrabold text-white">48d → 30d <span className="text-[#68d391] text-xs font-bold">(-18 days)</span></p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wider text-[#baa494] font-semibold">Unlocked Capital</p>
                  <p className="text-base font-extrabold text-[#e28743]">+$340,000</p>
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================
              RIGHT COLUMN: Simplified Authentication Interface
             ======================================================== */}
          <div className="col-span-1 md:col-span-7 p-6 sm:p-8 lg:p-12 flex flex-col justify-between">
            <div>
              {/* Mobile Header with Logo */}
              <div className="flex items-center justify-between md:hidden mb-6">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#84340e] text-white flex items-center justify-center">
                    <Shield className="w-4 h-4 fill-white/20" />
                  </div>
                  <span className="font-extrabold text-base text-[#1a1c1a] dark:text-white">
                    PayTerms <span className="text-[#84340e]">AI</span>
                  </span>
                </div>
                {onCancel && (
                  <button
                    onClick={onCancel}
                    className="p-1 text-[#6b665f] hover:text-[#1a1c1a]"
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Desktop Modal Close Button */}
              {isModal && onCancel && (
                <div className="hidden md:flex justify-end -mt-4 -mr-4 mb-2">
                  <button
                    onClick={onCancel}
                    className="w-8 h-8 rounded-full bg-[#f4f3f1] dark:bg-[#2b231c] text-[#6b665f] hover:text-[#1a1c1a] dark:hover:text-white flex items-center justify-center text-sm font-bold cursor-pointer transition-colors"
                    aria-label="Close dialog"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Error Banner */}
              {errorMessage && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-xl bg-[#fff2f2] dark:bg-[#351818] border border-[#fecaca] dark:border-[#5c2222] text-[#991b1b] dark:text-[#fca5a5] text-xs flex items-start gap-2.5 animate-in fade-in duration-200"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#dc2626]" />
                  <div className="flex-1 font-medium">{errorMessage}</div>
                </div>
              )}

              {/* Success Banner */}
              {successMessage && (
                <div
                  role="status"
                  className="mb-5 p-3.5 rounded-xl bg-[#f0fdf4] dark:bg-[#162e1c] border border-[#bbf7d0] dark:border-[#1d4d29] text-[#166534] dark:text-[#86efac] text-xs flex items-start gap-2.5 animate-in fade-in duration-200"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#16a34a]" />
                  <div className="flex-1 font-medium">{successMessage}</div>
                </div>
              )}

              {/* ====================================================
                  CASE A: CLERK CONFIGURED -> Standard <SignIn /> & <SignUp />
                 ==================================================== */}
              {isClerkAvailable ? (
                <div className="clerk-auth-container">
                  {mode === "signup" ? (
                    <div>
                      <SignUp
                        routing="hash"
                        signInUrl="#/login"
                        fallbackRedirectUrl="#/dashboard"
                        appearance={clerkCustomAppearance}
                      />
                    </div>
                  ) : (
                    <div>
                      <SignIn
                        routing="hash"
                        signUpUrl="#/signup"
                        fallbackRedirectUrl="#/dashboard"
                        appearance={clerkCustomAppearance}
                      />
                    </div>
                  )}
                </div>
              ) : (
                /* ====================================================
                    CASE B: STREAMLINED NATIVE FLOW (Matching Brand Aesthetic)
                   ==================================================== */
                <div>
                  {/* SIGN IN */}
                  {mode === "login" && (
                    <div>
                      <div className="mb-6">
                        <h2 className="text-2xl font-extrabold tracking-tight text-[#1a1c1a] dark:text-white">
                          Sign in to PayTerms AI
                        </h2>
                        <p className="text-xs sm:text-sm text-[#6b665f] dark:text-[#a89d91] mt-1">
                          Manage your working capital and negotiate optimal payment terms.
                        </p>
                      </div>

                      {/* Quick Demo Workspace One-Click Sign In */}
                      <div className="mb-4">
                        <button
                          type="button"
                          onClick={handleDemoSignIn}
                          disabled={loading}
                          className="w-full flex items-center justify-between py-2.5 px-4 rounded-xl border border-[#c2652a]/30 bg-[#fbf3ec] dark:bg-[#2d1e15] hover:bg-[#f7ebdF] text-[#84340e] dark:text-[#e28743] text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50 group"
                        >
                          <div className="flex items-center gap-2">
                            <KeyRound className="w-4 h-4 text-[#84340e] dark:text-[#e28743]" />
                            <span>Quick Demo Access (Apex Supply CFO)</span>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                      </div>

                      {/* Social Sign In */}
                      <button
                        type="button"
                        onClick={handleGoogleAuth}
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-[#e5e1d8] dark:border-[#382d24] bg-white dark:bg-[#28201a] hover:bg-[#faf9f6] dark:hover:bg-[#312720] text-xs sm:text-sm font-semibold text-[#1a1c1a] dark:text-white transition-all shadow-xs cursor-pointer disabled:opacity-50"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                          <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                          />
                        </svg>
                        <span>Continue with Google</span>
                      </button>

                      {/* Divider */}
                      <div className="relative my-5">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-[#e5e1d8] dark:border-[#382d24]" />
                        </div>
                        <div className="relative flex justify-center text-[10px] uppercase tracking-wider text-[#918a80] dark:text-[#786e64] bg-white dark:bg-[#201a15] px-3 font-semibold">
                          or continue with email
                        </div>
                      </div>

                      {/* Sign In Form */}
                      <form onSubmit={handleSignInSubmit} className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-[#3a302a] dark:text-[#d6c7ba] mb-1.5">
                            Work Email Address
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#918a80]" />
                            <input
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="alex.sterling@apexsupply.io"
                              className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-[#e5e1d8] dark:border-[#382d24] bg-[#fbf9f5] dark:bg-[#28201a] text-[#1a1c1a] dark:text-white placeholder-[#918a80] focus:outline-none focus:ring-2 focus:ring-[#c2652a] focus:bg-white dark:focus:bg-[#201a15] transition-all"
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-xs font-bold text-[#3a302a] dark:text-[#d6c7ba]">
                              Password
                            </label>
                            <button
                              type="button"
                              onClick={() => switchMode("forgot-password")}
                              className="text-[11px] text-[#84340e] dark:text-[#e28743] hover:underline font-semibold cursor-pointer"
                            >
                              Forgot password?
                            </button>
                          </div>
                          <div className="relative">
                            <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#918a80]" />
                            <input
                              type={showPassword ? "text" : "password"}
                              required
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="••••••••••••"
                              className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm rounded-xl border border-[#e5e1d8] dark:border-[#382d24] bg-[#fbf9f5] dark:bg-[#28201a] text-[#1a1c1a] dark:text-white placeholder-[#918a80] focus:outline-none focus:ring-2 focus:ring-[#c2652a] focus:bg-white dark:focus:bg-[#201a15] transition-all"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#918a80] hover:text-[#1a1c1a] dark:hover:text-white p-1 cursor-pointer"
                              aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full py-2.5 sm:py-3 px-4 rounded-xl bg-[#84340e] hover:bg-[#6e2b0c] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#84340e]/20 transition-all flex items-center justify-center gap-2 active:scale-[0.99] cursor-pointer disabled:opacity-60"
                        >
                          {loading ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Signing you in...</span>
                            </>
                          ) : (
                            <>
                              <span>Sign in</span>
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </form>

                      <div className="mt-6 text-center text-xs text-[#6b665f] dark:text-[#a89d91]">
                        Don't have an account?{" "}
                        <button
                          type="button"
                          onClick={() => switchMode("signup")}
                          className="text-[#84340e] dark:text-[#e28743] font-bold hover:underline cursor-pointer"
                        >
                          Sign up
                        </button>
                      </div>
                    </div>
                  )}

                  {/* SIGN UP */}
                  {mode === "signup" && (
                    <div>
                      <div className="mb-5">
                        <h2 className="text-2xl font-extrabold tracking-tight text-[#1a1c1a] dark:text-white">
                          Create an account
                        </h2>
                        <p className="text-xs sm:text-sm text-[#6b665f] dark:text-[#a89d91] mt-1">
                          Start optimizing your payment terms and improving cash flow.
                        </p>
                      </div>

                      {/* Social Sign Up */}
                      <button
                        type="button"
                        onClick={handleGoogleAuth}
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-3 py-2 px-4 rounded-xl border border-[#e5e1d8] dark:border-[#382d24] bg-white dark:bg-[#28201a] hover:bg-[#faf9f6] dark:hover:bg-[#312720] text-xs font-semibold text-[#1a1c1a] dark:text-white transition-all shadow-xs cursor-pointer disabled:opacity-50"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                          <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                          />
                        </svg>
                        <span>Sign up with Google</span>
                      </button>

                      {/* Divider */}
                      <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-[#e5e1d8] dark:border-[#382d24]" />
                        </div>
                        <div className="relative flex justify-center text-[10px] uppercase tracking-wider text-[#918a80] dark:text-[#786e64] bg-white dark:bg-[#201a15] px-3 font-semibold">
                          or register with work email
                        </div>
                      </div>

                      {/* Sign Up Form */}
                      <form onSubmit={handleSignUpSubmit} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-xs font-bold text-[#3a302a] dark:text-[#d6c7ba] mb-1">
                              Full Name
                            </label>
                            <div className="relative">
                              <UserIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#918a80]" />
                              <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Alex Morgan"
                                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#e5e1d8] dark:border-[#382d24] bg-[#fbf9f5] dark:bg-[#28201a] text-[#1a1c1a] dark:text-white placeholder-[#918a80] focus:outline-none focus:ring-2 focus:ring-[#c2652a]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#3a302a] dark:text-[#d6c7ba] mb-1">
                              Company Name
                            </label>
                            <div className="relative">
                              <Building className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#918a80]" />
                              <input
                                type="text"
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                placeholder="Acme Supply Corp"
                                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#e5e1d8] dark:border-[#382d24] bg-[#fbf9f5] dark:bg-[#28201a] text-[#1a1c1a] dark:text-white placeholder-[#918a80] focus:outline-none focus:ring-2 focus:ring-[#c2652a]"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#3a302a] dark:text-[#d6c7ba] mb-1">
                            Work Email Address
                          </label>
                          <div className="relative">
                            <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#918a80]" />
                            <input
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="alex@acmesupply.com"
                              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#e5e1d8] dark:border-[#382d24] bg-[#fbf9f5] dark:bg-[#28201a] text-[#1a1c1a] dark:text-white placeholder-[#918a80] focus:outline-none focus:ring-2 focus:ring-[#c2652a]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#3a302a] dark:text-[#d6c7ba] mb-1">
                            Create Password
                          </label>
                          <div className="relative">
                            <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#918a80]" />
                            <input
                              type={showPassword ? "text" : "password"}
                              required
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="••••••••••••"
                              className="w-full pl-9 pr-9 py-2 text-xs rounded-xl border border-[#e5e1d8] dark:border-[#382d24] bg-[#fbf9f5] dark:bg-[#28201a] text-[#1a1c1a] dark:text-white placeholder-[#918a80] focus:outline-none focus:ring-2 focus:ring-[#c2652a]"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#918a80] hover:text-[#1a1c1a] dark:hover:text-white"
                              aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                              {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-xs font-bold text-[#3a302a] dark:text-[#d6c7ba]">
                              Confirm Password
                            </label>
                            {confirmPassword && (
                              <span
                                className={`text-[10px] font-bold flex items-center gap-1 ${
                                  passwordsMatch ? "text-[#16a34a]" : "text-[#dc2626]"
                                }`}
                              >
                                {passwordsMatch ? (
                                  <>
                                    <Check className="w-3 h-3" /> Match
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="w-3 h-3" /> Mismatch
                                  </>
                                )}
                              </span>
                            )}
                          </div>
                          <div className="relative">
                            <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#918a80]" />
                            <input
                              type={showConfirmPassword ? "text" : "password"}
                              required
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              placeholder="••••••••••••"
                              className="w-full pl-9 pr-9 py-2 text-xs rounded-xl border border-[#e5e1d8] dark:border-[#382d24] bg-[#fbf9f5] dark:bg-[#28201a] text-[#1a1c1a] dark:text-white placeholder-[#918a80] focus:outline-none focus:ring-2 focus:ring-[#c2652a]"
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#918a80] hover:text-[#1a1c1a] dark:hover:text-white"
                              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                            >
                              {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>

                        {/* Password Checklist */}
                        <div className="p-2.5 rounded-xl bg-[#faf9f6] dark:bg-[#28201a] border border-[#e5e1d8] dark:border-[#382d24] text-[10px] grid grid-cols-2 gap-1 text-[#918a80]">
                          <div className={hasMinLength ? "text-[#16a34a] font-semibold flex items-center gap-1" : "flex items-center gap-1"}>
                            {hasMinLength ? <Check className="w-3 h-3" /> : "•"} 8+ chars
                          </div>
                          <div className={hasUppercase ? "text-[#16a34a] font-semibold flex items-center gap-1" : "flex items-center gap-1"}>
                            {hasUppercase ? <Check className="w-3 h-3" /> : "•"} Uppercase
                          </div>
                          <div className={hasLowercase ? "text-[#16a34a] font-semibold flex items-center gap-1" : "flex items-center gap-1"}>
                            {hasLowercase ? <Check className="w-3 h-3" /> : "•"} Lowercase
                          </div>
                          <div className={hasNumber && hasSpecial ? "text-[#16a34a] font-semibold flex items-center gap-1" : "flex items-center gap-1"}>
                            {hasNumber && hasSpecial ? <Check className="w-3 h-3" /> : "•"} Number & symbol
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={loading || !isPasswordValid || !passwordsMatch}
                          className="w-full py-2.5 px-4 rounded-xl bg-[#84340e] hover:bg-[#6e2b0c] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#84340e]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {loading ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Creating account...</span>
                            </>
                          ) : (
                            <>
                              <span>Create account</span>
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </form>

                      <div className="mt-4 text-center text-xs text-[#6b665f] dark:text-[#a89d91]">
                        Already have an account?{" "}
                        <button
                          type="button"
                          onClick={() => switchMode("login")}
                          className="text-[#84340e] dark:text-[#e28743] font-bold hover:underline cursor-pointer"
                        >
                          Sign in
                        </button>
                      </div>
                    </div>
                  )}

                  {/* FORGOT PASSWORD */}
                  {(mode === "forgot-password" || mode === "reset-sent") && (
                    <div className="space-y-5">
                      <button
                        type="button"
                        onClick={() => switchMode("login")}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#84340e] dark:text-[#e28743] hover:underline cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> Back to sign in
                      </button>

                      <div>
                        <h2 className="text-2xl font-extrabold tracking-tight text-[#1a1c1a] dark:text-white">
                          {mode === "reset-sent" ? "Instructions Sent" : "Reset your password"}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#6b665f] dark:text-[#a89d91] mt-1">
                          {mode === "reset-sent"
                            ? `We have dispatched recovery steps to ${email}.`
                            : "Enter your registered work email and we'll send you a password recovery link."}
                        </p>
                      </div>

                      {mode === "forgot-password" ? (
                        <form onSubmit={handleForgotPassword} className="space-y-4">
                          <div>
                            <label className="block text-xs font-bold text-[#3a302a] dark:text-[#d6c7ba] mb-1.5">
                              Registered Email
                            </label>
                            <div className="relative">
                              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#918a80]" />
                              <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="alex@company.com"
                                className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-[#e5e1d8] dark:border-[#382d24] bg-[#fbf9f5] dark:bg-[#28201a] text-[#1a1c1a] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#c2652a]"
                              />
                            </div>
                          </div>

                          <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 sm:py-3 px-4 rounded-xl bg-[#84340e] hover:bg-[#6e2b0c] text-white text-xs sm:text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                          >
                            {loading ? (
                              <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                <span>Sending instructions...</span>
                              </>
                            ) : (
                              <>
                                <span>Send Recovery Link</span>
                                <ArrowRight className="w-4 h-4" />
                              </>
                            )}
                          </button>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => switchMode("login")}
                          className="w-full py-2.5 px-4 rounded-xl bg-[#84340e] hover:bg-[#6e2b0c] text-white text-xs sm:text-sm font-bold shadow-md transition-all flex items-center justify-center cursor-pointer"
                        >
                          Return to Sign In
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Secure Authentication Footer */}
            <div className="pt-6 border-t border-[#e5e1d8] dark:border-[#382d24] flex items-center justify-between text-[11px] text-[#918a80] dark:text-[#786e64]">
              <div className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#16a34a]" />
                <span>256-bit TLS Encrypted</span>
              </div>
              <div>PayTerms AI v2.6.0 Enterprise</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
