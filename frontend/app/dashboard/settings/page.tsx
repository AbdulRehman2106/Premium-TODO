"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useTheme } from "next-themes";
import { THEMES, type ThemeName } from "@/themes";
import { ThemePreview3D } from "@/components/three/ThemePreview3D";
import { LogOut, User, Mail, Shield, Key, Save, Loader2, CheckCircle, AlertCircle, Palette, Settings } from "lucide-react";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { GenericEmptyState } from "@/components/shared/GenericEmptyState";
import { motion, AnimatePresence } from "framer-motion";
import { API_URL } from "@/lib/config";

export default function SettingsPage() {
  const router = useRouter();
  const { token, logout } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // Standard hydration guard: flips once after mount to avoid SSR mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);
  const isGuest = !token && mounted;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [profileLoading, setProfileLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const fetchProfile = async () => {
    if (isGuest) {
      setName("Guest User");
      setEmail("guest@neural.core");
      return;
    }
    setProfileLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setName(data.full_name || "");
        setEmail(data.email || "");
      }
    } catch (e) {
      // silent — token might be stale
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
    fetchProfile();
  }, [token]);

  const saveProfile = async () => {
    if (isGuest) {
      setToast({ type: "error", message: "Login required to save profile" });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/auth/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email, full_name: name }),
      });
      if (res.ok) {
        setToast({ type: "success", message: "Profile updated" });
      } else {
        const err = await res.json().catch(() => ({}));
        setToast({ type: "error", message: err.detail || "Failed to update" });
      }
    } catch {
      setToast({ type: "error", message: "Network error" });
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    if (isGuest) {
      setToast({ type: "error", message: "Login required to change password" });
      return;
    }
    if (newPassword !== confirmPassword) {
      setToast({ type: "error", message: "Passwords do not match" });
      return;
    }
    if (newPassword.length < 6) {
      setToast({ type: "error", message: "Password must be at least 6 characters" });
      return;
    }
    setChangingPwd(true);
    try {
      const res = await fetch(`${API_URL}/auth/change-password?old_password=${encodeURIComponent(currentPassword)}&new_password=${encodeURIComponent(newPassword)}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setToast({ type: "success", message: "Password changed" });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        const err = await res.json().catch(() => ({}));
        setToast({ type: "error", message: err.detail || "Failed to change password" });
      }
    } catch {
      setToast({ type: "error", message: "Network error" });
    } finally {
      setChangingPwd(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  if (isGuest) {
    return (
      <ErrorBoundary>
      <GenericEmptyState
        icon={<Settings className="h-8 w-8 text-primary/50" />}
        title="Settings require an account"
        description="Login to manage your profile, password, and preferences."
        fullPage
      />
      </ErrorBoundary>
    );
  }

  return (
    <div className="space-y-8 relative">
      {/* Toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-6 py-3 rounded-2xl border shadow-2xl backdrop-blur-xl text-sm font-bold ${
              toast.type === "success"
                ? "bg-green-500/10 border-green-500/30 text-green-400"
                : "bg-red-500/10 border-red-500/30 text-red-400"
            }`}
          >
            {toast.type === "success" ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <div>
        <h2 className="text-3xl font-black italic uppercase tracking-tighter text-chrome">User Settings</h2>
        <p className="text-muted-foreground uppercase text-[10px] font-bold tracking-[0.3em] mt-2">Manage your account and preferences</p>
      </div>

      {isGuest && (
        <Card className="rounded-2xl p-6 bg-gradient-to-br from-yellow-500/10 via-yellow-500/5 to-transparent border border-yellow-500/20">
          <p className="text-sm font-bold text-yellow-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Guest mode — login to save changes
          </p>
        </Card>
      )}

      <div className="grid gap-6">
        {/* Profile Information */}
        <Card className="rounded-2xl p-6 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/5 border border-white/10">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Profile Information
          </h3>
          {profileLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-bold uppercase tracking-widest text-gray-400">Full Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl bg-white/5 border-white/10 text-white placeholder:text-gray-600"
                  placeholder="Your name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-bold uppercase tracking-widest text-gray-400">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl bg-white/5 border-white/10 text-white placeholder:text-gray-600"
                  placeholder="your@email.com"
                />
              </div>
              <Button
                onClick={saveProfile}
                disabled={saving || isGuest}
                className="rounded-full px-8 font-bold uppercase text-[10px] tracking-widest bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all shadow-lg shadow-primary/20"
              >
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Save Changes
              </Button>
            </div>
          )}
        </Card>

        {/* Change Password */}
        <Card className="rounded-2xl p-6 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/5 border border-white/10">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Key className="w-5 h-5 text-primary" />
            Change Password
          </h3>
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="current-pwd" className="text-xs font-bold uppercase tracking-widest text-gray-400">Current Password</Label>
              <Input
                id="current-pwd"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="rounded-xl bg-white/5 border-white/10 text-white"
                placeholder="••••••••"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-pwd" className="text-xs font-bold uppercase tracking-widest text-gray-400">New Password</Label>
              <Input
                id="new-pwd"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="rounded-xl bg-white/5 border-white/10 text-white"
                placeholder="••••••••"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-pwd" className="text-xs font-bold uppercase tracking-widest text-gray-400">Confirm New Password</Label>
              <Input
                id="confirm-pwd"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="rounded-xl bg-white/5 border-white/10 text-white"
                placeholder="••••••••"
              />
            </div>
            <Button
              onClick={changePassword}
              disabled={changingPwd || isGuest}
              className="rounded-full px-8 font-bold uppercase text-[10px] tracking-widest bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-90 transition-all shadow-lg shadow-cyan-500/20"
            >
              {changingPwd ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Shield className="w-4 h-4 mr-2" />}
              Update Password
            </Button>
          </div>
        </Card>

        {/* Theme Selection */}
        <Card className="rounded-2xl p-6 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/5 border border-white/10">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            Theme
          </h3>
          {mounted && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {THEMES.filter((t) => t.id !== "light" && t.id !== "minimal").map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={`group relative flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all duration-200 ${
                    theme === t.id
                      ? "border-primary bg-primary/10 shadow-lg shadow-primary/20"
                      : "border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10"
                  }`}
                >
                  <div className="w-full aspect-square rounded-xl overflow-hidden">
                    <ThemePreview3D themeName={t.id} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground group-hover:text-foreground transition-colors">
                    {t.displayName}
                  </span>
                </button>
              ))}
            </div>
          )}
        </Card>

        {/* Security */}
        <Card className="rounded-2xl p-6 bg-gradient-to-br from-red-500/10 via-red-500/5 to-transparent border border-red-500/20">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <LogOut className="w-5 h-5 text-red-400" />
            Session
          </h3>
          <Button
            onClick={handleLogout}
            variant="destructive"
            className="rounded-full px-6 font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-red-500/20"
          >
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
        </Card>
      </div>
    </div>
  );
}
