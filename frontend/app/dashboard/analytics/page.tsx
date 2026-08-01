"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { useTaskStore } from "@/stores/taskStore";
import { subDays, parseISO, isAfter, isValid, startOfDay } from "date-fns";
import { Share2, FileText, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Analytics3D from "@/components/three/Analytics3D";
import { exportTasksCSV } from "@/lib/export";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function AnalyticsPage() {
  const { tasks } = useTaskStore();
  const [show3DViz, setShow3DViz] = useState(false);
  const now = useMemo(() => new Date(), []);

  const statsData = useMemo(() => {
    const getStatsForDays = (days: number) => {
      const startDate = startOfDay(subDays(now, days));
      
      const filtered = tasks.filter((t) => {
        if (!t.date) return false;
        const taskDate = parseISO(t.date);
        return isValid(taskDate) && (isAfter(taskDate, startDate) || taskDate.getTime() === startDate.getTime());
      });

      return {
        completed: filtered.filter((t) => t.status === "done").length,
        pending: filtered.filter((t) => t.status !== "done").length,
        expired: filtered.filter((t) => {
          if (t.status === "done") return false;
          if (!t.date || !t.time) return false;
          const due = parseISO(`${t.date}T${t.time}`);
          return isValid(due) && due < now;
        }).length,
      };
    };

    return [
      { label: "Daily", ...getStatsForDays(1) },
      { label: "Weekly", ...getStatsForDays(7) },
      { label: "15 Days", ...getStatsForDays(15) },
      { label: "Monthly", ...getStatsForDays(30) },
    ];
  }, [tasks, now]);

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.text("TaskForge: Neural Intelligence Report", 14, 20);
    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    
    // Table
    autoTable(doc, {
      startY: 40,
      head: [['Report Range', 'Completed Tasks', 'Pending Tasks', 'Missed Tasks']],
      body: statsData.map(r => [r.label, r.completed, r.pending, r.expired]),
      headStyles: { fillColor: [99, 102, 241] }, // Brand primary color
      alternateRowStyles: { fillColor: [245, 247, 255] },
    });

    // Summary
    const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text("Architecting the future of human output // Powered by 3D Core.", 14, finalY);

    doc.save(`TaskForge_Momentum_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="space-y-10 p-4 relative z-50">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black italic uppercase tracking-tighter chrome-text">Analytics Core</h2>
          <p className="text-muted-foreground uppercase text-[10px] font-bold tracking-[0.3em] mt-2">Neural Performance Metrics</p>
        </div>
        
        <div className="flex items-center gap-3">
            <Button
                onClick={() => exportTasksCSV(tasks, "taskforge_analytics")}
                className="glow-button rounded-full px-6 h-12 bg-white/5 border border-white/10 text-white font-black uppercase text-[10px] tracking-[0.2em] hover:bg-white/10 transition-all"
            >
                <Table2 className="w-4 h-4 mr-2" />
                CSV
            </Button>
            <Button
                onClick={handleExportPDF}
                className="glow-button rounded-full px-8 h-12 bg-white/5 border border-white/10 text-white font-black uppercase text-[10px] tracking-[0.2em] hover:bg-white/10 transition-all"
            >
                <FileText className="w-4 h-4 mr-2" />
                PDF
            </Button>
            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full border border-white/5 hover:bg-white/5 text-gray-500">
                <Share2 className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => setShow3DViz(!show3DViz)}
              className={`rounded-full px-6 h-12 font-bold uppercase text-[10px] tracking-widest transition-all ${
                show3DViz ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-white/5 border border-white/10 hover:bg-white/10'
              }`}
            >
              {show3DViz ? '2D View' : '3D Viz'}
            </Button>
        </div>
      </div>

      {show3DViz && (
        <div className="w-full">
          <Analytics3D data={statsData} />
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((range) => (
          <Card key={range.label} className="rounded-[32px] p-8 glass-panel border border-white/5 bg-gradient-to-br from-primary/10 via-transparent to-accent/5 hover:scale-[1.02] transition-all duration-500">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary mb-6">{range.label} Report</h3>
            
            <div className="space-y-6">
              <div>
                <div className="text-5xl font-black text-white tracking-tighter mb-1">{range.completed}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">Tasks Completed</div>
              </div>

              <div className="pt-6 border-t border-white/5 grid grid-cols-2 gap-4">
                <div>
                    <div className="text-xl font-bold text-white/80">{range.pending}</div>
                    <div className="text-[8px] font-bold uppercase tracking-widest opacity-40">Pending</div>
                </div>
                <div>
                    <div className="text-xl font-bold text-red-500/80">{range.expired}</div>
                    <div className="text-[8px] font-bold uppercase tracking-widest opacity-40">Missed</div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
