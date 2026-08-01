"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  LogIn, UserPlus, Sparkles, Loader2, Eye, EyeOff,
  Mail, Lock, User, AtSign, ShieldCheck, GitBranch, Globe,
  CheckCircle, XCircle, AlertCircle
} from "lucide-react";
import Link from "next/link";
import { API_URL } from "@/lib/config";

// ─── Container with staggered entrance ───
const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.2 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 18 } },
};

// ─── Magnetic button component (#4) ───
function MagneticButton({
  children,
  className,
  onClick,
  disabled,
  type,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 15 });
  const springY = useSpring(y, { stiffness: 300, damping: 15 });

  const handleMouse = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    x.set((e.clientX - cx) * 0.15);
    y.set((e.clientY - cy) * 0.15);
  };
  const reset = () => { x.set(0); y.set(0); };

  return (
    <motion.button
      ref={ref}
      type={type}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      style={{ x: springX, y: springY }}
      onClick={onClick}
      disabled={disabled}
      className={className}
    >
      {children}
    </motion.button>
  );
}

// ─── 3D Tilt card wrapper (#9) ───
function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 20 });
  const sry = useSpring(ry, { stiffness: 200, damping: 20 });

  const handleMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    ry.set(px * 8);
    rx.set(-py * 8);
  };
  const reset = () => { rx.set(0); ry.set(0); };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={{ perspective: 1000, rotateX: srx, rotateY: sry }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Password strength indicator (#8) ───
function PasswordStrength({ password }: { password: string }) {
  const calc = () => {
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };
  const score = calc();
  const pct = (score / 6) * 100;
  const label = ["", "Weak", "Fair", "Good", "Great", "Strong", "Secure"][score];

  return (
    <div className="space-y-1">
      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          className="h-full rounded-full transition-colors"
          style={{
            background: score <= 2 ? "#ef4444" : score <= 4 ? "#eab308" : "#22c55e",
            boxShadow: score >= 5 ? "0 0 8px rgba(34,197,94,0.5)" : "none",
          }}
        />
      </div>
      <p className={`text-[10px] font-bold uppercase tracking-widest ${score <= 2 ? "text-red-400" : score <= 4 ? "text-yellow-400" : "text-green-400"}`}>
        {label}{password.length > 0 ? ` — ${Math.round(pct)}%` : ""}
      </p>
    </div>
  );
}

// ─── Animated field focus glow (#3) ───
function GlowInput({ icon: Icon, label, id, type, value, onChange, placeholder, error, ...props }: { icon?: React.ComponentType<{ className?: string }>; label: string; id: string; type?: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder?: string; error?: string; [key: string]: unknown }) {
  const [focused, setFocused] = useState(false);
  return (
    <motion.div className="space-y-2" variants={fadeUp}>
      <Label htmlFor={id} className="text-xs font-bold uppercase tracking-widest text-gray-400">{label}</Label>
      <div className="relative">
        {Icon && <Icon className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${focused ? "text-primary" : "text-gray-600"}`} />}
        <Input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={`rounded-xl bg-white/5 border h-12 text-sm transition-all duration-300 ${Icon ? "pl-10" : ""} ${
            focused ? "border-primary/50 shadow-[0_0_20px_rgba(0,238,255,0.15)]" : "border-white/10"
          } ${error ? "border-red-500/50" : ""}`}
          {...props}
        />
      </div>
      {error && <motion.p initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="text-[10px] text-red-400 font-bold">{error}</motion.p>}
    </motion.div>
  );
}

// ─── OTP input (6 digits) ───
function OTPInput({ length = 6, onComplete }: { length?: number; onComplete: (code: string) => void }) {
  const [otp, setOtp] = useState(new Array(length).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (i: number, val: string) => {
    if (!/^\d?$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[i] = val;
    setOtp(newOtp);
    if (val && i < length - 1) refs.current[i + 1]?.focus();
    if (newOtp.every((d) => d)) onComplete(newOtp.join(""));
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) refs.current[i - 1]?.focus();
  };

  useEffect(() => { refs.current[0]?.focus(); }, []);

  return (
    <div className="flex gap-2 justify-center">
      {otp.map((d, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={d}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className="w-10 h-12 text-center text-lg font-bold rounded-xl bg-white/5 border border-white/10 focus:border-primary/50 focus:shadow-[0_0_15px_rgba(0,238,255,0.15)] outline-none transition-all"
        />
      ))}
    </div>
  );
}

// ─── Shake animation wrapper (#5) ───
function Shake({ children, trigger }: { children: React.ReactNode; trigger: number }) {
  return (
    <motion.div
      animate={trigger > 0 ? { x: [0, -10, 10, -8, 8, -4, 4, 0] } : {}}
      transition={{ duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
}

// ─── Typing particle trail (#11) ───
function TypingParticles({ active }: { active: boolean }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute -bottom-6 left-0 right-0 flex justify-center gap-1"
        >
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: 0, opacity: 0.8 }}
              animate={{ y: -8 - (i % 4) * 2.6, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 + i * 0.08, repeat: Infinity, repeatDelay: 0.2 }}
              className="w-1 h-1 rounded-full bg-primary"
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── AUTH OPTIONS BUTTONS (#12) ───
function AuthOption({ icon: Icon, label, href }: { icon: React.ComponentType<{ className?: string }>; label: string; href: string }) {
  return (
    <a href={href}
      className="flex items-center justify-center gap-3 w-full rounded-full h-12 font-bold uppercase text-[10px] tracking-widest border border-white/10 bg-white/5 hover:bg-white/10 transition-all"
    >
      <Icon className="w-5 h-5" /> {label}
    </a>
  );
}

// ─── SUCCESS CHECKMARK (#6) ───
function SuccessCheck() {
  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className="flex items-center justify-center"
    >
      <motion.div
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center"
      >
        <CheckCircle className="w-8 h-8 text-green-400" />
      </motion.div>
    </motion.div>
  );
}

// ══════════════════════════════════════════════
//  MAIN AuthCard COMPONENT
// ══════════════════════════════════════════════

interface AuthCardProps {
  mode: "login" | "signup";
}

export default function AuthCard({ mode }: AuthCardProps) {
  const router = useRouter();
  const { login, register: authRegister, guestLogin, isLoading, error } = useAuthStore();

  const [formMode, setFormMode] = useState(mode);
  const [step, setStep] = useState<"form" | "otp" | "success">("form");
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Form fields
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");

  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [localError, setLocalError] = useState("");

  const isLogin = formMode === "login";
  const displayError = error || localError;

  // Resend countdown
  useEffect(() => {
    if (resendTimer > 0) {
      const t = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendTimer]);

  // ─── Send OTP ───
  const handleSendOtp = async () => {
    try {
      const res = await fetch(`${API_URL}/auth/send-otp?email=${encodeURIComponent(email)}&purpose=verify`, {
        method: "POST",
      });
      if (res.ok) {
        setOtpSent(true);
        setResendTimer(60);
      } else {
        const data = await res.json();
        setLocalError(data.detail || "Failed to send OTP");
      }
    } catch {
      setLocalError("Network error");
    }
  };

  // ─── Verify OTP ───
  const handleVerifyOtp = async (code?: string) => {
    const otp = code || otpCode;
    if (otp.length !== 6) return;
    try {
      const res = await fetch(`${API_URL}/auth/verify-otp?email=${encodeURIComponent(email)}&code=${encodeURIComponent(otp)}&purpose=verify`, {
        method: "POST",
      });
      if (res.ok) {
        setStep("success");
        setTimeout(() => {
          if (isLogin) {
            login(email, password).then((ok) => ok && router.push("/dashboard"));
          } else {
            authRegister(email, password, name).then((ok) => ok && router.push("/dashboard"));
          }
        }, 1200);
      } else {
        const data = await res.json();
        setLocalError(data.detail || "Invalid OTP");
      }
    } catch {
      setLocalError("Network error");
    }
  };

  // ─── Submit ───
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");

    if (!email || !password) { setLocalError("Fill all required fields"); setShakeKey((k) => k + 1); return; }
    if (password.length < 6) { setLocalError("Password must be 6+ characters"); setShakeKey((k) => k + 1); return; }
    if (!isLogin && password !== confirmPassword) { setLocalError("Passwords don't match"); setShakeKey((k) => k + 1); return; }

    if (isLogin) {
      // Direct login
      const ok = await login(email, password);
      if (ok) router.push("/dashboard");
      else setShakeKey((k) => k + 1);
    } else {
      // Signup → send OTP first
      if (!otpSent) {
        await handleSendOtp();
        setStep("otp");
      } else {
        const ok = await authRegister(email, password, name);
        if (ok) router.push("/dashboard");
        else setShakeKey((k) => k + 1);
      }
    }
  };

  const toggleMode = () => {
    const newMode = isLogin ? "signup" : "login";
    setFormMode(newMode);
    setStep("form");
    setOtpSent(false);
    setOtpCode("");
    setLocalError("");
    router.push(newMode === "login" ? "/login" : "/signup");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
      {/* #7 Theme-aware glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-gradient-to-r from-primary/5 via-secondary/5 to-accent/5 rounded-full blur-[150px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md relative z-10"
      >
        {/* #2 Staggered entrance */}
        <motion.div variants={stagger} initial="hidden" animate="show" className="text-center mb-8">
          <motion.div variants={fadeUp} className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-black uppercase italic tracking-tighter text-chrome">TODO</h1>
          </motion.div>
          <motion.p variants={fadeUp} className="text-muted-foreground uppercase text-[10px] font-bold tracking-[0.3em]">
            {isLogin ? "Sign in to your neural workspace" : "Create your neural workspace"}
          </motion.p>
        </motion.div>

        {/* #9 3D Tilt Card */}
        <TiltCard>
          {/* #5 Shake on error */}
          <Shake trigger={shakeKey}>
            <Card className="rounded-3xl border border-white/10 bg-background/80 backdrop-blur-2xl p-8 shadow-2xl">
              {step === "success" ? (
                /* #6 Success checkmark */
                <div className="flex flex-col items-center gap-4 py-12">
                  <SuccessCheck />
                  <p className="text-lg font-bold text-green-400">Neural Link Established</p>
                  <p className="text-sm text-muted-foreground">Redirecting to your workspace...</p>
                </div>
              ) : step === "otp" ? (
                /* OTP verification step */
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                  <div className="text-center">
                    <ShieldCheck className="w-12 h-12 text-primary mx-auto mb-4" />
                    <h2 className="text-xl font-bold">Verify Your Email</h2>
                    <p className="text-sm text-muted-foreground mt-2">
                      Enter the 6-digit code sent to <strong className="text-white">{email}</strong>
                    </p>
                  </div>
                  <OTPInput length={6} onComplete={(code) => handleVerifyOtp(code)} />
                  <p className="text-center text-[10px] text-muted-foreground">
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : (
                      <button onClick={handleSendOtp} className="text-primary hover:underline">Resend OTP</button>
                    )}
                  </p>
                  {localError && <p className="text-center text-xs text-red-400 font-bold">{localError}</p>}
                </motion.div>
              ) : (
                /* Main form */
                <motion.form variants={stagger} initial="hidden" animate="show" onSubmit={handleSubmit} className="space-y-5">

                  {/* Username */}
                  <GlowInput icon={AtSign} label="Username" id="username" value={username}
                    onChange={(e) => setUsername(e.target.value)} placeholder="@username" />

                  {/* Email (#1) — shimmer particles on type */}
                  <div className="relative">
                    <GlowInput icon={Mail} label="Email" id="email" type="email" value={email}
                      onChange={(e) => { setEmail(e.target.value); setIsTyping(true); if (typingTimer.current) clearTimeout(typingTimer.current); typingTimer.current = setTimeout(() => setIsTyping(false), 1000); }}
                      placeholder="you@example.com" required />
                    <TypingParticles active={isTyping && !!email} />
                  </div>

                  {/* Password + toggle */}
                  <div className="relative">
                    <GlowInput icon={Lock} label="Password" id="password"
                      type={showPwd ? "text" : "password"} value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••" required />
                    <button type="button" onClick={() => setShowPwd(!showPwd)}
                      className="absolute right-3 top-[38px] text-gray-500 hover:text-white">
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* #8 Password strength (only signup) */}
                  {!isLogin && <PasswordStrength password={password} />}

                  {/* Confirm password (only signup) */}
                  {!isLogin && (
                    <div className="relative">
                      <GlowInput icon={Lock} label="Confirm Password" id="confirm"
                        type={showConfirm ? "text" : "password"} value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••" required />
                      <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                        className="absolute right-3 top-[38px] text-gray-500 hover:text-white">
                        {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  )}

                  {/* Error */}
                  {displayError && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                      <motion.p className="text-xs text-red-400 font-bold text-center flex items-center justify-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {displayError}
                      </motion.p>
                      {isLogin && (
                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-[11px] text-center text-muted-foreground">
                          Don&apos;t have an account?{" "}
                          <button type="button" onClick={toggleMode} className="text-primary hover:underline font-bold">
                            Sign up here
                          </button>
                        </motion.p>
                      )}
                    </motion.div>
                  )}

                  {/* #4 Magnetic submit button */}
                  <MagneticButton type="submit" disabled={isLoading}
                    className="w-full rounded-full h-12 font-bold uppercase text-[10px] tracking-widest bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : isLogin ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                    {isLoading ? "Processing..." : isLogin ? "Sign In" : "Create Account"}
                  </MagneticButton>

                  {/* Guest */}
                  <motion.div variants={fadeUp}>
                    <Button type="button" onClick={() => { guestLogin(); router.push("/dashboard"); }}
                      variant="outline" className="w-full rounded-full h-12 font-bold uppercase text-[10px] tracking-widest border-white/10 bg-white/5 hover:bg-white/10">
                      <Sparkles className="w-4 h-4 mr-2" /> Continue as Guest
                    </Button>
                  </motion.div>

                  {/* Toggle mode */}
                  <motion.p variants={fadeUp} className="text-center text-sm text-muted-foreground">
                    {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
                    <button type="button" onClick={toggleMode} className="text-primary hover:underline font-bold">
                      {isLogin ? "Sign up" : "Sign in"}
                    </button>
                  </motion.p>
                </motion.form>
              )}
            </Card>
          </Shake>
        </TiltCard>
      </motion.div>
    </div>
  );
}
