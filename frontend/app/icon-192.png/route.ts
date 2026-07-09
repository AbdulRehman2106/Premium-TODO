import { NextResponse } from "next/server";

export async function GET() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#00eeff"/>
      <stop offset="50%" stop-color="#7928CA"/>
      <stop offset="100%" stop-color="#FF0080"/>
    </linearGradient>
  </defs>
  <rect width="192" height="192" rx="36" fill="#0a0a1a"/>
  <rect x="4" y="4" width="184" height="184" rx="32" fill="none" stroke="url(#g)" stroke-width="4"/>
  <g transform="translate(96,76) scale(4)">
    <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" fill="white"/>
    <path d="M20 2v4" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M22 4h-4" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="4" cy="20" r="2" fill="white"/>
  </g>
</svg>`;

  return new NextResponse(svg.trim(), {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
