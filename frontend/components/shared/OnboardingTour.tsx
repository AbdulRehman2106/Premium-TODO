"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Onboarding3D } from "@/components/three/Onboarding3D";

interface Step {
  id: number;
  title: string;
  description: string;
  arrow: "top" | "bottom" | "left" | "right" | "bottom-right";
}

const STEPS: Step[] = [
  {
    id: 1,
    title: "Welcome to Neural TODO",
    description: "Experience AI-powered task management with a beautiful cinematic interface.",
    arrow: "top",
  },
  {
    id: 2,
    title: "Create Tasks",
    description: "Use the + New Task button to create tasks using natural language.",
    arrow: "bottom",
  },
  {
    id: 3,
    title: "AI Assistant",
    description: "Chat with the AI assistant to help manage your tasks — your copilot is here.",
    arrow: "bottom-right",
  },
  {
    id: 4,
    title: "Explore Settings",
    description: "Customise themes, preferences, and account settings from the sidebar.",
    arrow: "left",
  },
];

export function OnboardingTour() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    setMounted(true);
    const onboarded = localStorage.getItem("neural_onboarded");
    if (onboarded !== "true") setVisible(true);
  }, []);

  const finish = useCallback(() => {
    localStorage.setItem("neural_onboarded", "true");
    setVisible(false);
  }, []);

  const next = useCallback(() => {
    if (step < STEPS.length - 1) setStep((s) => s + 1);
    else finish();
  }, [step, finish]);

  if (!mounted) return null;

  const s = STEPS[step];
  const isLast = step === STEPS.length - 1;

  /* DOM selectors for the 3D highlight per step */
  const stepSelectors: string[] = [
    "body",                              /* step 0 – welcome, center */
    "[data-tour-id=\"new-task-btn\"]",    /* step 1 – New Task button */
    "[data-tour-id=\"ai-assistant-btn\"]",/* step 2 – AI Assistant */
    "[data-tour-id=\"settings-link\"]",   /* step 3 – Settings link */
  ];

  return createPortal(
    <AnimatePresence>
      {visible && (
        <>
          {/* 3D overlay background */}
          <Onboarding3D step={step} targetSelectors={stepSelectors} />

          {/* Backdrop */}
          <motion.div
            key="onboarding-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            {/* Card */}
            <motion.div
              key={`onboarding-step-${step}`}
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className="w-full max-w-sm bg-card border border-border/50 rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Arrow indicator */}
              <div className="flex justify-center pt-6 pb-2">
                <Arrow dir={s.arrow} />
              </div>

              {/* Body */}
              <div className="px-6 pb-6 text-center">
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground mb-1">
                  Step {step + 1} / {STEPS.length}
                </p>
                <h3 className="text-xl font-bold mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {s.description}
                </p>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between border-t border-border/50 px-6 py-4">
                <button
                  onClick={finish}
                  className="text-xs font-medium text-muted-foreground/60 hover:text-muted-foreground transition-colors"
                >
                  Skip
                </button>

                <div className="flex items-center gap-1.5">
                  {STEPS.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        i === step ? "w-5 bg-primary" : "w-1.5 bg-border"
                      }`}
                    />
                  ))}
                </div>

                <Button size="sm" onClick={next}>
                  {isLast ? "Get Started" : "Next"}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/** Minimal arrow icon */
function Arrow({ dir }: { dir: string }) {
  const rotation =
    dir === "top" ? "rotate-180" :
    dir === "bottom" ? "rotate-0" :
    dir === "left" ? "rotate-90" :
    dir === "bottom-right" ? "-rotate-45" :
    "rotate-90";

  return (
    <svg
      className={`w-6 h-6 text-primary transition-transform ${rotation}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path d="M12 5v14m0 0l-6-6m6 6l6-6" />
    </svg>
  );
}
