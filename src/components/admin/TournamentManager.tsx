import React, { useState } from 'react';
import { useSportsClub } from '../../context/SportsClubContext';
import { Match, Tournament } from '../../lib/types';
import { Plus, Trash2, CheckCircle2, Radio } from 'lucide-react';

type SubTab = 'teams' | 'fixtures' | 'scoring';

export const TournamentManager: React.FC = () => {
  const {
    sports,
    venues,
    tournaments,
    teams,
    teamPlayers,
    matches,
    createTournament,
    updateTournamentStatus,
    deleteTournament,
    createTeam,
    deleteTeam,
    addTeamMember,
    removeTeamMember,
    generateFixturesForTournament,
    createMatch,
    updateMatchScore,
  } = useSportsClub();

  const [selectedTournamentId, setSelectedTournamentId] = useState<string>(
    tournaments[0]?.id || ''
  );
  const [subTab, setSubTab] = useState<SubTab>('scoring');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Create Tournament state
  const [title, setTitle] = useState('');
  const [sportId, setSportId] = useState(sports[0]?.id || '');
  const [format, setFormat] = useState<Tournament['format']>('knockout');
  const [venueId, setVenueId] = useState(venues[0]?.id || '');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [maxTeams, setMaxTeams] = useState(8);
  const [minTeamSize, setMinTeamSize] = useState(5);
  const [maxTeamSize, setMaxTeamSize] = useState(11);
  const [rules, setRules] = useState('Standard collegiate rules apply. Report 15 minutes prior to kickoff.');

  // Add Team state
  const [teamName, setTeamName] = useState('');
  const [teamDept, setTeamDept] = useState('CSE');
  const [captainName, setCaptainName] = useState('');
  const [expandedTeamId, setExpandedTeamId] = useState<string | null>(null);

  // Add Member state
  const [memberName, setMemberName] = useState('');
  const [memberJersey, setMemberJersey] = useState('');
  const [memberIsCaptain, setMemberIsCaptain] = useState(false);

  // Manual Match state
  const [matchTeam1Id, setMatchTeam1Id] = useState('');
  const [matchTeam2Id, setMatchTeam2Id] = useState('');
  const [matchRoundName, setMatchRoundName] = useState('Group Stage');
  const [matchCourt, setMatchCourt] = useState('Main Arena');
  const [matchTime, setMatchTime] = useState(() => new Date().toISOString().slice(0, 16));

  // Local score drafts keyed by matchId
  const [scoreDrafts, setScoreDrafts] = useState<
    Record<string, { t1: number; t2: number; period: string }>
  >({});

  const activeTournament =
    tournaments.find((t) => t.id === selectedTournamentId) || tournaments[0] || null;
  const activeTeams = activeTournament
    ? teams.filter((t) => t.tournament_id === activeTournament.id)
    : [];
  const activeMatches = activeTournament
    ? matches.filter((m) => m.tournament_id === activeTournament.id)
    : [];

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleCreateTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const sport = sports.find((s) => s.id === sportId);
    const venue = venues.find((v) => v.id === venueId);
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const created = await createTournament({
      sport_id: sportId || 'sp_1',
      sport_name: sport?.name || 'Athletics',
      title: title.trim(),
      slug: `${slug}-${Date.now().toString(36)}`,
      format,
      start_date: startDate,
      end_date: endDate,
      status: 'registration_open',
      min_team_size: minTeamSize,
      max_team_size: maxTeamSize,
      max_teams: maxTeams,
      registration_deadline: startDate,
      rules: rules.trim(),
      banner_image:
        sport?.cover_image ||
        'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1200&auto=format&fit=crop&q=80',
      venue_id: venue?.id,
      venue_name: venue?.name || 'Main Campus Arena',
    });

    setSelectedTournamentId(created.id);
    setTitle('');
    setShowCreateForm(false);
    setSubTab('teams');
    notify(`Created tournament "${created.title}". Add teams next.`);
  };

  const handleAddTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTournament || !teamName.trim()) return;
    const created = await createTeam({
      tournament_id: activeTournament.id,
      name: teamName.trim(),
      captain_id: `cap_${Date.now()}`,
      captain_name: captainName.trim() || undefined,
      department: teamDept,
    });
    setTeamName('');
    setCaptainName('');
    setExpandedTeamId(created.id);
    notify(`Added team "${created.name}".`);
  };

  const handleAddMember = (e: React.FormEvent, teamId: string, dept: string) => {
    e.preventDefault();
    if (!memberName.trim()) return;
    addTeamMember(teamId, {
      full_name: memberName.trim(),
      department: dept,
      jersey_number: memberJersey ? Number(memberJersey) : undefined,
      is_captain: memberIsCaptain,
    });
    setMemberName('');
    setMemberJersey('');
    setMemberIsCaptain(false);
    notify('Player added to squad.');
  };

  const handleAddManualMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTournament || !matchTeam1Id || !matchTeam2Id || matchTeam1Id === matchTeam2Id) {
      notify('Select two different teams for the match.');
      return;
    }
    const t1 = activeTeams.find((t) => t.id === matchTeam1Id);
    const t2 = activeTeams.find((t) => t.id === matchTeam2Id);
    createMatch({
      tournament_id: activeTournament.id,
      round_name: matchRoundName.trim() || 'Match',
      team1_id: t1?.id,
      team2_id: t2?.id,
      team1: t1,
      team2: t2,
      venue_id: activeTournament.venue_id,
      venue_name: activeTournament.venue_name || 'Main Arena',
      court_table: matchCourt.trim() || 'Court 1',
      start_time: new Date(matchTime).toISOString(),
      status: 'scheduled',
    });
    setMatchTeam1Id('');
    setMatchTeam2Id('');
    notify(`Scheduled ${t1?.name} vs ${t2?.name}.`);
  };

  const getDraft = (m: Match) =>
    scoreDrafts[m.id] || {
      t1: m.result?.team1_score ?? 0,
      t2: m.result?.team2_score ?? 0,
      period: m.result?.extra_info?.period || m.result?.extra_info?.timeRemaining || '',
    };

  const patchDraft = (m: Match, patch: Partial<{ t1: number; t2: number; period: string }>) => {
    const current = getDraft(m);
    setScoreDrafts((prev) => ({
      ...prev,
      [m.id]: { ...current, ...patch },
    }));
  };

  const saveLiveScore = (m: Match, winnerTeamId?: string) => {
    const d = getDraft(m);
    updateMatchScore(m.id, d.t1, d.t2, winnerTeamId, {
      period: d.period || (winnerTeamId ? 'Final' : 'Live'),
      timeRemaining: d.period || undefined,
    });
    notify(
      winnerTeamId
        ? 'Match finalized and winner updated.'
        : 'Live score published to student portal.'
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-heading font-black text-[#F5F7FA]">
            Tournament Management
          </h2>
          <p className="text-xs text-[#8B95A7]">
            Create tournaments, manage squads &amp; players, generate fixtures, and broadcast live scores.
          </p>
        </div>

        <button
          onClick={() => setShowCreateForm((v) => !v)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#B8FF3D] hover:bg-[#a6ed28] text-[#070A0F] font-heading font-black text-xs uppercase tracking-wider cursor-pointer transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{showCreateForm ? 'Close Form' : 'New Tournament'}</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Create Tournament Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateTournament}
          className="bg-[#0B101D] border border-[#192338] rounded-2xl p-5 space-y-4 text-xs"
        >
          <div className="text-xs font-heading font-black text-[#F5F7FA] uppercase tracking-wider">
            Create New Tournament
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-[#8B95A7] font-medium mb-1">Tournament Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. SVEC Premier Cricket Cup 2026"
                className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
              />
            </div>

            <div>
              <label className="block text-[#8B95A7] font-medium mb-1">Sport *</label>
              <select
                value={sportId}
                onChange={(e) => setSportId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none"
              >
                {sports.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#8B95A7] font-medium mb-1">Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as Tournament['format'])}
                className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none"
              >
                <option value="knockout">Knockout</option>
                <option value="league">League</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block text-[#8B95A7] font-medium mb-1">Venue</label>
              <select
                value={venueId}
                onChange={(e) => setVenueId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none"
              >
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#8B95A7] font-medium mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[#8B95A7] font-medium mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[#8B95A7] font-medium mb-1">Max Teams</label>
              <input
                type="number"
                min={2}
                max={64}
                value={maxTeams}
                onChange={(e) => setMaxTeams(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[#8B95A7] font-medium mb-1">Min Squad Size</label>
              <input
                type="number"
                min={1}
                max={30}
                value={minTeamSize}
                onChange={(e) => setMinTeamSize(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[#8B95A7] font-medium mb-1">Max Squad Size</label>
              <input
                type="number"
                min={1}
                max={30}
                value={maxTeamSize}
                onChange={(e) => setMaxTeamSize(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#8B95A7] font-medium mb-1">Rules &amp; Guidelines</label>
            <textarea
              rows={2}
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 rounded-xl border border-[#1E293B] text-[#8B95A7] hover:text-[#F5F7FA] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#B8FF3D] text-[#070A0F] font-bold cursor-pointer"
            >
              Create Tournament
            </button>
          </div>
        </form>
      )}

      {/* Tournament Selector Strip */}
      {tournaments.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {tournaments.map((t) => {
            const isSelected = activeTournament?.id === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSelectedTournamentId(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-[#B8FF3D] text-[#070A0F] border-[#B8FF3D] font-bold'
                    : 'bg-[#0B101D] text-[#8B95A7] border-[#192338] hover:text-[#F5F7FA]'
                }`}
              >
                {t.title}
              </button>
            );
          })}
        </div>
      )}

      {/* Active Tournament Workspace */}
      {activeTournament ? (
        <div className="bg-[#0B101D] border border-[#192338] rounded-2xl p-4 sm:p-5 space-y-5">
          {/* Tournament Info & Status Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#161F30]">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#B8FF3D] uppercase">
                <span>
                  {activeTournament.sport_name} · {activeTournament.format} · {activeTeams.length}/
                  {activeTournament.max_teams} Teams
                </span>
                <span className="px-2 py-0.5 rounded bg-[#121824] border border-[#1E293B] text-[10px] font-bold">
                  {activeTournament.status.replace('_', ' ')}
                </span>
              </div>
              <h3 className="text-lg font-heading font-black text-[#F5F7FA] mt-0.5">
                {activeTournament.title}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Tournament Status"
                value={activeTournament.status}
                onChange={(e) => {
                  const nextStatus = e.target.value as Tournament['status'];
                  updateTournamentStatus(activeTournament.id, nextStatus);
                  notify(`Tournament status updated to "${nextStatus.replace('_', ' ')}".`);
                }}
                className="px-3 py-1.5 rounded-xl bg-[#080D16] border border-[#1E293B] text-xs font-semibold text-[#F5F7FA] focus:outline-none cursor-pointer"
              >
                <option value="registration_open">Registration Open</option>
                <option value="upcoming">Upcoming</option>
                <option value="live">Live</option>
                <option value="completed">Completed</option>
                <option value="draft">Draft</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <button
                onClick={() => {
                  const remaining = tournaments.filter((t) => t.id !== activeTournament.id);
                  deleteTournament(activeTournament.id);
                  setSelectedTournamentId(remaining[0]?.id || '');
                  notify(`Deleted "${activeTournament.title}".`);
                }}
                className="p-2 rounded-xl border border-[#1E293B] text-[#8B95A7] hover:text-rose-400 hover:border-rose-500/40 cursor-pointer"
                title="Delete Tournament"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Sub-Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'scoring', label: `Live Score Console (${activeMatches.length})` },
                { id: 'teams', label: `Teams & Members (${activeTeams.length})` },
                { id: 'fixtures', label: `Fixtures & Schedule (${activeMatches.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  subTab === tab.id
                    ? 'bg-[#121824] text-[#B8FF3D] border border-[#B8FF3D]/40'
                    : 'bg-[#080D16] text-[#8B95A7] border border-[#1E293B] hover:text-[#F5F7FA]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: TEAMS & MEMBERS */}
          {subTab === 'teams' && (
            <div className="space-y-4">
              <form
                onSubmit={handleAddTeam}
                className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 p-3.5 rounded-xl bg-[#080D16] border border-[#1E293B] text-xs"
              >
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Team Name (e.g. CSE Lions)"
                  className="px-3 py-2 rounded-lg bg-[#0B101D] border border-[#1E293B] text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
                />
                <input
                  type="text"
                  value={teamDept}
                  onChange={(e) => setTeamDept(e.target.value)}
                  placeholder="Department (e.g. CSE)"
                  className="px-3 py-2 rounded-lg bg-[#0B101D] border border-[#1E293B] text-[#F5F7FA] focus:outline-none"
                />
                <input
                  type="text"
                  value={captainName}
                  onChange={(e) => setCaptainName(e.target.value)}
                  placeholder="Captain Name"
                  className="px-3 py-2 rounded-lg bg-[#0B101D] border border-[#1E293B] text-[#F5F7FA] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#B8FF3D] text-[#070A0F] font-bold cursor-pointer"
                >
                  + Add Team
                </button>
              </form>

              <div className="space-y-3">
                {activeTeams.length === 0 ? (
                  <p className="text-xs text-[#8B95A7] py-4 text-center">
                    No teams registered yet. Add at least 2 teams above.
                  </p>
                ) : (
                  activeTeams.map((team) => {
                    const members = teamPlayers.filter((p) => p.team_id === team.id);
                    const isExpanded = expandedTeamId === team.id;
                    return (
                      <div
                        key={team.id}
                        className="rounded-xl bg-[#080D16] border border-[#1E293B] p-3.5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-sm font-bold text-[#F5F7FA]">{team.name}</div>
                            <div className="text-[11px] text-[#8B95A7]">
                              {team.department} · Captain: {team.captain_name || 'TBD'} ·{' '}
                              {members.length || team.players_count || 0} Members
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedTeamId(isExpanded ? null : team.id)
                              }
                              className="px-3 py-1.5 rounded-lg bg-[#121824] border border-[#1E293B] text-xs font-semibold text-[#B8FF3D] cursor-pointer"
                            >
                              {isExpanded ? 'Hide Members' : 'Manage Members'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                deleteTeam(team.id);
                                notify(`Removed team "${team.name}".`);
                              }}
                              className="p-1.5 rounded-lg text-[#8B95A7] hover:text-rose-400 cursor-pointer"
                              title="Remove Team"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="pt-3 border-t border-[#161F30] space-y-3">
                            <form
                              onSubmit={(e) => handleAddMember(e, team.id, team.department)}
                              className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
                            >
                              <input
                                type="text"
                                required
                                value={memberName}
                                onChange={(e) => setMemberName(e.target.value)}
                                placeholder="Player Full Name *"
                                className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-[#0B101D] border border-[#1E293B] text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
                              />
                              <input
                                type="number"
                                min={0}
                                max={99}
                                value={memberJersey}
                                onChange={(e) => setMemberJersey(e.target.value)}
                                placeholder="Jersey #"
                                className="px-3 py-1.5 rounded-lg bg-[#0B101D] border border-[#1E293B] text-[#F5F7FA] focus:outline-none"
                              />
                              <div className="flex items-center gap-2">
                                <label className="flex items-center gap-1 text-[11px] text-[#8B95A7] cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={memberIsCaptain}
                                    onChange={(e) => setMemberIsCaptain(e.target.checked)}
                                  />
                                  Cpt
                                </label>
                                <button
                                  type="submit"
                                  className="flex-1 px-3 py-1.5 rounded-lg bg-[#B8FF3D] text-[#070A0F] font-bold cursor-pointer"
                                >
                                  Add
                                </button>
                              </div>
                            </form>

                            {members.length > 0 ? (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {members.map((p) => (
                                  <div
                                    key={p.id}
                                    className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#0B101D] border border-[#192338] text-xs"
                                  >
                                    <div className="flex items-center gap-2 truncate">
                                      <span className="font-mono text-[#B8FF3D]">
                                        #{p.jersey_number ?? '—'}
                                      </span>
                                      <span className="text-[#F5F7FA] truncate">{p.full_name}</span>
                                      {p.is_captain && (
                                        <span className="px-1.5 py-0.5 rounded bg-[#B8FF3D]/15 text-[#B8FF3D] text-[9px] font-bold">
                                          C
                                        </span>
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => removeTeamMember(p.id, team.id)}
                                      className="text-[#8B95A7] hover:text-rose-400 cursor-pointer ml-2"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-[11px] text-[#64748B]">
                                No individual squad members listed yet.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 2: FIXTURES & SCHEDULE */}
          {subTab === 'fixtures' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#080D16] border border-[#1E293B]">
                <div className="text-xs text-[#8B95A7]">
                  Auto-generate knockout brackets from the {activeTeams.length} teams, or add a single match manually.
                </div>
                <button
                  type="button"
                  disabled={activeTeams.length < 2}
                  onClick={() => {
                    generateFixturesForTournament(activeTournament.id);
                    notify('Knockout fixtures generated.');
                    setSubTab('scoring');
                  }}
                  className="px-4 py-2 rounded-lg bg-[#B8FF3D] disabled:opacity-40 text-[#070A0F] font-bold text-xs cursor-pointer"
                >
                  Generate Knockout Fixtures
                </button>
              </div>

              <form
                onSubmit={handleAddManualMatch}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-3.5 rounded-xl bg-[#080D16] border border-[#1E293B] text-xs"
              >
                <select
                  value={matchTeam1Id}
                  onChange={(e) => setMatchTeam1Id(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#0B101D] border border-[#1E293B] text-[#F5F7FA]"
                >
                  <option value="">Team 1...</option>
                  {activeTeams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <select
                  value={matchTeam2Id}
                  onChange={(e) => setMatchTeam2Id(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#0B101D] border border-[#1E293B] text-[#F5F7FA]"
                >
                  <option value="">Team 2...</option>
                  {activeTeams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={matchRoundName}
                  onChange={(e) => setMatchRoundName(e.target.value)}
                  placeholder="Round (e.g. Semifinal)"
                  className="px-3 py-2 rounded-lg bg-[#0B101D] border border-[#1E293B] text-[#F5F7FA]"
                />
                <input
                  type="text"
                  value={matchCourt}
                  onChange={(e) => setMatchCourt(e.target.value)}
                  placeholder="Court / Pitch"
                  className="px-3 py-2 rounded-lg bg-[#0B101D] border border-[#1E293B] text-[#F5F7FA]"
                />
                <input
                  type="datetime-local"
                  value={matchTime}
                  onChange={(e) => setMatchTime(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#0B101D] border border-[#1E293B] text-[#F5F7FA]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#121824] border border-[#B8FF3D]/40 text-[#B8FF3D] font-bold cursor-pointer"
                >
                  + Add Match
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: LIVE SCORE CONSOLE */}
          {subTab === 'scoring' && (
            <div className="space-y-3">
              {activeMatches.length === 0 ? (
                <div className="text-center py-8 text-xs text-[#8B95A7]">
                  No matches scheduled yet. Switch to <strong>Fixtures &amp; Schedule</strong> to generate or add matches.
                </div>
              ) : (
                activeMatches.map((m) => {
                  const d = getDraft(m);
                  const t1Name = m.team1?.name || 'TBD';
                  const t2Name = m.team2?.name || 'TBD';
                  const isLive = m.status === 'live';
                  const isCompleted = m.status === 'completed';

                  return (
                    <div
                      key={m.id}
                      className={`rounded-xl p-4 border space-y-3 ${
                        isLive
                          ? 'bg-[#0E1525] border-[#FF3B30]/50'
                          : 'bg-[#080D16] border-[#1E293B]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono text-[#8B95A7]">
                          {m.round_name || 'Match'} · {m.court_table || 'Main Arena'}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded font-bold uppercase ${
                            isLive
                              ? 'bg-[#FF3B30]/20 text-[#FF6B6B] border border-[#FF3B30]/40'
                              : isCompleted
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                : 'bg-[#121824] text-[#8B95A7]'
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                        {/* Team 1 Score */}
                        <div className="flex items-center justify-between gap-2 bg-[#0B101D] p-2.5 rounded-xl border border-[#192338]">
                          <span className="text-xs font-bold text-[#F5F7FA] truncate">
                            {t1Name}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => patchDraft(m, { t1: Math.max(0, d.t1 - 1) })}
                              className="w-7 h-7 rounded-lg bg-[#121824] text-[#F5F7FA] font-bold cursor-pointer"
                            >
                              -
                            </button>
                            <input
                              type="number"
                              min={0}
                              value={d.t1}
                              onChange={(e) =>
                                patchDraft(m, { t1: Math.max(0, Number(e.target.value)) })
                              }
                              className="w-12 text-center py-1 rounded-lg bg-[#080D16] border border-[#1E293B] text-sm font-heading font-black text-[#B8FF3D]"
                            />
                            <button
                              type="button"
                              onClick={() => patchDraft(m, { t1: d.t1 + 1 })}
                              className="w-7 h-7 rounded-lg bg-[#121824] text-[#F5F7FA] font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Period / Clock Note */}
                        <input
                          type="text"
                          value={d.period}
                          onChange={(e) => patchDraft(m, { period: e.target.value })}
                          placeholder="Period / Overs / Clock (e.g. 2nd Half · 68')"
                          className="w-full px-3 py-2 rounded-xl bg-[#0B101D] border border-[#1E293B] text-xs text-center text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
                        />

                        {/* Team 2 Score */}
                        <div className="flex items-center justify-between gap-2 bg-[#0B101D] p-2.5 rounded-xl border border-[#192338]">
                          <span className="text-xs font-bold text-[#F5F7FA] truncate">
                            {t2Name}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => patchDraft(m, { t2: Math.max(0, d.t2 - 1) })}
                              className="w-7 h-7 rounded-lg bg-[#121824] text-[#F5F7FA] font-bold cursor-pointer"
                            >
                              -
                            </button>
                            <input
                              type="number"
                              min={0}
                              value={d.t2}
                              onChange={(e) =>
                                patchDraft(m, { t2: Math.max(0, Number(e.target.value)) })
                              }
                              className="w-12 text-center py-1 rounded-lg bg-[#080D16] border border-[#1E293B] text-sm font-heading font-black text-[#B8FF3D]"
                            />
                            <button
                              type="button"
                              onClick={() => patchDraft(m, { t2: d.t2 + 1 })}
                              className="w-7 h-7 rounded-lg bg-[#121824] text-[#F5F7FA] font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => saveLiveScore(m)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#B8FF3D] text-[#070A0F] font-bold text-xs cursor-pointer"
                        >
                          <Radio className="w-3.5 h-3.5" />
                          <span>{isLive ? 'Update Live Score' : 'Go Live & Save Score'}</span>
                        </button>

                        {m.team1_id && (
                          <button
                            type="button"
                            onClick={() => saveLiveScore(m, m.team1_id)}
                            className="px-3 py-1.5 rounded-lg bg-[#121824] border border-[#1E293B] hover:border-emerald-500/40 text-xs font-semibold text-emerald-400 cursor-pointer"
                          >
                            {t1Name} Wins
                          </button>
                        )}
                        {m.team2_id && (
                          <button
                            type="button"
                            onClick={() => saveLiveScore(m, m.team2_id)}
                            className="px-3 py-1.5 rounded-lg bg-[#121824] border border-[#1E293B] hover:border-emerald-500/40 text-xs font-semibold text-emerald-400 cursor-pointer"
                          >
                            {t2Name} Wins
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#0B101D] border border-[#192338] rounded-2xl p-8 text-center text-xs text-[#8B95A7]">
          No tournaments yet. Click <strong>+ New Tournament</strong> above to create your first championship.
        </div>
      )}
    </div>
  );
};
