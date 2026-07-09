"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff } from "lucide-react";

// ---------------------------------------------------------------------------
// Utility: Promise-based speech-to-text (usable outside React)
// ---------------------------------------------------------------------------

export function getVoiceTranscript(): Promise<string> {
  const SpeechRecognitionAPI =
    (window as any).SpeechRecognition ??
    (window as any).webkitSpeechRecognition;

  if (!SpeechRecognitionAPI) {
    return Promise.reject(new Error("SpeechRecognition not supported"));
  }

  return new Promise((resolve, reject) => {
    const recognition = new SpeechRecognitionAPI();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.trim();
      resolve(transcript);
    };

    recognition.onerror = (event: any) => {
      reject(new Error(event.error ?? "Speech recognition error"));
    };

    recognition.onend = () => {
      // If onresult never fired (e.g. user clicked away without speaking)
      reject(new Error("No speech detected"));
    };

    recognition.start();
  });
}

// ---------------------------------------------------------------------------
// Internal hook: manages SpeechRecognition lifecycle
// ---------------------------------------------------------------------------

interface UseSpeechRecognitionReturn {
  isListening: boolean;
  isSupported: boolean;
  start: () => void;
  stop: () => void;
}

function useSpeechRecognition(
  onResult: (text: string) => void,
  onError?: (err: string) => void
): UseSpeechRecognitionReturn {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);

  // Keep callback refs in sync without re-creating the recognition instance
  onResultRef.current = onResult;
  onErrorRef.current = onError;

  const isSupported =
    typeof window !== "undefined" &&
    !!( (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition );

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // already stopped
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const start = useCallback(() => {
    if (!isSupported) return;

    stop(); // ensure clean slate

    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognitionAPI();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.trim();
      if (transcript) {
        onResultRef.current(transcript);
      }
    };

    recognition.onerror = (event: any) => {
      onErrorRef.current?.(event.error ?? "unknown");
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognition.start();
    recognitionRef.current = recognition;
    setIsListening(true);
  }, [isSupported, stop]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return { isListening, isSupported, start, stop };
}

// ---------------------------------------------------------------------------
// VoiceInput Component
// ---------------------------------------------------------------------------

interface VoiceInputProps {
  onResult: (transcript: string) => void;
  className?: string;
}

export function VoiceInput({ onResult, className = "" }: VoiceInputProps) {
  const { isListening, isSupported, start, stop } = useSpeechRecognition(onResult);
  const [showTooltip, setShowTooltip] = useState(false);

  const handleClick = () => {
    if (!isSupported) {
      setShowTooltip(true);
      setTimeout(() => setShowTooltip(false), 2500);
      return;
    }
    if (isListening) {
      stop();
    } else {
      start();
    }
  };

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleClick}
        className={`relative flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
          isListening
            ? "bg-red-500/20 text-red-400"
            : "bg-white/5 text-white/40 hover:text-white/70 hover:bg-white/10"
        } ${className}`}
        aria-label={isListening ? "Stop voice input" : "Start voice input"}
        title={
          !isSupported
            ? "Voice input not supported in this browser"
            : isListening
              ? "Click to stop"
              : "Click to speak"
        }
      >
        {isListening ? (
          <>
            {/* Pulsing red ring */}
            <motion.span
              className="absolute inset-0 rounded-full border-2 border-red-400"
              animate={{ scale: [1, 1.35, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.span
              className="absolute inset-0 rounded-full border-2 border-red-400"
              animate={{ scale: [1, 1.6, 1], opacity: [0.4, 0, 0.4] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
            />
            <MicOff className="w-4 h-4 relative z-10" />
          </>
        ) : (
          <Mic className="w-4 h-4" />
        )}
      </button>

      {/* Unsupported browser tooltip */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2 }}
            className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 whitespace-nowrap px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 text-[10px] font-bold uppercase tracking-wider pointer-events-none"
          >
            Voice not supported
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
