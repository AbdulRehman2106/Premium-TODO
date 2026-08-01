"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuthStore } from "@/stores/authStore";
import dynamic from "next/dynamic";
import { Plus, FolderKanban, MoreHorizontal, Edit3, Trash2, Palette, Loader2, Cuboid } from "lucide-react";
import type { ProjectVizData } from "@/components/three/ProjectViz3D";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { GenericEmptyState } from "@/components/shared/GenericEmptyState";
import { DashboardSkeleton } from "@/components/shared/DashboardSkeleton";

const ProjectViz3D = dynamic(() => import("@/components/three/ProjectViz3D").then((m) => m.ProjectViz3D), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-[500px]">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  ),
});
import { motion, AnimatePresence } from "framer-motion";
import { API_URL } from "@/lib/config";
import { apiFetch } from "@/lib/api";

type Project = {
  id: string;
  name: string;
  description: string;
  status: "active" | "on_hold" | "completed" | "archived";
  color: string;
};

const STATUSES = ["active", "on_hold", "completed", "archived"] as const;
const COLORS = ["#6366f1", "#00eeff", "#FF0080", "#00FF41", "#FCEE09", "#BB86FC", "#FF4D4D", "#03DAC6"];

export default function ProjectsPage() {
  const token = useAuthStore((s) => s.token);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<string>("active");
  const [color, setColor] = useState("#6366f1");
  const [saving, setSaving] = useState(false);
  const [show3d, setShow3d] = useState(false);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/projects/");
      if (res.ok) setProjects(await res.json());
    } catch {} finally { setLoading(false); }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchProjects(); }, []);

  const openNew = () => {
    setEditing(null); setName(""); setDescription(""); setStatus("active"); setColor("#6366f1"); setModalOpen(true);
  };

  const openEdit = (p: Project) => {
    setEditing(p); setName(p.name); setDescription(p.description); setStatus(p.status); setColor(p.color); setModalOpen(true);
  };

  const save = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const body = { name, description, status, color };
      const url = editing ? `/projects/${editing.id}` : "/projects/";
      const method = editing ? "PATCH" : "POST";
      const res = await apiFetch(url, {
        method,
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setModalOpen(false);
        fetchProjects();
      }
    } catch {} finally { setSaving(false); }
  };

  const deleteProject = async (id: string) => {
    if (!confirm("Delete this project?")) return;
    try {
      await apiFetch(`/projects/${id}`, { method: "DELETE" });
      fetchProjects();
    } catch {}
  };

  return (
    <ErrorBoundary>
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black italic uppercase tracking-tighter text-chrome">Projects</h2>
          <p className="text-muted-foreground uppercase text-[10px] font-bold tracking-[0.3em] mt-2">Organize your workflow</p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={openNew} className="rounded-full px-6 font-bold uppercase text-[10px] tracking-widest bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/20">
            <Plus className="w-4 h-4 mr-2" /> New Project
          </Button>
          {projects.length > 0 && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => setShow3d(!show3d)}
              className={`rounded-full w-10 h-10 border-white/10 ${show3d ? "bg-primary/20 border-primary" : "bg-white/5"}`}
              title={show3d ? "List view" : "3D view"}
            >
              <Cuboid className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <DashboardSkeleton count={3} />
      ) : projects.length === 0 ? (
        <GenericEmptyState
          icon={<FolderKanban className="h-8 w-8 text-primary/50" />}
          title="No projects yet"
          description="Create your first project to get started."
          actionLabel="New Project"
          onAction={openNew}
          fullPage
        />
      ) : show3d ? (
        <div className="rounded-2xl overflow-hidden border border-white/10 h-[600px] bg-black/40">
          <ProjectViz3D
            projects={projects.map((p) => ({
              id: p.id,
              name: p.name,
              description: p.description,
              status: p.status,
              color: p.color,
              taskCount: 0,
              progress: p.status === "completed" ? 100 : p.status === "active" ? 45 : p.status === "on_hold" ? 15 : 0,
            }))}
          />
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {projects.map((p) => (
              <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                <Card className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-6 hover:from-white/10 hover:to-white/[0.04] transition-all group relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full" style={{ background: p.color, boxShadow: `0 0 15px ${p.color}` }} />
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full" style={{ background: p.color, boxShadow: `0 0 10px ${p.color}40` }} />
                      <h3 className="text-lg font-bold">{p.name}</h3>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(p)} className="p-1.5 hover:bg-white/10 rounded-lg" aria-label="Edit project"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => deleteProject(p.id)} className="p-1.5 hover:bg-red-500/20 rounded-lg text-red-400" aria-label="Delete project"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  {p.description && <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{p.description}</p>}
                  <div className="flex items-center gap-2 mt-4">
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full ${
                      p.status === "active" ? "bg-green-500/10 text-green-400" :
                      p.status === "on_hold" ? "bg-yellow-500/10 text-yellow-400" :
                      p.status === "completed" ? "bg-blue-500/10 text-blue-400" : "bg-gray-500/10 text-gray-400"
                    }`}>
                      {p.status.replace("_", " ")}
                    </span>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-background/95 backdrop-blur-2xl border border-white/10 rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">{editing ? "Edit Project" : "New Project"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-5">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl bg-white/5 border-white/10" placeholder="Project name" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Description</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} className="rounded-xl bg-white/5 border-white/10" placeholder="Optional description" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="rounded-xl bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-background/95 backdrop-blur-2xl border-white/10">
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">{s.replace("_", " ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Color</Label>
              <div className="flex gap-2 flex-wrap">
                {COLORS.map((c) => (
                  <button key={c} onClick={() => setColor(c)} className={`w-7 h-7 rounded-full transition-all ${color === c ? "ring-2 ring-white scale-110" : "hover:scale-110"}`} style={{ background: c }} aria-label={`Select color ${c}`} />
                ))}
              </div>
            </div>
            <Button onClick={save} disabled={saving || !name.trim()} className="w-full rounded-full font-bold uppercase text-[10px] tracking-widest bg-gradient-to-r from-primary to-secondary">
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              {editing ? "Save Changes" : "Create Project"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
    </ErrorBoundary>
  );
}
