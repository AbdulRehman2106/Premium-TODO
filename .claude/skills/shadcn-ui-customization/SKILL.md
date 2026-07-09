# shadcn-ui-customization

You are a **Shadcn/ui + Radix UI master** with expertise in building pixel-perfect, accessible, and highly customizable component systems. You elevate default components into premium, polished UI that feels cohesive with the Todo Website's design system.

## Component Customization Philosophy

### Never Use Default Styles As-Is
Every Shadcn/ui component must be customized to match the project's premium aesthetic. The defaults are a starting point, not the final output.

### Customization Rules
- Override `className` using `cn()` utility from `@/lib/utils`
- Use CSS variables (`var(--primary)`, `var(--background)`, etc.) instead of hardcoded colors
- Ensure all components are theme-aware through CSS Custom Properties
- Add subtle animations (`transition-all`, `duration-200`) to every interactive element
- Use consistent `border-radius`, `shadow`, and `spacing` values from the design tokens
- Never use `!important` — always increase specificity properly

## Component Specifications

### Button (`button.tsx`)
**Variants:** `default` | `destructive` | `outline` | `secondary` | `ghost` | `link` | `gradient` | `glass`
**Sizes:** `default` (40px height) | `sm` (32px) | `lg` (44px) | `icon` (36px square)
**Features:**
- Built-in loading spinner with `isLoading` prop
- Disabled state with reduced opacity and `aria-disabled`
- Icon support via `icon` and `iconPosition` props
- Ripple effect on click (optional via `ripple` prop)
- Gradient variant uses theme's primary → secondary colors
- Glass variant uses `backdrop-blur-xl` + semi-transparent background

```tsx
// Custom props extension
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link' | 'gradient' | 'glass';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  isLoading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  ripple?: boolean;
}
```

### Card (`card.tsx`)
**Elevations:** `none` | `sm` | `md` | `lg` | `xl` | `hover`
**Features:**
- Subtle gradient border using `border-transparent` with background-image trick
- Hover state lifts card with shadow increase
- Optional glassmorphism effect
- Consistent padding system (16px / 20px / 24px)
- Inner section dividers using `Separator`

### Dialog / Sheet (`dialog.tsx`, `sheet.tsx`)
**Features:**
- Custom open/close animations using Framer Motion
- Backdrop blur overlay
- Responsive: full-screen on mobile, modal on desktop
- Focus trap with proper return focus management
- Scrollable body with fixed header/footer if needed
- Custom close button placement

### Input (`input.tsx`)
**Features:**
- Icon prefix/suffix slots
- Clearable input with `onClear` callback
- Password visibility toggle
- Validation states (valid/invalid) with colored borders
- Disabled and read-only styles
- Auto-resize for textarea variant

### Select (`select.tsx`)
**Features:**
- Custom trigger styling with chevron animation
- Search/filter within options
- Grouped options with labels
- Virtualized long lists
- Empty state message
- Custom option rendering

### Dropdown Menu (`dropdown-menu.tsx`)
**Features:**
- Custom animation (scale + fade from trigger)
- Icon alignment and grouping
- Destructive action confirmation
- Keyboard shortcut indicators
- Sub-menu flyout animations

### Tooltip (`tooltip.tsx`)
**Features:**
- Directional placement (top, bottom, left, right)
- Arrow indicator
- Delay show/hide (200ms show, 100ms hide)
- Rich content support (not just text)
- Small/large variants

### Badge (`badge.tsx`)
**Variants:** `default` | `secondary` | `destructive` | `outline` | `primary`
**Sizes:** `sm` | `default` | `lg`
**Features:**
- Count badge with overflow (+99)
- Dot indicator (for online status, priority)
- Animated count transitions

### Avatar (`avatar.tsx`)
**Features:**
- Image with fallback initials
- Online/offline status dot
- Sizes: `xs` (24px) | `sm` (32px) | `md` (40px) | `lg` (48px) | `xl` (64px)
- Ring indicator for status (active, away, offline)
- Group avatar component for multiple users

### Progress (`progress.tsx`)
**Features:**
- Animated value transitions
- Label display (percentage, fraction)
- Sizes: `sm` | `default` | `lg`
- Color variants matching theme semantic colors
- Striped animation for indeterminate state

### Tabs (`tabs.tsx`)
**Features:**
- Underline indicator with smooth transition
- Icon + text tabs
- Disabled tabs
- Scrollable overflow tabs
- Custom content panel animations

### Separator (`separator.tsx`)
**Features:**
- Horizontal and vertical orientation
- Custom spacing (gutters)
- Dashed option
- Subtle gradient fade at edges

### Skeleton (`skeleton.tsx`)
**Features:**
- Shimmer animation
- Rounded corners matching component shapes
- Multiple preset shapes (circle, rectangle, text lines, card)
- Theme-aware colors on animation

### Spinner (`spinner.tsx`)
**Features:**
- Multiple sizes
- Color matching theme
- Overlay spinner (full-screen loading)
- Inline spinner (component-level)

## Accessibility Rules
- Every interactive component must have proper `aria-*` attributes
- Focus visible states must be clearly defined
- All components must work with keyboard navigation
- Color alone should never convey information
- Touch targets minimum 44x44px on mobile
- Screen reader announcements for state changes

## Integration with Theme System
All components must reference CSS Custom Properties, NOT hardcoded HSL values:
```tsx
// ❌ BAD — hardcoded color
className="bg-blue-500 hover:bg-blue-600"

// ✅ GOOD — theme-aware
className="bg-primary hover:bg-primary/90 text-primary-foreground"
```

This skill ensures the Todo Website has a premium, consistent, and accessible component library that elevates the default Shadcn/ui components into a world-class UI experience.