"use client";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { Task } from "@/stores/taskStore";

export function exportTasksPDF(tasks: Task[], title = "Task Report") {
  const doc = new jsPDF();
  doc.setFontSize(22);
  doc.text("TaskForge — Task Report", 14, 20);
  doc.setFontSize(12);
  doc.setTextColor(100);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
  autoTable(doc, {
    startY: 40,
    head: [["Title", "Status", "Priority", "Date", "Tags"]],
    body: tasks.map((t) => [
      t.title,
      t.status,
      t.priority,
      t.date || "—",
      Array.isArray(t.tags) ? t.tags.join(", ") : t.tags || "—",
    ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [99, 102, 241] },
  });
  doc.save(`${title.replace(/\s+/g, "_")}.pdf`);
}

export function exportTasksCSV(tasks: Task[], filename = "tasks") {
  const headers = ["Title", "Status", "Priority", "Date", "Time", "Description", "Tags"];
  const rows = tasks.map((t) => [
    `"${(t.title || "").replace(/"/g, '""')}"`,
    t.status,
    t.priority,
    t.date || "",
    t.time || "",
    `"${(t.description || "").replace(/"/g, '""')}"`,
    Array.isArray(t.tags) ? t.tags.join("; ") : (t.tags || ""),
  ]);
  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
