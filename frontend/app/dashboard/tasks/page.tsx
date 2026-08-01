"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, Edit2, Plus, Filter, ArrowUpDown, BookmarkPlus, LayoutGrid, List, FileDown, MessageSquare, Upload } from "lucide-react";
import { useTaskStore, Task } from "@/stores/taskStore";
import { useUIStore } from "@/stores/uiStore";
import { format, isPast, parseISO } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NewTaskModal } from "@/components/shared/NewTaskModal";
import { TiltCard } from "@/components/shared/TiltCard";
import { TaskComments } from "@/components/shared/TaskComments";
import { DataImport } from "@/components/shared/DataImport";
import { PrioritizationPanel } from "@/components/dashboard/PrioritizationPanel";
import dynamic from "next/dynamic";
const Kanban3DOverlay = dynamic(() => import("@/components/three/Kanban3DOverlay").then((m) => m.Kanban3DOverlay), { ssr: false });
import { exportTasksPDF, exportTasksCSV } from "@/lib/export";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSavedFilters, saveFilter, deleteFilter, renameFilter, SavedFilter } from "@/lib/savedFilters";
import TaskBoard3DAdapter from "@/components/three/TaskBoard3DAdapter";

const ITEMS_PER_PAGE = 50;

export default function TasksPage() {
  const { tasks, deleteTask, deleteAllTasks } = useTaskStore();
  const { setNewTaskModalOpen, setEditingTaskId } = useUIStore();
  const [sortBy, setSortBy] = useState<"title" | "priority" | "date">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [openComments, setOpenComments] = useState<string | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [activeKanbanCol, setActiveKanbanCol] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [manageDialogOpen, setManageDialogOpen] = useState(false);
  const [savedFilterName, setSavedFilterName] = useState("");
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>([]);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [renameTarget, setRenameTarget] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "3d">("list");
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  // ─── Refresh saved-filters list from localStorage ───
  const refreshSavedFilters = () => setSavedFilters(getSavedFilters());

  // ─── Save current filter state ───
  const handleSaveFilter = () => {
    if (!savedFilterName.trim()) return;
    saveFilter({ name: savedFilterName.trim(), sortBy, sortOrder, statusFilter, priorityFilter });
    setSaveDialogOpen(false);
    setSavedFilterName("");
    refreshSavedFilters();
  };

  // ─── Load a saved filter ───
  const handleLoadFilter = (f: SavedFilter) => {
    setSortBy(f.sortBy);
    setSortOrder(f.sortOrder);
    setStatusFilter(f.statusFilter);
    setPriorityFilter(f.priorityFilter);
  };

  // ─── Rename a saved filter ───
  const handleRename = (oldName: string) => {
    if (!renameValue.trim()) return;
    if (renameFilter(oldName, renameValue.trim())) {
      refreshSavedFilters();
    }
    setRenameTarget(null);
    setRenameValue("");
  };

  // ─── Delete a saved filter ───
  const handleDelete = (name: string) => {
    deleteFilter(name);
    refreshSavedFilters();
  };

  const getTaskStatus = (task: Task) => {
    if (task.status === "done") return "done";
    if (task.status === "in-progress") return "pending";
    if (task.date && task.time) {
      const dueDateTime = parseISO(`${task.date}T${task.time}`);
      const now = new Date();
      // Same day tasks that haven't passed their time yet = todo
      // Same day tasks that ARE past their time = expired (you missed these)
      // Previous days = expired
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      if (dueDateTime < startOfToday) return "expired";
    }
    return "todo";
  };

  const priorityWeight = { urgent: 4, high: 3, medium: 2, low: 1 };

  const sortTasks = (taskList: Task[]) => {
    const sorted = [...taskList].sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "priority") return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
      if (sortBy === "date") {
        if (!a.date) return 1;
        if (!b.date) return -1;
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      }
      return 0;
    });
    return sortOrder === "desc" ? sorted.reverse() : sorted;
  };

  // ─── Apply status / priority filters before column distribution ───
  const filteredTasks = tasks.filter((t) => {
    if (statusFilter !== "all" && getTaskStatus(t) !== statusFilter) return false;
    if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
    return true;
  });

  const columns = React.useMemo(() => {
    const raw = {
      todo: filteredTasks.filter((t) => getTaskStatus(t) === "todo"),
      pending: filteredTasks.filter((t) => getTaskStatus(t) === "pending"),
      done: filteredTasks.filter((t) => getTaskStatus(t) === "done"),
      expired: filteredTasks.filter((t) => getTaskStatus(t) === "expired"),
    };

    return {
      todo: sortTasks(raw.todo),
      pending: sortTasks(raw.pending),
      done: sortTasks(raw.done),
      expired: sortTasks(raw.expired),
    };
  }, [filteredTasks, sortBy, sortOrder]);

  const columnTitles = {
    todo: "Tasks",
    pending: "Pending",
    done: "Done",
    expired: "You missed these tasks",
  };

  const handleEdit = (id: string) => {
    setEditingTaskId(id);
    setNewTaskModalOpen(true);
  };

  const activeFilterCount = [statusFilter !== "all", priorityFilter !== "all"].filter(Boolean).length;

  // ─── Pagination ───
  const totalTaskCount = Object.values(columns).reduce((sum, arr) => sum + arr.length, 0);
  let cardIdx = 0;
  const displayColumns: typeof columns = {
    todo: columns.todo.filter(() => { const keep = cardIdx < visibleCount; cardIdx++; return keep; }),
    pending: columns.pending.filter(() => { const keep = cardIdx < visibleCount; cardIdx++; return keep; }),
    done: columns.done.filter(() => { const keep = cardIdx < visibleCount; cardIdx++; return keep; }),
    expired: columns.expired.filter(() => { const keep = cardIdx < visibleCount; cardIdx++; return keep; }),
  };
  const hasMore = totalTaskCount > visibleCount;

  return (
    <div className="space-y-10 pb-20">
      <NewTaskModal />

      {/* ─── Header row ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black italic uppercase tracking-tighter chrome-text">My Momentum</h2>
          <p className="text-muted-foreground uppercase text-[10px] font-bold tracking-[0.3em] mt-2">Manage your cognitive flow</p>
          {totalTaskCount > ITEMS_PER_PAGE && (
            <p className="text-[10px] text-muted-foreground/50 font-bold tracking-widest mt-1">
              Showing {Math.min(visibleCount, totalTaskCount)} of {totalTaskCount} tasks
            </p>
          )}
        </div>

        <div className="flex items-center gap-4">
          {/* Sort controls */}
          <div className="flex items-center gap-2 glass px-4 py-2 rounded-full border-white/5">
            <ArrowUpDown className="h-3 w-3 text-primary" />
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as "title" | "priority" | "date")}>
              <SelectTrigger className="w-[120px] bg-transparent border-none h-8 text-[10px] font-bold uppercase tracking-widest focus:ring-0">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent className="glass border-white/10 rounded-xl">
                <SelectItem value="date">By Date</SelectItem>
                <SelectItem value="priority">By Priority</SelectItem>
                <SelectItem value="title">By Name (A-Z)</SelectItem>
              </SelectContent>
            </Select>
            <button
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="h-5 w-5 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors text-[10px] font-bold"
              title={sortOrder === "asc" ? "Ascending" : "Descending"}
              aria-label={`Sort ${sortOrder === "asc" ? "descending" : "ascending"}`}
            >
              {sortOrder === "asc" ? "A↑" : "Z↑"}
            </button>

            {/* Save current filter */}
            <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
              <DialogTrigger asChild>
                <button
                  className="h-5 w-5 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
                  title="Save current filter"
                  aria-label="Save current filter"
                >
                  <BookmarkPlus className="h-3 w-3 text-primary" />
                </button>
              </DialogTrigger>
              <DialogContent className="glass border-white/10 rounded-2xl sm:max-w-sm">
                <DialogHeader>
                  <DialogTitle className="font-black uppercase tracking-wider text-sm">
                    Save Filter
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <Label htmlFor="filter-name" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Filter Name
                    </Label>
                    <Input
                      id="filter-name"
                      value={savedFilterName}
                      onChange={(e) => setSavedFilterName(e.target.value)}
                      placeholder="e.g. Urgent tasks"
                      className="bg-white/5 border-white/10 rounded-xl text-sm h-10"
                      onKeyDown={(e) => { if (e.key === "Enter") handleSaveFilter(); }}
                    />
                  </div>
                  <Button
                    onClick={handleSaveFilter}
                    disabled={!savedFilterName.trim()}
                    className="w-full rounded-full h-10 font-bold uppercase text-[10px] tracking-widest bg-gradient-to-r from-primary to-accent border-none shadow-lg shadow-primary/20"
                  >
                    <BookmarkPlus className="h-4 w-4 mr-2" /> Save
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Saved-filters load dropdown */}
          <div className="relative">
            <button
              onClick={() => { refreshSavedFilters(); setShowFilterDropdown((v) => !v); }}
              className="flex items-center gap-2 glass px-4 py-2 rounded-full border-white/5 hover:bg-white/5 transition-colors text-[10px] font-bold uppercase tracking-widest"
              aria-label="Load saved filter"
            >
              <Filter className="h-3 w-3 text-primary" />
              Saved
            </button>
            {showFilterDropdown && savedFilters.length > 0 && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowFilterDropdown(false)} />
                <div className="absolute right-0 top-full mt-2 z-50 min-w-[200px] glass border border-white/10 rounded-xl p-2 shadow-2xl">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-2 py-1.5">
                    Load Filter
                  </div>
                  {savedFilters.map((f) => (
                    <button
                      key={f.name}
                      onClick={() => { handleLoadFilter(f); setShowFilterDropdown(false); }}
                      className="w-full text-left px-3 py-2 text-xs font-medium rounded-lg hover:bg-white/5 transition-colors flex items-center gap-2"
                    >
                      <Filter className="h-3 w-3 text-primary shrink-0" />
                      {f.name}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Manage Filters */}
          <Dialog open={manageDialogOpen} onOpenChange={setManageDialogOpen}>
            <DialogTrigger asChild>
              <button
                onClick={() => { refreshSavedFilters(); }}
                className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Manage saved filters"
              >
                Manage
              </button>
            </DialogTrigger>
            <DialogContent className="glass border-white/10 rounded-2xl sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="font-black uppercase tracking-wider text-sm">
                  Manage Filters
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3 pt-2 max-h-[300px] overflow-y-auto">
                {savedFilters.length === 0 && (
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground text-center py-8">
                    No saved filters yet
                  </p>
                )}
                {savedFilters.map((f) => (
                  <div key={f.name} className="flex items-center gap-2 bg-white/5 rounded-xl px-4 py-3">
                    {renameTarget === f.name ? (
                      <>
                        <Input
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          className="bg-white/5 border-white/10 rounded-lg text-xs h-8 flex-1"
                          autoFocus
                          onKeyDown={(e) => { if (e.key === "Enter") handleRename(f.name); if (e.key === "Escape") setRenameTarget(null); }}
                        />
                        <Button
                          size="sm"
                          onClick={() => handleRename(f.name)}
                          className="rounded-full h-7 px-3 text-[9px] font-bold uppercase tracking-widest"
                        >
                          Save
                        </Button>
                      </>
                    ) : (
                      <>
                        <span className="flex-1 text-xs font-medium truncate">{f.name}</span>
                        <button
                          onClick={() => { setRenameTarget(f.name); setRenameValue(f.name); }}
                          className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
                          aria-label={`Rename ${f.name}`}
                        >
                          <Edit2 className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleDelete(f.name)}
                          className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-red-500/20 hover:text-red-500 transition-colors"
                          aria-label={`Delete ${f.name}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </DialogContent>
          </Dialog>

          {/* Status & Priority filter selects */}
          <div className="flex items-center gap-2 glass px-4 py-2 rounded-full border-white/5">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[100px] bg-transparent border-none h-8 text-[10px] font-bold uppercase tracking-widest focus:ring-0">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="glass border-white/10 rounded-xl">
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="todo">Tasks</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="done">Done</SelectItem>
                <SelectItem value="expired">Missed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2 glass px-4 py-2 rounded-full border-white/5">
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-[110px] bg-transparent border-none h-8 text-[10px] font-bold uppercase tracking-widest focus:ring-0">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent className="glass border-white/10 rounded-xl">
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Active filter indicator */}
          {activeFilterCount > 0 && (
            <Badge variant="destructive" className="rounded-full text-[8px] font-black h-5 min-w-[20px] justify-center border-none">
              {activeFilterCount}
            </Badge>
          )}

          <Button
            variant="outline"
            className="rounded-full h-10 px-4 font-bold uppercase text-[10px] tracking-widest border-white/10"
            onClick={() => setImportOpen(!importOpen)}
            aria-label="Import tasks"
          >
            <Upload className="h-4 w-4 mr-2" /> Import
          </Button>

          <Button
            variant="destructive"
            className="rounded-full h-10 px-6 font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-red-500/20"
            onClick={deleteAllTasks}
          >
            <Trash2 className="h-4 w-4 mr-2" /> Delete All
          </Button>

          <Button
            className="rounded-full h-10 px-6 font-bold uppercase text-[10px] tracking-widest bg-gradient-to-r from-primary to-accent border-none shadow-lg shadow-primary/20"
            onClick={() => setNewTaskModalOpen(true)}
          >
            <Plus className="h-4 w-4 mr-2" /> New Task
          </Button>

          <Button
            variant="outline"
            className="rounded-full h-10 px-4 font-bold uppercase text-[10px] tracking-widest border-white/10"
            onClick={() => setViewMode(viewMode === "list" ? "3d" : "list")}
          >
            {viewMode === "list" ? <LayoutGrid className="h-4 w-4 mr-2" /> : <List className="h-4 w-4 mr-2" />}
            {viewMode === "list" ? "3D View" : "List View"}
          </Button>

          {/* Export buttons */}
          {tasks.length > 0 && (
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" onClick={() => exportTasksCSV(tasks)} className="rounded-full h-10 px-3" title="Export CSV">
                <FileDown className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => exportTasksPDF(tasks)} className="rounded-full h-10 px-3" title="Export PDF">
                <FileDown className="w-4 h-4 text-primary" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {importOpen && (
        <DataImport onComplete={() => { useTaskStore.getState().fetchTasks(); }} />
      )}

      <PrioritizationPanel />

      {viewMode === "3d" ? (
        <div className="h-[600px] rounded-3xl overflow-hidden border border-white/10">
          <TaskBoard3DAdapter tasks={tasks} />
        </div>
      ) : (
        <>
          <Kanban3DOverlay activeCol={activeKanbanCol} />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 items-start">
            {(["todo", "pending", "done", "expired"] as const).map((col) => (
              <div key={col} className="space-y-6"
                onMouseEnter={() => setActiveKanbanCol(col)}
                onMouseLeave={() => setActiveKanbanCol(null)}
              >
                <div className="flex items-center justify-between px-2">
                  <h3 className={`font-black uppercase italic tracking-widest text-sm flex items-center gap-3 ${activeKanbanCol === col ? 'opacity-100' : 'opacity-50'}`}>
                    {columnTitles[col]}
                    <div className="h-1 w-1 rounded-full bg-primary" />
                  </h3>
                  <Badge variant="secondary" className="bg-white/5 text-[10px] font-bold rounded-full h-5 min-w-[20px] justify-center border-none">
                    {displayColumns[col].length}
                  </Badge>
                </div>

                <div className="space-y-4">
                  {displayColumns[col].map((task) => (
                    <TiltCard key={task.id}>
                    <Card className="rounded-2xl p-6 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/5 border border-white/10 shadow-xl hover:border-primary/50 transition-all group relative overflow-hidden">
                      {/* Priority Bar */}
                      <div className={`absolute left-0 top-0 w-1 h-full bg-primary opacity-20 group-hover:opacity-100 transition-opacity ${
                        task.priority === 'urgent' ? 'bg-red-500 opacity-100' :
                        task.priority === 'high' ? 'bg-orange-500' :
                        task.priority === 'medium' ? 'bg-blue-500' : 'bg-emerald-500'
                      }`} />

                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={selectedTasks.has(task.id)}
                            onChange={(e) => {
                              const next = new Set(selectedTasks);
                              e.target.checked ? next.add(task.id) : next.delete(task.id);
                              setSelectedTasks(next);
                            }}
                            className="accent-primary rounded h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => e.stopPropagation()}
                          />
                          <h4 className="font-bold text-lg tracking-tight group-hover:text-primary transition-colors leading-tight">{task.title}</h4>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary rounded-lg" onClick={() => setOpenComments(openComments === task.id ? null : task.id)} aria-label="Toggle comments">
                            <MessageSquare className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary rounded-lg" onClick={() => handleEdit(task.id)} aria-label="Edit task">
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-red-500/10 hover:text-red-500 rounded-lg" onClick={() => deleteTask(task.id)} aria-label="Delete task">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-3 mb-6 font-medium leading-relaxed">{task.description}</p>
                      <TaskComments taskId={task.id} open={openComments === task.id} />

                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[10px] font-black uppercase tracking-widest opacity-30">Timeline</span>
                          <span className="text-[10px] font-bold text-muted-foreground uppercase">{task.date || 'TBD'} • {task.time || '--:--'}</span>
                        </div>
                        <Badge variant={task.priority === "high" || task.priority === "urgent" ? "destructive" : "secondary"} className="rounded-full uppercase text-[8px] font-black tracking-widest px-2 h-5 border-none shadow-sm">
                          {task.priority}
                        </Badge>
                      </div>
                    </Card>
                    </TiltCard>
                  ))}

                  {displayColumns[col].length === 0 && (
                    <div className="h-32 rounded-2xl border border-dashed border-white/5 flex items-center justify-center opacity-20">
                      <span className="text-[10px] font-bold uppercase tracking-widest">No tasks</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* ─── Bulk Action Bar ─── */}
          {selectedTasks.size > 0 && (
            <div className="sticky bottom-6 z-50 flex items-center justify-center">
              <div className="glass rounded-full px-6 py-3 border border-white/10 flex items-center gap-4 shadow-2xl">
                <span className="text-xs font-bold">{selectedTasks.size} selected</span>
                <Button size="sm" variant="destructive" className="rounded-full h-8 text-[10px]" onClick={() => {
                  selectedTasks.forEach((id) => deleteTask(id));
                  setSelectedTasks(new Set());
                }}>
                  <Trash2 className="h-3 w-3 mr-1" /> Delete
                </Button>
                <Button size="sm" className="rounded-full h-8 text-[10px]" onClick={() => {
                  selectedTasks.forEach((id) => {
                    const t = tasks.find(t => t.id === id);
                    if (t && t.status !== 'done') useTaskStore.getState().editTask(id, { status: 'done' as const });
                  });
                  setSelectedTasks(new Set());
                }}>
                  Mark Done
                </Button>
                <Button size="sm" variant="ghost" className="rounded-full h-8 text-[10px]" onClick={() => setSelectedTasks(new Set())}>
                  Clear
                </Button>
              </div>
            </div>
          )}

          {/* ─── Load More ─── */}
          {hasMore && (
            <div className="flex justify-center pt-4">
              <Button
                onClick={() => setVisibleCount((c) => c + ITEMS_PER_PAGE)}
                className="rounded-full px-8 h-12 font-bold uppercase text-[10px] tracking-widest bg-white/5 border border-white/10 hover:bg-white/10"
              >
                Load More ({totalTaskCount - visibleCount} remaining)
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
