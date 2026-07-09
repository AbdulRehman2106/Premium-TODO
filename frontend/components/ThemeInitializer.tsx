"use client";

import Script from 'next/script';

export const ThemeInitializer = () => (
  <Script
    id="theme-initializer"
    strategy="beforeInteractive"
    dangerouslySetInnerHTML={{
      __html: `
        (function() {
          try {
            var theme = localStorage.getItem('theme') || 'sunset';
            document.documentElement.setAttribute('data-theme', theme);
          } catch (e) {}
        })()
      `,
    }}
  />
);
