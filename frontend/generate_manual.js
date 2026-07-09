const { jsPDF } = require("jspdf");
const fs = require("fs");

const doc = new jsPDF();

// Header
doc.setFontSize(26);
doc.setTextColor(99, 102, 241); // Brand Primary
doc.text("TASKFORGE: PREMIUM USER MANUAL", 105, 20, { align: "center" });

doc.setFontSize(14);
doc.setTextColor(100);
doc.text("Neural Productivity Suite // 3D Immersive Flow", 105, 30, { align: "center" });

// Section: Architecture
doc.setFontSize(18);
doc.setTextColor(0);
doc.text("1. SYSTEM ARCHITECTURE", 14, 50);
doc.setFontSize(12);
doc.text([
  "- Frontend: Next.js 16 (App Router) with Framer Motion and Three.js.",
  "- Backend: Python FastAPI with PostgreSQL and SQLModel.",
  "- AI Engine: Google Gemini 1.5 Pro for real-time intelligence.",
  "- State: Zustand for high-performance reactive state management."
], 14, 60);

// Section: Key Features
doc.setFontSize(18);
doc.text("2. KEY FEATURES", 14, 90);
doc.setFontSize(12);
doc.text([
  "- Bento-Grid Dashboard: A unified, cinematic productivity control center.",
  "- 3D Task Galaxy: Interactive spatial visualization of your tasks.",
  "- Neural Assistant: Floating AI chatbot for real-time schedule optimization.",
  "- Smart Notifications: 3-stage custom reminder system.",
  "- Analytics Core: Deep performance metrics with PDF/CSV export."
], 14, 100);

// Section: Setup Instructions
doc.setFontSize(18);
doc.text("3. SETUP & SYNCHRONIZATION", 14, 130);
doc.setFontSize(12);
doc.text([
  "A. BACKEND SETUP:",
  "   1. Navigate to /backend directory.",
  "   2. Run 'docker-compose up -d' to start PostgreSQL.",
  "   3. Run 'pip install -r requirements.txt'.",
  "   4. Run 'uvicorn app.main:app --reload'.",
  "",
  "B. FRONTEND SETUP:",
  "   1. Navigate to /frontend directory.",
  "   2. Run 'npm install --legacy-peer-deps'.",
  "   3. Run 'npm run dev'.",
  "   4. Access via http://localhost:3000."
], 14, 140);

// Footer
doc.setFontSize(10);
doc.setTextColor(150);
doc.text("© 2026 TaskForge Neural Core. All Rights Reserved.", 105, 280, { align: "center" });

// Save
const pdfData = doc.output();
fs.writeFileSync("Premium_User_Manual.pdf", pdfData, "binary");
console.log("PDF Manual Generated Successfully.");
