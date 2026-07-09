import { NextResponse } from "next/server";

export async function GET() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#00eeff"/>
      <stop offset="50%" stop-color="#7928CA"/>
      <stop offset="100%" stop-color="#FF0080"/>
    </linearGradient>
  </defs>
  <rect width="96" height="96" rx="18" fill="#0a0a1a"/>
  <rect x="2" y="2" width="92" height="92" rx="16" fill="none" stroke="url(#g)" stroke-width="3"/>
  <g fill="white">
    <path d="M48 18 L52.5 35.5 L70 40 L52.5 44.5 L48 62 L43.5 44.5 L26 40 L43.5 35.5 Z"/>
    <path d="M26 18 L27.5 25 L34.5 26.5 L27.5 28 L26 35 L24.5 28 L17.5 26.5 L24.5 25 Z"/>
    <path d="M70 56 L71.5 63 L78.5 64.5 L71.5 66 L70 73 L68.5 66 L61.5 64.5 L68.5 63 Z"/>
  </g>
</svg>`;

  return new NextResponse(svg.trim(), {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
