"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import TeamVisualization3D from "@/components/three/TeamVisualization3D";
import { useAuthStore } from "@/stores/authStore";
import { Plus, Users, UserPlus, Trash2, Crown, Loader2, Mail, User as UserIcon, ArrowLeft, Activity } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { API_URL } from "@/lib/config";
import { apiFetch } from "@/lib/api";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { GenericEmptyState } from "@/components/shared/GenericEmptyState";
import { DashboardSkeleton } from "@/components/shared/DashboardSkeleton";
import { ActivityFeed } from "@/features/collaboration/components/ActivityFeed";

type Team = { id: string; name: string; description: string; owner_id: string };
type TeamMember = { id: string; team_id: string; user_id: string; role: string; joined_at: string };
type MemberWithUser = TeamMember & { user_email?: string; user_name?: string };

export default function TeamPage() {
  const token = useAuthStore((s) => s.token);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [members, setMembers] = useState<MemberWithUser[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);
  const [show3DViz, setShow3DViz] = useState(false);
  const [selectedMember, setSelectedMember] = useState<MemberWithUser | null>(null);

  const fetchTeams = async () => {
    try {
      const res = await apiFetch("/teams/");
      if (res.ok) setTeams(await res.json());
    } catch {} finally { setLoading(false); }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchTeams(); }, []);

  const fetchMembers = async (teamId: string) => {
    setMembersLoading(true);
    try {
      const res = await apiFetch(`/teams/${teamId}/members`);
      if (res.ok) setMembers(await res.json());
    } catch {} finally { setMembersLoading(false); }
  };

  const selectTeam = (team: Team) => { setSelectedTeam(team); fetchMembers(team.id); };

  const createTeam = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const res = await apiFetch("/teams/", {
        method: "POST",
        body: JSON.stringify({ name, description }),
      });
      if (res.ok) { setModalOpen(false); setName(""); setDescription(""); fetchTeams(); }
    } catch {} finally { setSaving(false); }
  };

  const inviteMember = async () => {
    if (!inviteEmail.trim() || !selectedTeam) return;
    setInviting(true);
    try {
      await apiFetch(`/teams/${selectedTeam.id}/members?email=${encodeURIComponent(inviteEmail)}`, {
        method: "POST",
      });
      setInviteEmail(""); fetchMembers(selectedTeam.id);
    } catch {} finally { setInviting(false); }
  };

  const removeMember = async (memberId: string) => {
    if (!selectedTeam) return;
    try {
      await apiFetch(`/teams/${selectedTeam.id}/members/${memberId}`, {
        method: "DELETE",
      });
      fetchMembers(selectedTeam.id);
    } catch {}
  };

  const deleteTeam = async (teamId: string) => {
    if (!confirm("Delete this team?")) return;
    try {
      await apiFetch(`/teams/${teamId}`, { method: "DELETE" });
      setSelectedTeam(null); fetchTeams();
    } catch {}
  };

  if (selectedTeam) {
    return (
      <ErrorBoundary>
      <div className="space-y-8">
        <button onClick={() => setSelectedTeam(null)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Teams
        </button>
        <div>
          <h2 className="text-3xl font-black italic uppercase tracking-tighter text-chrome">{selectedTeam.name}</h2>
          {selectedTeam.description && <p className="text-muted-foreground text-sm mt-2">{selectedTeam.description}</p>}
        </div>
        <Card className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold flex items-center gap-2"><Users className="w-5 h-5 text-primary" /> Members</h3>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setShow3DViz(!show3DViz)}
                variant="outline"
                size="sm"
                className="rounded-full text-[10px] font-bold uppercase tracking-widest border-white/10"
              >
                {show3DViz ? "List View" : "3D View"}
              </Button>
              <div className="flex gap-2">
                <Input value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="Email to invite" className="rounded-xl bg-white/5 border-white/10 text-sm w-52" />
                <Button onClick={inviteMember} disabled={inviting || !inviteEmail.trim()} className="rounded-full text-[10px] font-bold uppercase tracking-widest">
                  {inviting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />} Invite
                </Button>
              </div>
              <Button onClick={() => deleteTeam(selectedTeam.id)} variant="destructive" className="rounded-full text-[10px] font-bold uppercase tracking-widest">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
          {show3DViz ? (
            <div className="h-[400px] rounded-xl overflow-hidden">
              <TeamVisualization3D members={members} onSelectMember={(m) => setSelectedMember(m as MemberWithUser)} />
            </div>
          ) : membersLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-primary" /></div>
          ) : members.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No members yet</p>
          ) : (
            <div className="space-y-2">
              {members.map((m) => (
                <div key={m.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                      <UserIcon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">{m.user_email || "Unknown"}</p>
                      {m.role === "owner" ? (
                        <span className="text-[10px] font-bold uppercase tracking-widest text-yellow-400 flex items-center gap-1"><Crown className="w-3 h-3" /> Owner</span>
                      ) : (
                        <span className="text-[10px] text-muted-foreground">Member</span>
                      )}
                    </div>
                  </div>
                  {m.role !== "owner" && (
                    <Button onClick={() => removeMember(m.id)} variant="destructive" size="sm" className="rounded-full text-[10px] h-8">
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        <ActivityFeed
          activities={members.map((m) => ({
            id: m.id,
            user: { name: m.user_name || m.user_email || "Unknown" },
            action: m.role === "owner" ? "created the team" : "joined the team",
            target: selectedTeam?.name,
            timestamp: m.joined_at,
          }))}
        />

        <Dialog open={!!selectedMember} onOpenChange={(open) => !open && setSelectedMember(null)}>
          <DialogContent className="bg-background/95 backdrop-blur-2xl border border-white/10 rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold">Member Details</DialogTitle>
            </DialogHeader>
            {selectedMember && (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <UserIcon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{selectedMember.user_email || "Unknown"}</p>
                    {selectedMember.role === "owner" ? (
                      <span className="text-[10px] font-bold uppercase tracking-widest text-yellow-400 flex items-center gap-1"><Crown className="w-3 h-3" /> Owner</span>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">Member</span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </ErrorBoundary>
  );
  }

  return (
    <ErrorBoundary>
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black italic uppercase tracking-tighter text-chrome">Teams</h2>
          <p className="text-muted-foreground uppercase text-[10px] font-bold tracking-[0.3em] mt-2">Collaborate with your crew</p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="rounded-full px-6 font-bold uppercase text-[10px] tracking-widest bg-gradient-to-r from-primary to-secondary">
          <Plus className="w-4 h-4 mr-2" /> New Team
        </Button>
      </div>

      {loading ? (
        <DashboardSkeleton count={3} />
      ) : teams.length === 0 ? (
        <GenericEmptyState
          icon={<Users className="h-8 w-8 text-primary/50" />}
          title="No teams yet"
          description="Create a team to collaborate with your crew."
          actionLabel="Create Team"
          onAction={() => setModalOpen(true)}
          fullPage
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {teams.map((t) => (
              <motion.div key={t.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                <Card onClick={() => selectTeam(t)} className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-6 hover:from-white/10 hover:to-white/[0.04] cursor-pointer transition-all group relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-primary to-secondary opacity-50" />
                  <h3 className="text-lg font-bold">{t.name}</h3>
                  {t.description && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{t.description}</p>}
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-background/95 backdrop-blur-2xl border border-white/10 rounded-3xl">
          <DialogHeader><DialogTitle className="text-xl font-bold">New Team</DialogTitle></DialogHeader>
          <div className="space-y-5">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Team Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl bg-white/5 border-white/10" placeholder="My Team" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-gray-400">Description</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} className="rounded-xl bg-white/5 border-white/10" placeholder="Optional" />
            </div>
            <Button onClick={createTeam} disabled={saving || !name.trim()} className="w-full rounded-full font-bold uppercase text-[10px] tracking-widest bg-gradient-to-r from-primary to-secondary">
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />} Create Team
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
    </ErrorBoundary>
  );
}
