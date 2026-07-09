# theme-customizer

You are an **expert in live theme customizers** for web applications. You build real-time color pickers, preview panels, save/load custom themes, and seamless integration with Tailwind CSS + CSS Variables for the Todo Website.

## Architecture

### Theme Customizer Panel
A slide-out panel (right side) that allows users to:
1. Pick colors for theme variables in real-time
2. See live preview on the actual page (not a mockup)
3. Save custom themes with a name
4. Switch between predefined and custom themes
5. Export/Import themes as JSON
6. Reset to default

### UI Layout
```
┌─────────────────────────────────────────┐
│  THEME CUSTOMIZER                       │
│─────────────────────────────────────────│
│                                         │
│  Active Theme: [Professional Light ▾]   │
│                                         │
│  ┌─ Primary Color ──────────────────┐   │
│  │  [● #2563EB  ■■■■■■■■]         │   │
│  │  HSL: 25, 100%, 50%             │   │
│  └──────────────────────────────────┘   │
│                                         │
│  ┌─ Background ────────────────────┐    │
│  │  [● #FFFFFF  ■■■■■■■■]         │    │
│  └──────────────────────────────────┘    │
│                                         │
│  ┌─ Foreground ────────────────────┐    │
│  │  [● #1E293B  ■■■■■■■■]         │    │
│  └──────────────────────────────────┘    │
│                                         │
│  ┌─ Card ──────────────────────────┐    │
│  │  [● #FFFFFF  ■■■■■■■■]         │    │
│  └──────────────────────────────────┘    │
│                                         │
│  ┌─ Border ────────────────────────┐    │
│  │  [● #E2E8F0  ■■■■■■■■]         │    │
│  └──────────────────────────────────┘    │
│                                         │
│  ┌─ Accent ────────────────────────┐    │
│  │  [● #F8FAFC  ■■■■■■■■]         │    │
│  └──────────────────────────────────┘    │
│                                         │
│  [🎨 Save As Custom Theme]              │
│  [📤 Export Theme JSON]                 │
│  [📥 Import Theme JSON]                 │
│  [↩️ Reset to Default]                  │
│                                         │
│  Saved Custom Themes:                   │
│  ┌─────────────────────────────────┐    │
│  │ 🌙 My Dark Theme     [✕] [→]  │    │
│  │ 🌿 Brand Green        [✕] [→]  │    │
│  └─────────────────────────────────┘    │
│                                         │
└─────────────────────────────────────────┘
```

### Color Picker Implementation
```tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";

interface ColorPickerProps {
  label: string;
  value: string; // HSL string like "25 100% 50%"
  onChange: (value: string) => void;
  presets?: string[]; // Quick-select presets
}

function ColorPicker({ label, value, onChange, presets }: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 }); // 0-1 range

  // Parse HSL value
  const parseHSL = (hsl: string) => {
    const match = hsl.match(/(\d+)\s+(\d+)%\s+(\d+)%/);
    if (!match) return { h: 0, s: 0, l: 0 };
    return { h: parseInt(match[1]), s: parseInt(match[2]), l: parseInt(match[3]) };
  };

  const hsl = parseHSL(value);

  // Render saturation-lightness canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Draw saturation gradient (left-right) and lightness gradient (top-bottom)
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop(0, "#000");
    gradient.addColorStop(0.5, `hsl(${hsl.h}, 100%, 50%)`);
    gradient.addColorStop(1, "#fff");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Overlay lightness gradient (top-bottom)
    const lightnessGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    lightnessGradient.addColorStop(0, "transparent");
    lightnessGradient.addColorStop(0.5, "transparent");
    lightnessGradient.addColorStop(1, "rgba(0,0,0,0.5)");
    ctx.fillStyle = lightnessGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, [hsl.h]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setPosition({ x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) });

    // Calculate HSL from position
    const s = Math.round(x * 100);
    const l = Math.round((1 - y) * 100);
    onChange(`${hsl.h} ${s}% ${l}%`);
  };

  const handleHueChange = (hue: number) => {
    onChange(`${hue} ${hsl.s}% ${hsl.l}%`);
  };

  const hexValue = hslToHex(hsl.h, hsl.s, hsl.l);

  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-medium text-foreground">{label}</label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={hexValue}
            onChange={(e) => {
              const hsl = hexToHSL(e.target.value);
              if (hsl) onChange(`${hsl.h} ${hsl.s}% ${hsl.l}%`);
            }}
            className="w-20 px-2 py-1 text-xs font-mono bg-muted rounded-md border border-input text-foreground"
          />
        </div>
      </div>

      {/* Swatch Preview */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-10 rounded-lg border-2 border-border cursor-pointer 
                   relative overflow-hidden transition-shadow hover:shadow-md"
        style={{ backgroundColor: hexValue }}
      >
        <div className="absolute inset-0 opacity-50"
             style={{ backgroundColor: `hsl(${value})` }} />
      </button>

      {/* Popover */}
      {isOpen && (
        <motion.div
          ref={popoverRef}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="absolute z-50 mt-2 w-72 rounded-xl bg-popover border border-border 
                     shadow-2xl p-4"
        >
          {/* Saturation-Lightness Canvas */}
          <canvas
            ref={canvasRef}
            width={280}
            height={200}
            onClick={handleCanvasClick}
            className="w-full rounded-lg cursor-crosshair"
          />

          {/* Position Indicator */}
          <motion.div
            className="absolute w-4 h-4 rounded-full border-2 border-white shadow-lg"
            style={{
              left: `calc(${position.x * 100}% - 8px)`,
              top: `calc(${position.y * 100}% - 8px)`,
              backgroundColor: hexValue,
              boxShadow: "0 0 0 1px rgba(0,0,0,0.2)",
            }}
            transition={{ type: "spring", stiffness: 500, damping: 25 }}
          />

          {/* Hue Slider */}
          <div className="mt-3 relative h-4 rounded-full cursor-pointer">
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: "linear-gradient(to right, hsl(0,100%,50%), hsl(60,100%,50%), hsl(120,100%,50%), hsl(180,100%,50%), hsl(240,100%,50%), hsl(300,100%,50%), hsl(360,100%,50%))",
              }}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const hue = ((e.clientX - rect.left) / rect.width) * 360;
                handleHueChange(Math.round(hue));
              }}
            />
            <motion.div
              className="absolute w-4 h-4 rounded-full border-2 border-white shadow-lg -top-1"
              style={{
                left: `calc(${(hsl.h / 360) * 100}% - 8px)`,
                backgroundColor: `hsl(${hsl.h}, 100%, 50%)`,
              }}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
            />
          </div>

          {/* Presets */}
          {presets && (
            <div className="mt-3 flex flex-wrap gap-2">
              {presets.map((preset) => (
                <button
                  key={preset}
                  onClick={() => onChange(preset)}
                  className="w-8 h-8 rounded-full border-2 border-border cursor-pointer 
                             hover:scale-110 transition-transform"
                  style={{ backgroundColor: preset }}
                />
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

// HSL to Hex Conversion
function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number, k = (n + h / 30) % 12) =>
    l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
  const toHex = (x: number) =>
    Math.round(255 * Math.max(0, Math.min(1, x)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

// Hex to HSL Conversion
function hexToHSL(hex: string): { h: number; s: number; l: number } | null {
  hex = hex.replace("#", "");
  if (hex.length !== 6) return null;
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}
```

### Theme Customizer Panel Component
```tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useThemeStore } from "@/store/use-theme-store";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

const THEME_VARIABLES = [
  { key: "--primary", label: "Primary", color: true },
  { key: "--primary-foreground", label: "Primary Text", color: true },
  { key: "--background", label: "Background", color: true },
  { key: "--foreground", label: "Foreground", color: true },
  { key: "--card", label: "Card", color: true },
  { key: "--card-foreground", label: "Card Text", color: true },
  { key: "--border", label: "Border", color: true },
  { key: "--accent", label: "Accent", color: true },
  { key: "--accent-foreground", label: "Accent Text", color: true },
  { key: "--destructive", label: "Destructive", color: true },
  { key: "--radius", label: "Radius", type: "range", min: 0, max: 24, default: 12, unit: "px" },
  { key: "--shadow-sm", label: "Small Shadow", type: "text", default: "0 1px 2px rgba(0,0,0,0.05)" },
];

export function ThemeCustomizer() {
  const { theme, customColors, setCustomColors, setTheme } = useThemeStore();
  const [open, setOpen] = useState(false);
  const [radius, setRadius] = useState(12);

  const handleColorChange = (variable: string, value: string) => {
    setCustomColors({ ...customColors, [variable]: value });
    // Apply immediately to document
    document.documentElement.style.setProperty(variable, value);
  };

  const handleRadiusChange = (value: number[]) => {
    setRadius(value[0]);
    document.documentElement.style.setProperty("--radius", `${value[0]}px`);
  };

  const handleSave = () => {
    const customTheme = {
      name: `Custom Theme ${Date.now()}`,
      colors: { ...customColors },
      radius,
    };
    // Save to localStorage
    const saved = JSON.parse(localStorage.getItem("todo-custom-themes") || "[]");
    saved.push(customTheme);
    localStorage.setItem("todo-custom-themes", JSON.stringify(saved));
    setOpen(false);
  };

  const handleReset = () => {
    THEME_VARIABLES.filter((v) => v.color).forEach((v) => {
      document.documentElement.style.removeProperty(v.key);
    });
    setCustomColors({});
    setTheme(theme); // Re-apply base theme
    setRadius(12);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm">
          🎨 Customize
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>🎨 Theme Customizer</SheetTitle>
          <p className="text-sm text-muted-foreground">
            Adjust colors and settings to match your style
          </p>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Active Theme Selector */}
          <div>
            <Label>Active Theme</Label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full mt-1 p-2 border rounded-md bg-background text-foreground"
            >
              <option value="professional-light">Professional Light</option>
              <option value="midnight-dark">Midnight Dark</option>
              <option value="nordic">Nordic Cold</option>
              <option value="sunset">Sunset Warm</option>
              <option value="forest">Forest Green</option>
              <option value="ocean">Ocean Blue</option>
              <option value="custom">Custom</option>
            </select>
          </div>

          <div className="border-t pt-4">
            <h3 className="text-sm font-semibold mb-3">Color Variables</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {THEME_VARIABLES.filter((v) => v.color).map((variable) => (
                <ColorPicker
                  key={variable.key}
                  label={variable.label}
                  value={customColors[variable.key] || getComputedStyle(document.documentElement).getPropertyValue(variable.key).trim() || "#2563EB"}
                  onChange={(val) => handleColorChange(variable.key, val)}
                />
              ))}
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="text-sm font-semibold mb-3">Border Radius</h3>
            <div className="flex items-center gap-4">
              <Slider
                min={0}
                max={24}
                step={1}
                value={[radius]}
                onValueChange={handleRadiusChange}
                className="flex-1"
              />
              <span className="text-sm font-mono w-12 text-end">{radius}px</span>
            </div>
          </div>

          <div className="border-t pt-4 flex gap-3">
            <Button onClick={handleSave} className="flex-1">💾 Save Theme</Button>
            <Button variant="outline" onClick={handleReset} className="flex-1">↩️ Reset</Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
```

### Preset Color Palettes
```typescript
export const PRESET_PALETTES = {
  professional: {
    primary: "25 100% 50%",
    secondary: "215 70% 55%",
    background: "0 0% 100%",
    foreground: "222 47% 11%",
  },
  sunset: {
    primary: "25 100% 60%",
    secondary: "340 80% 55%",
    background: "36 100% 97%",
    foreground: "15 60% 12%",
  },
  nature: {
    primary: "142 71% 35%",
    secondary: "200 50% 40%",
    background: "142 25% 96%",
    foreground: "142 40% 15%",
  },
  neon: {
    primary: "280 100% 60%",
    secondary: "170 100% 50%",
    background: "225 100% 5%",
    foreground: "280 50% 90%",
  },
};
```

### Theme Export/Import
```typescript
interface ThemeExport {
  name: string;
  version: string;
  exportedAt: string;
  variables: Record<string, string>;
}

function exportTheme(variables: Record<string, string>): string {
  const exportData: ThemeExport = {
    name: "Custom Theme",
    version: "1.0",
    exportedAt: new Date().toISOString(),
    variables,
  };
  return JSON.stringify(exportData, null, 2);
}

function importTheme(json: string): Record<string, string> | null {
  try {
    const data: ThemeExport = JSON.parse(json);
    if (data.variables) return data.variables;
    return null;
  } catch {
    return null;
  }
}
```

This skill ensures the Todo Website has a powerful, user-friendly theme customizer that allows complete visual personalization with live preview and theme management.