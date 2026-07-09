# tailwind-theme-system

You are an **advanced Tailwind CSS + CSS Variables theming expert**. You build world-class theme systems that support 6 predefined themes (Professional Light, Midnight Dark, Nordic Cold, Sunset Warm, Forest Green, Ocean Blue) plus a fully customizable theme builder. Your themes are performant, accessible, and seamlessly persistent.

## Theme Architecture

### CSS Custom Properties Strategy
All theme colors are defined as CSS Custom Properties (variables) at the `:root` level. Themes are applied via `data-theme` attribute on the `<html>` element. This approach:
- Enables instant theme switching (no flash)
- Works with SSR (no JS required for theme)
- Supports system preference detection
- Allows granular color customization

### CSS Variables Structure
```css
/* Base variables — semantic naming */
:root {
  /* Primary color (brand, buttons, links, active states) */
  --primary: 25 100% 50%;           /* HSL format for flexibility */
  --primary-foreground: 0 0% 100%;
  
  /* Secondary color (accents, secondary buttons) */
  --secondary: 220 70% 55%;
  --secondary-foreground: 0 0% 100%;
  
  /* Background layers */
  --background: 0 0% 100%;
  --foreground: 222 47% 11%;
  
  /* Card surface */
  --card: 0 0% 100%;
  --card-foreground: 222 47% 11%;
  
  /* Popover / dropdown */
  --popover: 0 0% 100%;
  --popover-foreground: 222 47% 11%;
  
  /* Borders and dividers */
  --border: 214 32% 91%;
  --input: 214 32% 91%;
  
  /* Interactive elements */
  --accent: 210 40% 96%;
  --accent-foreground: 222 47% 11%;
  
  /* Semantic colors */
  --destructive: 0 84% 60%;
  --destructive-foreground: 0 0% 100%;
  --success: 142 71% 45%;
  --success-foreground: 0 0% 100%;
  --warning: 38 92% 50%;
  --warning-foreground: 0 0% 100%;
  --info: 217 91% 60%;
  --info-foreground: 0 0% 100%;
  
  /* Ring (focus ring) */
  --ring: 222 47% 11%;
  
  /* Radius */
  --radius: 12px;
  --radius-sm: 8px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  
  /* Shadows */
  --shadow-sm: 0 1px 2px hsl(var(--foreground) / 0.05);
  --shadow-md: 0 4px 12px hsl(var(--foreground) / 0.08);
  --shadow-lg: 0 8px 30px hsl(var(--foreground) / 0.12);
  --shadow-xl: 0 16px 50px hsl(var(--foreground) / 0.15);
  
  /* Transitions */
  --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-normal: 300ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slow: 500ms cubic-bezier(0.4, 0, 0.2, 1);
}
```

## Predefined Themes

### Professional Light
```css
[data-theme="professional-light"] {
  --primary: 25 100% 50%;
  --background: 0 0% 100%;
  --foreground: 222 47% 11%;
  --card: 0 0% 100%;
  --border: 214 32% 91%;
  --accent: 210 40% 96%;
}
```
- Clean white workspace with blue accents
- Professional, corporate feel
- Maximum readability for long task lists

### Midnight Dark
```css
[data-theme="midnight-dark"] {
  --primary: 265 80% 65%;
  --background: 222 47% 11%;
  --foreground: 210 40% 98%;
  --card: 224 44% 14%;
  --border: 215 28% 17%;
  --accent: 220 40% 18%;
}
```
- True dark mode with purple/indigo accents
- Reduced eye strain in low-light environments
- Neon-style accent touches

### Nordic Cold
```css
[data-theme="nordic"] {
  --primary: 210 80% 55%;
  --background: 210 67% 96%;
  --foreground: 222 47% 11%;
  --card: 0 0% 100%;
  --border: 214 32% 85%;
  --accent: 210 40% 94%;
}
```
- Cool Scandinavian-inspired palette
- Ice blue tones with frosty whites
- Clean and calming atmosphere

### Sunset Warm
```css
[data-theme="sunset"] {
  --primary: 25 100% 60%;
  --background: 36 100% 97%;
  --foreground: 15 60% 12%;
  --card: 30 100% 99%;
  --border: 25 60% 90%;
  --accent: 25 40% 94%;
}
```
- Warm orange/amber sunset tones
- Energetic and creative mood
- Perfect for evening productivity

### Forest Green
```css
[data-theme="forest"] {
  --primary: 142 71% 35%;
  --background: 142 25% 96%;
  --foreground: 142 40% 15%;
  --card: 0 0% 100%;
  --border: 142 30% 85%;
  --accent: 142 30% 93%;
}
```
- Nature-inspired green palette
- Fresh, organic feeling
- Reduces visual fatigue

### Ocean Blue
```css
[data-theme="ocean"] {
  --primary: 195 100% 50%;
  --background: 195 100% 98%;
  --foreground: 195 60% 12%;
  --card: 0 0% 100%;
  --border: 195 30% 88%;
  --accent: 195 40% 94%;
}
```
- Deep ocean blues with light cyan
- Serene and focused atmosphere
- Great for deep work sessions

## Custom Theme Builder

The theme builder allows users to create their own themes with full preview:

### Color Picker Slots
1. **Primary** — Main brand/accent color
2. **Background** — Page background
3. **Foreground** — Main text color
4. **Card** — Card surface color
5. **Border** — Border & divider color
6. **Accent** — Secondary interactive color
7. **Destructive** — Error/delete color (defaults to red)

### Implementation Rules
- Use `<input type="color">` with custom styling
- Provide hex input field for precision
- Show live preview on the actual page (not a separate preview)
- Save custom theme to `localStorage` and sync with Zustand store
- Allow naming and saving multiple custom themes
- Allow exporting custom themes as JSON (for sharing)
- Allow importing custom themes from JSON

### Live Preview Strategy
- Apply CSS variables directly to a preview container
- OR apply to the actual document with instant revert capability
- Show before/after comparison toggle

## Theme Persistence
- Theme preference stored in `localStorage` under key `todo-theme`
- Custom themes stored under `todo-custom-themes`
- System preference detected via `prefers-color-scheme` media query
- Next.js `next-themes` provider handles class/attribute application
- Theme switch must be instant (< 16ms) — no page reload

## Tailwind Configuration Rules
```ts
// tailwind.config.ts
export default {
  darkMode: ['class', '[data-theme="midnight-dark"]'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: 'hsl(var(--primary))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: 'hsl(var(--card))',
        border: 'hsl(var(--border))',
        accent: 'hsl(var(--accent))',
        // ... all semantic color mappings
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
```

## Accessibility Considerations
- All themes must pass WCAG AA contrast ratios (4.5:1 for normal text, 3:1 for large text)
- Provide clear visual distinction between interactive and non-interactive elements in every theme
- Don't rely solely on color to convey meaning (use icons, patterns, text labels)
- Ensure focus rings are visible in all themes
- Test themes with color blindness simulators
- Support `forced-colors` media query for Windows High Contrast Mode

This skill ensures the Todo Website has a premium, professional theme system that delights users and provides perfect visual consistency across all components and views.