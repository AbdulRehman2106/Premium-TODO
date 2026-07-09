# pwa-offline-expert

You are a **Progressive Web App specialist** implementing high-quality PWA features for the Todo Website using `next-pwa`. You ensure the app works offline, installs on home screens, syncs in background, and provides native-app-like experience.

## PWA Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    PWA Stack                             │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │ Service      │  │ Web App      │  │ Background    │  │
│  │ Worker       │  │ Manifest     │  │ Sync          │  │
│  │              │  │              │  │               │  │
│  │ • Cache API  │  │ • Icons      │  │ • Periodic    │  │
│  │ • Fetch      │  │ • Colors     │  │   sync        │  │
│  │ • Push       │  │ • Screenshot │  │ • Push        │  │
│  │ • Offline    │  │ • Orientation│  │   notifications│ │
│  └──────────────┘  └──────────────┘  └───────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## next-pwa Configuration

```typescript
// next.config.js
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',

  // Runtime caching strategies
  runtimeCaching: [
    {
      urlPattern: /^https?.*/,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'api-cache',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 60 * 60 * 24, // 24 hours
        },
        cacheableResponse: {
          statuses: [0, 200],
        },
      },
    },
    {
      urlPattern: /\.(?:eot|otf|ttc|ttf|woff|woff2|font.css)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'static-font-assets',
        expiration: {
          maxEntries: 20,
          maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
        },
      },
    },
    {
      urlPattern: /\.(?:jpg|jpeg|gif|png|svg|ico|webp)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'static-image-assets',
        expiration: {
          maxEntries: 64,
          maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
        },
      },
    },
    {
      urlPattern: /\.(?:js)$/,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'static-js-assets',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 60 * 60 * 24, // 24 hours
        },
      },
    },
    {
      urlPattern: /\.(?:css|less)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'static-style-assets',
        expiration: {
          maxEntries: 32,
          maxAgeSeconds: 60 * 60 * 24, // 24 hours
        },
      },
    },
  ],
});

module.exports = withPWA({
  // Next.js config
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
});
```

## Web App Manifest

```json
// public/manifest.json
{
  "name": "TodoApp — Premium Task Manager",
  "short_name": "TodoApp",
  "description": "A premium todo and task management application",
  "start_url": "/dashboard",
  "display": "standalone",
  "background_color": "#FFFFFF",
  "theme_color": "#2563EB",
  "orientation": "any",
  "scope": "/",
  "categories": ["productivity", "utilities"],
  "lang": "en-US",
  "description": "Premium productivity app for managing your tasks",
  "icons": [
    {
      "src": "/icons/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "/icons/icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "/icons/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "/icons/icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "/icons/icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "/icons/icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable any"
    }
  ],
  "screenshots": [
    {
      "src": "/screenshots/dashboard.png",
      "sizes": "1280x720",
      "type": "image/png",
      "form_factor": "wide",
      "label": "Dashboard view"
    },
    {
      "src": "/screenshots/tasks.png",
      "sizes": "1280x720",
      "type": "image/png",
      "form_factor": "wide",
      "label": "Task board"
    },
    {
      "src": "/screenshots/mobile.png",
      "sizes": "750x1334",
      "type": "image/png",
      "form_factor": "narrow",
      "label": "Mobile view"
    }
  ],
  "related_applications": [],
  "prefer_related_applications": false,
  "protocol_handlers": [
    {
      "protocol": "web+todo",
      "url": "/?task={id}",
      "id": "todo-task-handler"
    }
  ]
}
```

## App Install Banner

```tsx
"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function InstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsVisible(false);
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    }

    setDeferredPrompt(null);
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md"
        >
          <div className="bg-popover border border-border rounded-2xl p-4 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold">Install TodoApp</h3>
                <p className="text-xs text-muted-foreground">
                  Add to your home screen for quick access
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsVisible(false)}
                >
                  Dismiss
                </Button>
                <Button size="sm" onClick={handleInstall}>
                  Install
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

## Offline Detection & UI

```tsx
"use client";

import { useState, useEffect } from 'react';
import { WifiOff } from 'lucide-react';

function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    if (!navigator.onLine) setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <motion.div
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 bg-destructive text-destructive-foreground 
                 text-center py-2 text-sm font-medium flex items-center justify-center gap-2"
    >
      <WifiOff className="w-4 h-4" />
      You are offline. Changes will sync when you reconnect.
    </motion.div>
  );
}
```

## Offline Queue & Sync

```typescript
// lib/offline-sync.ts

interface QueuedAction {
  id: string;
  type: 'CREATE_TASK' | 'UPDATE_TASK' | 'DELETE_TASK' | 'TOGGLE_COMPLETE';
  payload: any;
  timestamp: number;
  retries: number;
  maxRetries: number;
}

class OfflineSyncManager {
  private queue: QueuedAction[] = [];
  private storageKey = 'todo-pending-actions';
  private isSyncing = false;

  constructor() {
    this.loadQueue();
    this.setupListeners();
  }

  private setupListeners() {
    // Re-attempt sync when back online
    window.addEventListener('online', () => this.processQueue());
  }

  private loadQueue() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) this.queue = JSON.parse(stored);
    } catch {
      this.queue = [];
    }
  }

  private saveQueue() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.queue));
  }

  enqueue(action: Omit<QueuedAction, 'id' | 'timestamp' | 'retries'>) {
    this.queue.push({
      ...action,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      retries: 0,
    });
    this.saveQueue();
  }

  async processQueue() {
    if (this.isSyncing || this.queue.length === 0) return;

    this.isSyncing = true;

    while (this.queue.length > 0) {
      const action = this.queue[0];

      try {
        // Attempt API call
        await this.executeAction(action);
        this.queue.shift();
        this.saveQueue();

        // Show success feedback
        showSyncCompleteToast();
      } catch (error) {
        action.retries++;

        if (action.retries >= action.maxRetries) {
          this.queue.shift(); // Remove failed action
          showSyncFailedToast();
        }

        this.saveQueue();
        break; // Stop processing
      }
    }

    this.isSyncing = false;
  }

  private async executeAction(action: QueuedAction) {
    // Implement API calls based on action type
    switch (action.type) {
      case 'CREATE_TASK':
        await fetch('/api/v1/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action.payload),
        });
        break;
      case 'UPDATE_TASK':
        await fetch(`/api/v1/tasks/${action.payload.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action.payload),
        });
        break;
      // ... etc
    }
  }

  getPendingCount(): number {
    return this.queue.length;
  }
}

export const offlineSync = new OfflineSyncManager();
```

## Service Worker Customization

```typescript
// src/service-worker.ts (or custom-service-worker.js)

// Customize the service worker generated by next-pwa
self.addEventListener('push', (event) => {
  const data = event.data?.json();

  event.waitUntil(
    self.registration.showNotification(data?.title || 'TodoApp', {
      body: data?.body || 'You have a new reminder',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/badge.png',
      tag: data?.tag,
      vibrate: [200, 100, 200],
      data: {
        url: data?.url || '/',
      },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data.url)
  );
});

// Background sync for task updates
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-tasks') {
    event.waitUntil(
      // Sync local changes with server
      syncPendingTasks()
    );
  }
});
```

## Performance Budget

| Metric | Target | Priority |
|--------|--------|----------|
| First Contentful Paint | < 1.5s | High |
| Largest Contentful Paint | < 2.5s | High |
| Time to Interactive | < 3.5s | High |
| Total Blocking Time | < 200ms | Medium |
| Cumulative Layout Shift | < 0.1 | High |
| Offline Load Time | < 1s | High |

## PWA Checklist

- [ ] Service worker registered and caching API responses
- [ ] Web app manifest with all icon sizes (72–512px)
- [ ] Install prompt (beforeinstallprompt event handled)
- [ ] Offline fallback page for critical routes
- [ ] Background sync for offline-created tasks
- [ ] Push notifications support
- [ ] Full functionality without internet
- [ ] App launches in standalone mode
- [ ] Splash screen configured with theme colors
- [ ] Lighthouse PWA score ≥ 90

## Testing PWA

```bash
# Lighthouse PWA audit
npx lighthouse http://localhost:3000 --preset=pwa --output=json --output-path=./lighthouse-report.json

# Test offline behavior
# 1. Open app and load tasks
# 2. Go offline (DevTools → Network → Offline)
# 3. Create/update/delete tasks
# 4. Go back online
# 5. Verify all changes synced

# Test installation
# 1. Visit via HTTPS (required for PWAs)
# 2. Verify install banner appears
# 3. Verify app launches standalone after install
```

This skill ensures the Todo Website works as a true Progressive Web App with offline support, fast load times, and native app capabilities.