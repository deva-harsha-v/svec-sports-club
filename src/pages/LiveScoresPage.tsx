import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSportsClub } from '../context/SportsClubContext';
import { useTheme } from '../context/ThemeContext';
import { Match } from '../lib/types';

type StatusFilter = 'all' | 'live' | 'scheduled' | 'completed';

export const LiveScoresPage: React.FC = () => {
  const { tournaments, matches, teams, teamPlayers } = useSportsClub();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [selectedTournamentId, setSelectedTournamentId] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);

  const filteredMatches = matches.filter((m) => {
    if (selectedTournamentId !== 'all' && m.tournament_id !== selectedTournamentId) return false;
    if (statusFilter !== 'all' && m.status !== statusFilter) return false;
    return true;
  });

  const liveMatches = filteredMatches.filter((m) => m.status === 'live');
  const otherMatches = filteredMatches.filter((m) => m.status !== 'live');

  const getTeam = (teamId?: string, fallback?: Match['team1']) =>
    teams.find((t) => t.id === teamId) || fallback;

  const getTournament = (tournamentId: string) =>
    tournaments.find((t) => t.id === tournamentId);

  const renderMatchCard = (m: Match) => {
    const t1 = getTeam(m.team1_id, m.team1);
    const t2 = getTeam(m.team2_id, m.team2);
    const tourn = getTournament(m.tournament_id);
    const isLive = m.status === 'live';
    const isCompleted = m.status === 'completed';
    const winnerId = m.result?.winner_team_id;
    const isExpanded = expandedMatchId === m.id;

    const t1Players = t1 ? teamPlayers.filter((p) => p.team_id === t1.id) : [];
    const t2Players = t2 ? teamPlayers.filter((p) => p.team_id === t2.id) : [];

    return (
      <div
        key={m.id}
        className={`rounded-2xl p-4 sm:p-5 border transition-all space-y-4 ${
          isLive
            ? isLight
              ? 'bg-white border-rose-300 shadow-lg shadow-rose-100/60'
              : 'bg-[#0E1525] border-[#FF3B30]/50 shadow-xl'
            : isLight
              ? 'bg-white border-[#E2E8F0] shadow-sm'
              : 'bg-[#0B0F17] border-[#1E293B]'
        }`}
      >
        {/* Top Meta Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FF3B30]/15 text-[#FF3B30] font-mono font-bold text-[10px] uppercase">
                <span className="w-2 h-2 rounded-full bg-[#FF3B30] animate-ping" />
                LIVE
              </span>
            ) : (
              <span
                className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-[10px] uppercase ${
                  isCompleted
                    ? isLight
                      ? 'bg-emerald-50 text-[#15803D]'
                      : 'bg-emerald-500/15 text-emerald-400'
                    : isLight
                      ? 'bg-slate-100 text-slate-600'
                      : 'bg-[#121824] text-[#8B95A7]'
                }`}
              >
                {m.status}
              </span>
            )}
            <span className={`font-semibold ${isLight ? 'text-[#0F172A]' : 'text-[#F5F7FA]'}`}>
              {tourn?.title || 'Tournament Match'}
            </span>
            <span className={`text-[11px] font-mono ${isLight ? 'text-slate-500' : 'text-[#8B95A7]'}`}>
              · {m.round_name || 'Match'} · {m.court_table || m.venue_name || 'Main Arena'}
            </span>
          </div>

          {(m.result?.extra_info?.period || m.result?.extra_info?.timeRemaining) && (
            <span
              className={`text-[11px] font-mono font-bold ${
                isLive
                  ? 'text-[#FF3B30]'
                  : isLight
                    ? 'text-[#15803D]'
                    : 'text-[#B8FF3D]'
              }`}
            >
              {m.result.extra_info.period || m.result.extra_info.timeRemaining}
            </span>
          )}
        </div>

        {/* Scoreboard Row */}
        <div className="grid grid-cols-3 items-center gap-3">
          {/* Team 1 */}
          <div className="text-left space-y-0.5 min-w-0">
            <div
              className={`text-sm sm:text-base font-heading font-black truncate ${
                winnerId && winnerId === t1?.id
                  ? isLight
                    ? 'text-[#15803D]'
                    : 'text-[#B8FF3D]'
                  : isLight
                    ? 'text-[#0F172A]'
                    : 'text-[#F5F7FA]'
              }`}
            >
              {t1?.name || 'TBD'}
            </div>
            <div className={`text-[11px] font-mono ${isLight ? 'text-slate-500' : 'text-[#8B95A7]'}`}>
              {t1?.department || ''}
              {winnerId && winnerId === t1?.id ? ' · WINNER' : ''}
            </div>
          </div>

          {/* Center Score */}
          <div className="flex items-center justify-center">
            <div
              className={`px-4 py-2 rounded-xl font-heading font-black text-xl sm:text-2xl tracking-tight border ${
                isLive
                  ? isLight
                    ? 'bg-rose-50 border-rose-200 text-[#0F172A]'
                    : 'bg-[#070A0F] border-[#FF3B30]/40 text-[#B8FF3D]'
                  : isLight
                    ? 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]'
                    : 'bg-[#070A0F] border-[#1E293B] text-[#F5F7FA]'
              }`}
            >
              {m.status === 'scheduled' && !m.result
                ? 'vs'
                : `${m.result?.team1_score ?? 0} : ${m.result?.team2_score ?? 0}`}
            </div>
          </div>

          {/* Team 2 */}
          <div className="text-right space-y-0.5 min-w-0">
            <div
              className={`text-sm sm:text-base font-heading font-black truncate ${
                winnerId && winnerId === t2?.id
                  ? isLight
                    ? 'text-[#15803D]'
                    : 'text-[#B8FF3D]'
                  : isLight
                    ? 'text-[#0F172A]'
                    : 'text-[#F5F7FA]'
              }`}
            >
              {t2?.name || 'TBD'}
            </div>
            <div className={`text-[11px] font-mono ${isLight ? 'text-slate-500' : 'text-[#8B95A7]'}`}>
              {winnerId && winnerId === t2?.id ? 'WINNER · ' : ''}
              {t2?.department || ''}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div
          className={`pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${
            isLight ? 'border-slate-200' : 'border-[#1E293B]'
          }`}
        >
          <span className={`font-mono text-[11px] ${isLight ? 'text-slate-500' : 'text-[#8B95A7]'}`}>
            {new Date(m.start_time).toLocaleString([], {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>

          <div className="flex items-center gap-3">
            {(t1Players.length > 0 || t2Players.length > 0) && (
              <button
                type="button"
                onClick={() => setExpandedMatchId(isExpanded ? null : m.id)}
                className={`text-xs font-semibold hover:underline cursor-pointer ${
                  isLight ? 'text-slate-700' : 'text-[#CBD5E1]'
                }`}
              >
                {isExpanded ? 'Hide Squads' : 'View Squads'}
              </button>
            )}
            {tourn && (
              <Link
                to={`/tournaments/${tourn.id}`}
                className={`text-xs font-bold hover:underline ${
                  isLight ? 'text-[#15803D]' : 'text-[#B8FF3D]'
                }`}
              >
                Tournament Bracket →
              </Link>
            )}
          </div>
        </div>

        {/* Expandable Team Squads */}
        {isExpanded && (
          <div
            className={`pt-3 border-t grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs ${
              isLight ? 'border-slate-200' : 'border-[#1E293B]'
            }`}
          >
            <div>
              <div className={`font-bold mb-1.5 ${isLight ? 'text-[#0F172A]' : 'text-[#F5F7FA]'}`}>
                {t1?.name || 'Team 1'} Squad
              </div>
              {t1Players.length > 0 ? (
                <ul className="space-y-1">
                  {t1Players.map((p) => (
                    <li
                      key={p.id}
                      className={`flex items-center justify-between ${
                        isLight ? 'text-slate-600' : 'text-[#8B95A7]'
                      }`}
                    >
                      <span>
                        {p.full_name} {p.is_captain ? '(C)' : ''}
                      </span>
                      <span className="font-mono">#{p.jersey_number ?? '—'}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[11px] text-[#64748B]">Squad list not published.</p>
              )}
            </div>

            <div>
              <div className={`font-bold mb-1.5 ${isLight ? 'text-[#0F172A]' : 'text-[#F5F7FA]'}`}>
                {t2?.name || 'Team 2'} Squad
              </div>
              {t2Players.length > 0 ? (
                <ul className="space-y-1">
                  {t2Players.map((p) => (
                    <li
                      key={p.id}
                      className={`flex items-center justify-between ${
                        isLight ? 'text-slate-600' : 'text-[#8B95A7]'
                      }`}
                    >
                      <span>
                        {p.full_name} {p.is_captain ? '(C)' : ''}
                      </span>
                      <span className="font-mono">#{p.jersey_number ?? '—'}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[11px] text-[#64748B]">Squad list not published.</p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-28 md:pb-16 space-y-8">
      {/* Page Header */}
      <div
        className={`pb-6 border-b flex flex-col md:flex-row md:items-end justify-between gap-4 ${
          isLight ? 'border-slate-200' : 'border-[#1E293B]'
        }`}
      >
        <div>
          <span
            className={`text-xs font-mono uppercase tracking-widest block font-bold ${
              isLight ? 'text-[#15803D]' : 'text-[#B8FF3D]'
            }`}
          >
            MATCH CENTER
          </span>
          <h1
            className={`text-3xl sm:text-5xl font-heading font-black uppercase tracking-tight mt-1 ${
              isLight ? 'text-[#0F172A]' : 'text-[#F5F7FA]'
            }`}
          >
            LIVE SCORES &amp; RESULTS
          </h1>
          <p className={`text-sm mt-1 max-w-xl ${isLight ? 'text-slate-600' : 'text-[#8B95A7]'}`}>
            Real-time scores, upcoming fixtures, and verified final results across all campus tournaments.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedTournamentId}
            onChange={(e) => setSelectedTournamentId(e.target.value)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border focus:outline-none ${
              isLight
                ? 'bg-white border-slate-300 text-slate-900'
                : 'bg-[#0B0F17] border-[#1E293B] text-[#F5F7FA]'
            }`}
          >
            <option value="all">All Tournaments ({tournaments.length})</option>
            {tournaments.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>

          {(['all', 'live', 'scheduled', 'completed'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-2 rounded-xl text-xs font-bold uppercase cursor-pointer transition-all ${
                statusFilter === status
                  ? 'bg-[#B8FF3D] text-[#070A0F]'
                  : isLight
                    ? 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                    : 'bg-[#0B0F17] border border-[#1E293B] text-[#8B95A7] hover:text-[#F5F7FA]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Live Now Section */}
      {liveMatches.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF3B30] animate-ping" />
            <h2
              className={`text-sm font-heading font-black uppercase tracking-wider ${
                isLight ? 'text-[#0F172A]' : 'text-[#F5F7FA]'
              }`}
            >
              Live Now ({liveMatches.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {liveMatches.map(renderMatchCard)}
          </div>
        </section>
      )}

      {/* Other Matches */}
      <section className="space-y-4">
        <h2
          className={`text-sm font-heading font-black uppercase tracking-wider ${
            isLight ? 'text-[#0F172A]' : 'text-[#F5F7FA]'
          }`}
        >
          {liveMatches.length > 0 ? 'Schedule & Results' : 'All Fixtures & Results'} (
          {otherMatches.length})
        </h2>

        {otherMatches.length === 0 && liveMatches.length === 0 ? (
          <div
            className={`p-8 rounded-2xl border text-center text-sm ${
              isLight
                ? 'bg-white border-slate-200 text-slate-500'
                : 'bg-[#0B0F17] border-[#1E293B] text-[#8B95A7]'
            }`}
          >
            No matches found for this filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {otherMatches.map(renderMatchCard)}
          </div>
        )}
      </section>
    </div>
  );
};
