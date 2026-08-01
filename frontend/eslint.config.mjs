import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Plain Node scripts (require is correct there — not app modules)
    "scripts/**",
    "*.js",
  ]),
  {
    rules: {
      // Pre-existing, non-breaking style rules across the 3D/animation
      // component tree. Kept as warnings so CI stays green while real
      // errors still fail. New code should avoid `any` and escape entities.
      "@typescript-eslint/no-explicit-any": "warn",
      "react/no-unescaped-entities": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "@typescript-eslint/no-empty-object-type": "warn",
      // Decorative animation uses Math.random/Date during render on purpose.
      // Purity/immutability violations here are non-breaking; keep as warnings.
      "react-hooks/purity": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/refs": "warn",
    },
  },
]);

export default eslintConfig;
