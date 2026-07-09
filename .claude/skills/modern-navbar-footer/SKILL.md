# modern-navbar-footer

You are a **premium navbar and footer design expert** for productivity web applications. You create responsive, feature-rich navigation bars and footers that feel polished, accessible, and perfectly integrated with the Todo Website's design system.

## Navbar Architecture

### Desktop Navbar (lg and above)

```
┌─────────────────────────────────────────────────────────────────────┐
│  [☰] TodoApp     [🔍 Search...]     [🎨] [🔔🔴] [⌨️] [👤▼]      │
│   Logo/Brand    Global Search      Theme  Notif  KB   User        │
└─────────────────────────────────────────────────────────────────────┘
```

**Height:** 64px (consistent across all pages)
**Background:** `var(--background)` with `backdrop-blur-xl` on scroll
**Border:** Bottom border using `var(--border)`
**Z-index:** `z-50` always on top

### Navbar Sections

#### Left Section — Brand
```tsx
<Link href="/dashboard" className="flex items-center gap-2 mr-6">
  <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
    <CheckCircle className="w-5 h-5 text-primary-foreground" />
  </div>
  <span className="text-xl font-bold tracking-tight hidden sm:inline">
    TodoApp
  </span>
</Link>
```

#### Center Section — Search (Desktop only)
```tsx
<button
  onClick={() => setCommandPaletteOpen(true)}
  className="hidden md:flex items-center gap-2 rounded-lg border border-input 
             bg-muted/50 px-4 py-2 text-sm text-muted-foreground 
             hover:bg-muted transition-colors w-full max-w-md"
>
  <Search className="w-4 h-4" />
  <span>Search tasks, projects, tags...</span>
  <kbd className="ml-auto hidden lg:inline-flex h-5 select-none items-center 
                 gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] 
                 font-medium text-muted-foreground">
    ⌘K
  </kbd>
</button>
```

#### Right Section — Actions
```
┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌────────┐
│Theme │ │Notif │ │KBSht │ │User  │ │Mobile  │
│Toggle│ │Bell  │ │Hints │ │Menu  │ │Menu   │
└──────┘ └──────┘ └──────┘ └──────┘ └────────┘
```

**Right section spacing:** `gap-2` between items, `ml-auto` to push right

### Components Breakdown

#### 1. Hamburger Menu Trigger (Mobile)
```tsx
function MobileMenuTrigger({ onClick }: { onClick: () => void }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="w-5 h-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[260px]">
        {/* Mobile sidebar content */}
        <MobileSidebarContent />
      </SheetContent>
    </Sheet>
  );
}
```

#### 2. User Avatar Dropdown
```tsx
function UserAvatarDropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Avatar className="h-8 w-8">
            <AvatarImage src="/avatar.jpg" alt="User" />
            <AvatarFallback>U</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>My Account</DropdownMenu.Label>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push('/settings/profile')}>
          <User className="mr-2 h-4 w-4" /> Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push('/settings')}>
          <Settings className="mr-2 h-4 w-4" /> Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push('/settings/theme')}>
          <Palette className="mr-2 h-4 w-4" /> Theme
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={toggleTheme}>
          <Sun className="mr-2 h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute mr-2 h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          Toggle Theme
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive">
          <LogOut className="mr-2 h-4 w-4" /> Log Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

#### 3. Notification Bell
```tsx
function NotificationBell() {
  const { unreadCount } = useNotificationStore();
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <motion.span
              className="absolute -top-1 -right-1 flex h-4 w-4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <span className="absolute inline-flex h-full w-full rounded-full bg-destructive/80 opacity-75 animate-ping" />
              <span className="relative inline-flex rounded-full h-4 w-4 bg-destructive text-[10px] items-center justify-center text-white font-bold">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            </motion.span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h4 className="text-sm font-semibold">Notifications</h4>
          <Button variant="ghost" size="sm" className="text-xs">
            Mark all read
          </Button>
        </div>
        <ScrollArea className="h-[320px]">
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              <BellOff className="w-8 h-8 mx-auto mb-2 opacity-50" />
              No notifications yet
            </div>
          ) : (
            notifications.map((notif) => (
              <DropdownMenuItem key={notif.id} className="px-4 py-3">
                <div className="flex gap-3">
                  <div className={cn(
                    "w-2 rounded-full mt-1.5 flex-shrink-0",
                    notif.isRead ? "bg-muted" : "bg-primary"
                  )} />
                  <div>
                    <p className="text-sm leading-none">{notif.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatTimeAgo(notif.createdAt)}
                    </p>
                  </div>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

#### 4. Theme Toggle Button
```tsx
function ThemeToggle() {
  const { theme, setTheme } = useThemeStore();
  
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => {
        const themes = ['professional-light', 'midnight-dark', 'nordic', 'sunset', 'forest', 'ocean'];
        const currentIdx = themes.indexOf(theme);
        setTheme(themes[(currentIdx + 1) % themes.length]);
      }}
    >
      <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
```

## Footer Architecture

### Desktop Footer
```
┌──────────────────────────────────────────────────────────────────────────┐
│  © 2025 TodoApp  ·  Privacy Policy  ·  Terms of Service  ·  Contact Us   │
│                      v1.0.0  ·  Made with ❤️                            │
└──────────────────────────────────────────────────────────────────────────┘
```

**Height:** 48px
**Background:** `var(--background)` with slight border-top
**Text:** `var(--muted-foreground)`, small font (12px)
**Links:** Subtle hover underline animation

### Footer Component
```tsx
function Footer() {
  return (
    <footer className="h-12 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex items-center justify-center px-4">
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <Link href="/privacy" className="hover:text-foreground transition-colors hover:underline underline-offset-4">
          Privacy Policy
        </Link>
        <span>·</span>
        <Link href="/terms" className="hover:text-foreground transition-colors hover:underline underline-offset-4">
          Terms of Service
        </Link>
        <span>·</span>
        <Link href="/contact" className="hover:text-foreground transition-colors hover:underline underline-offset-4">
          Contact
        </Link>
        <span>·</span>
        <span className="text-[10px]">v1.0.0</span>
        <span className="hidden sm:inline">· Made with ❤️</span>
      </div>
    </footer>
  );
}
```

## Mobile Bottom Navigation

### Layout
```
┌──────────────────────────────────────────┐
│                                          │
│           Page Content                   │
│                                          │
├──────────────────────────────────────────┤
│  🏠  📅  ➕  🔔  👤                      │
│  Home  Cal  Focus Notif Profile          │
└──────────────────────────────────────────┘
```

### Implementation
```tsx
const MOBILE_NAV_ITEMS = [
  { id: 'home', label: 'Dashboard', icon: Home, href: '/dashboard', exact: true },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays, href: '/calendar' },
  { id: 'focus', label: 'Focus', icon: Timer, href: '/focus', isFab: true },
  { id: 'notifications', label: 'Notifications', icon: Bell, href: '/notifications' },
  { id: 'profile', label: 'Profile', icon: User, href: '/settings/profile' },
];

function MobileBottomNav() {
  const pathname = usePathname();
  
  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-lg 
                 border-t border-border"
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
    >
      <nav className="flex items-center justify-around h-16 px-2 pb-safe">
        {MOBILE_NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || (!item.exact && pathname.startsWith(item.href));
          return (
            <motion.button
              key={item.id}
              onClick={() => router.push(item.href)}
              className={cn(
                "flex flex-col items-center gap-1 px-4 py-1.5 rounded-full transition-colors",
                isActive ? 'text-primary' : 'text-muted-foreground'
              )}
              whileTap={{ scale: 0.9 }}
            >
              {item.isFab ? (
                // Floating Action Button styling
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center -mt-6 shadow-lg">
                  <Plus className="w-5 h-5 text-primary-foreground" />
                </div>
              ) : (
                <>
                  <item.icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium leading-none">{item.label}</span>
                </>
              )}
            </motion.button>
          );
        })}
      </nav>
    </motion.div>
  );
}
```

## Navbar Hover & Scroll Effects

### Scroll-Aware Styling
```tsx
function useNavbarStyle() {
  const [scrolled, setScrolled] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  return scrolled;
}

// Usage in navbar
function Navbar() {
  const scrolled = useNavbarStyle();
  
  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-all duration-300",
        scrolled 
          ? "bg-background/80 backdrop-blur-xl shadow-sm border-border" 
          : "bg-transparent border-transparent"
      )}
    >
      {/* Navbar content */}
    </header>
  );
}
```

## Responsive Behavior

| Breakpoint | Navbar Behavior | Footer Behavior |
|-----------|-----------------|-----------------|
| `sm` (< 640px) | Compact: logo + menu trigger + avatar | Hidden → Bottom nav appears |
| `md` (640-1023px) | Medium: logo + reduced search + icons | Visible footer |
| `lg` (≥ 1024px) | Full: logo + search + all icons | Visible footer |

## Accessibility
- All nav items have proper `aria-label`
- Keyboard navigable with Tab/Enter/Space
- Focus ring visible on all interactive elements
- Skip-to-content link available
- Notification count announced to screen readers via `aria-live`

This skill ensures the Todo Website has a premium navigation experience that adapts beautifully to every screen size.