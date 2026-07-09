"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { useAuthStore } from "@/stores/authStore";
import { useRouter } from "next/navigation";
import { useState, useCallback, useEffect } from "react";
import { useAuthInteractionStore } from "@/stores/authInteractionStore";
import Link from "next/link";

const authSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[a-z]/, "Must contain a lowercase letter")
    .regex(/[0-9]/, "Must contain a number")
    .regex(/[^A-Za-z0-9]/, "Must contain a special character"),
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
});

type AuthFormData = z.infer<typeof authSchema>;

interface AuthFormProps {
  type: "login" | "signup";
}

export function AuthForm({ type }: AuthFormProps) {
  const router = useRouter();
  const { login, register: registerUser, isLoading, error } = useAuthStore();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    setFocusField,
    setError: setInteractionError,
    setSuccess: setInteractionSuccess,
    setInteractionIntensity,
  } = useAuthInteractionStore();

  const makeFocusHandler = useCallback(
    (field: 'email' | 'password' | 'name' | null) => ({
      onFocus: () => {
        setFocusField(field);
        setInteractionIntensity(1);
      },
      onBlur: () => {
        setFocusField(null);
        setInteractionIntensity(0);
      },
    }),
    [setFocusField, setInteractionIntensity]
  );

  useEffect(() => {
    if (formError || error) {
      setInteractionError(true);
      const timer = setTimeout(() => setInteractionError(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [formError, error, setInteractionError]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
  });

  const onSubmit = async (data: AuthFormData) => {
    setFormError(null);
    let success = false;
    
    if (type === "login") {
      success = await login(data.email, data.password);
    } else {
      success = await registerUser(data.email, data.password, data.name);
    }

    if (success) {
      router.push("/dashboard");
    } else {
      setFormError(useAuthStore.getState().error || "Authentication failed");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md space-y-8 p-8 rounded-3xl border bg-card shadow-xl"
    >
      <div className="text-center">
        <h2 className="text-2xl font-bold tracking-tight">
          {type === "login" ? "Welcome back" : "Create your account"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {type === "login"
            ? "Enter your credentials to access your workspace"
            : "Join TaskForge and start shipping faster"}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {type === "signup" && (
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              placeholder="John Doe"
              {...register("name")}
              className={errors.name ? "border-destructive" : ""}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            {...register("email")}
            className={errors.email ? "border-destructive" : ""}
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            {...register("password")}
            className={errors.password ? "border-destructive" : ""}
          />
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>

        {(formError || error) && (
          <div className="text-sm text-destructive text-center space-y-2">
            <p>{formError || error}</p>
            {type === "login" && (
              <p className="text-xs text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Link href="/register" className="text-primary underline underline-offset-2 hover:brightness-125">
                  Sign up here
                </Link>
              </p>
            )}
          </div>
        )}

        <Button type="submit" className="w-full h-11" disabled={isLoading}>
          {isLoading
            ? "Processing..."
            : type === "login"
            ? "Sign In"
            : "Create Account"}
        </Button>
      </form>
    </motion.div>
  );
}
