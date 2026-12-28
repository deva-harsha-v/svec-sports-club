import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Sport, 
  Venue, 
  Tournament, 
  TournamentTeam, 
  TournamentPlayer,
  TournamentRound, 
  Match, 
  Ranking, 
  UpdateItem, 
  GalleryItem, 
  Registration, 
  Certificate,
  ClubEvent,
  AdminNotification
} from '../lib/types';
import { 
  mockSports, 
  mockVenues, 
  mockTournaments, 
  mockTeams, 
  mockRounds, 
  mockMatches, 
  mockCampusCupStandings, 
  mockHostelCupStandings, 
  mockUpdates, 
  mockGallery, 
  mockRegistrations, 
  mockCertificates 
} from '../lib/mockData';
import { generateKnockoutFixtures } from '../lib/fixtureGenerator';
import { readJsonStorage, writeJsonStorage } from '../lib/storage';

interface SportsClubContextType {
  sports: Sport[];
  venues: Venue[];
  tournaments: Tournament[];
  teams: TournamentTeam[];
  teamPlayers: TournamentPlayer[];
  rounds: TournamentRound[];
  matches: Match[];
  campusCupStandings: Ranking[];
  hostelCupStandings: Ranking[];
  updates: UpdateItem[];
  gallery: GalleryItem[];
  registrations: Registration[];
  certificates: Certificate[];
  events: ClubEvent[];
  adminNotifications: AdminNotification[];
  auditLogs: AdminNotification[];
  selectedSportFilter: string;
  setSelectedSportFilter: (slug: string) => void;
  pushAdminNotification: (
    item: Omit<AdminNotification, 'id' | 'created_at'>
  ) => void;
  clearAdminNotifications: () => void;
  // Mutations
  updateMatchScore: (
    matchId: string, 
    team1Score: number, 
    team2Score: number, 
    winnerTeamId?: string, 
    extraInfo?: Record<string, unknown>
  ) => void;
  advanceWinnerInBracket: (matchId: string, winnerTeamId: string) => void;
  registerParticipant: (data: Partial<Registration>) => Promise<Registration>;
  createTeam: (team: Omit<TournamentTeam, 'id' | 'status' | 'players_count'>) => Promise<TournamentTeam>;
  deleteTeam: (teamId: string) => void;
  addTeamMember: (
    teamId: string,
    member: { full_name: string; department?: string; jersey_number?: number; is_captain?: boolean }
  ) => TournamentPlayer;
  removeTeamMember: (playerId: string, teamId: string) => void;
  createTournament: (tourn: Omit<Tournament, 'id' | 'current_teams_count'>) => Promise<Tournament>;
  updateTournamentStatus: (tournamentId: string, status: Tournament['status']) => void;
  deleteTournament: (tournamentId: string) => void;
  createMatch: (matchData: Omit<Match, 'id'>) => Match;
  updateSport: (sportId: string, updates: Partial<Sport>) => void;
  createClubEvent: (ev: Omit<ClubEvent, 'id'>) => ClubEvent;
  deleteClubEvent: (eventId: string) => void;
  awardCampusCupPoints: (cupType: 'department' | 'hostel', rankingId: string, delta: number) => void;
  updateRankingEntity: (
    cupType: 'department' | 'hostel',
    rankingId: string,
    updates: {
      entity_name?: string;
      points?: number;
      goldMedals?: number;
      silverMedals?: number;
      bronzeMedals?: number;
    }
  ) => void;
  addRankingEntity: (cupType: 'department' | 'hostel', entityName: string) => void;
  deleteRankingEntity: (cupType: 'department' | 'hostel', rankingId: string) => void;
  issueCertificate: (cert: Omit<Certificate, 'id' | 'verification_hash'>) => Certificate;
  deleteCertificate: (certId: string) => void;
  publishUpdate: (item: Omit<UpdateItem, 'id' | 'created_at'>) => Promise<UpdateItem>;
  addGalleryItem: (item: Omit<GalleryItem, 'id'>) => Promise<GalleryItem>;
  checkInQrCode: (token: string) => { success: boolean; message: string; registration?: Registration };
  generateFixturesForTournament: (tournamentId: string) => void;
}

const SportsClubContext = createContext<SportsClubContextType | undefined>(undefined);

export const SportsClubProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sports, setSports] = useState<Sport[]>(() =>
    readJsonStorage('svec_sports', mockSports)
  );
  const [venues] = useState<Venue[]>(mockVenues);
  const [tournaments, setTournaments] = useState<Tournament[]>(() =>
    readJsonStorage(['svec_tournaments', 'titan_tournaments'], mockTournaments)
  );
  const [teams, setTeams] = useState<TournamentTeam[]>(() =>
    readJsonStorage(['svec_teams', 'titan_teams'], mockTeams)
  );
  const [teamPlayers, setTeamPlayers] = useState<TournamentPlayer[]>(() =>
    readJsonStorage('svec_team_players', [])
  );
  const [rounds, setRounds] = useState<TournamentRound[]>(() =>
    readJsonStorage(['svec_rounds', 'titan_rounds'], mockRounds)
  );
  const [matches, setMatches] = useState<Match[]>(() =>
    readJsonStorage(['svec_matches', 'titan_matches'], mockMatches)
  );
  const [campusCupStandings, setCampusCupStandings] = useState<Ranking[]>(() =>
    readJsonStorage(['svec_campus_cup', 'titan_campus_cup'], mockCampusCupStandings)
  );
  const [hostelCupStandings, setHostelCupStandings] = useState<Ranking[]>(() =>
    readJsonStorage(['svec_hostel_cup', 'titan_hostel_cup'], mockHostelCupStandings)
  );
  const [updates, setUpdates] = useState<UpdateItem[]>(() =>
    readJsonStorage(['svec_updates', 'titan_updates'], mockUpdates)
  );
  const [gallery, setGallery] = useState<GalleryItem[]>(() =>
    readJsonStorage(['svec_gallery', 'titan_gallery'], mockGallery)
  );
  const [registrations, setRegistrations] = useState<Registration[]>(() =>
    readJsonStorage(['svec_registrations', 'titan_registrations'], mockRegistrations)
  );
  const [certificates, setCertificates] = useState<Certificate[]>(() =>
    readJsonStorage(['svec_certificates', 'titan_certificates'], mockCertificates)
  );
  const [events, setEvents] = useState<ClubEvent[]>(() =>
    readJsonStorage('svec_events', [])
  );
  const [adminNotifications, setAdminNotifications] = useState<AdminNotification[]>(() =>
    readJsonStorage('svec_admin_notifications', [])
  );
  const [auditLogs, setAuditLogs] = useState<AdminNotification[]>(() =>
    readJsonStorage('svec_audit_logs', [])
  );

  const [selectedSportFilter, setSelectedSportFilter] = useState<string>('all');

  // Persistence side effects
  useEffect(() => {
    writeJsonStorage('svec_matches', matches);
  }, [matches]);

  useEffect(() => {
    writeJsonStorage('svec_tournaments', tournaments);
  }, [tournaments]);

  useEffect(() => {
    writeJsonStorage('svec_teams', teams);
  }, [teams]);

  useEffect(() => {
    writeJsonStorage('svec_team_players', teamPlayers);
  }, [teamPlayers]);

  useEffect(() => {
    writeJsonStorage('svec_sports', sports);
  }, [sports]);

  useEffect(() => {
    writeJsonStorage('svec_rounds', rounds);
  }, [rounds]);

  useEffect(() => {
    writeJsonStorage('svec_admin_notifications', adminNotifications);
  }, [adminNotifications]);

  useEffect(() => {
    writeJsonStorage('svec_audit_logs', auditLogs);
  }, [auditLogs]);

  useEffect(() => {
    writeJsonStorage('svec_events', events);
  }, [events]);

  useEffect(() => {
    writeJsonStorage('svec_certificates', certificates);
  }, [certificates]);

  useEffect(() => {
    writeJsonStorage('svec_campus_cup', campusCupStandings);
  }, [campusCupStandings]);

  useEffect(() => {
    writeJsonStorage('svec_hostel_cup', hostelCupStandings);
  }, [hostelCupStandings]);

  // Cross-tab live sync so scores/tournaments updated in Admin reflect immediately in Student/Public tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || !e.newValue) return;
      try {
        if (e.key === 'svec_sports') setSports(JSON.parse(e.newValue));
        if (e.key === 'svec_matches') setMatches(JSON.parse(e.newValue));
        if (e.key === 'svec_tournaments') setTournaments(JSON.parse(e.newValue));
        if (e.key === 'svec_teams') setTeams(JSON.parse(e.newValue));
        if (e.key === 'svec_team_players') setTeamPlayers(JSON.parse(e.newValue));
        if (e.key === 'svec_rounds') setRounds(JSON.parse(e.newValue));
        if (e.key === 'svec_updates') setUpdates(JSON.parse(e.newValue));
        if (e.key === 'svec_registrations') setRegistrations(JSON.parse(e.newValue));
        if (e.key === 'svec_events') setEvents(JSON.parse(e.newValue));
        if (e.key === 'svec_certificates') setCertificates(JSON.parse(e.newValue));
        if (e.key === 'svec_campus_cup') setCampusCupStandings(JSON.parse(e.newValue));
        if (e.key === 'svec_hostel_cup') setHostelCupStandings(JSON.parse(e.newValue));
        if (e.key === 'svec_admin_notifications') setAdminNotifications(JSON.parse(e.newValue));
        if (e.key === 'svec_audit_logs') setAuditLogs(JSON.parse(e.newValue));
      } catch {
        // ignore malformed storage payload
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const pushAdminNotification = (
    item: Omit<AdminNotification, 'id' | 'created_at'>
  ) => {
    const entry: AdminNotification = {
      ...item,
      id: `notif_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      created_at: new Date().toISOString()
    };
    setAdminNotifications(prev => [entry, ...prev].slice(0, 50));
    setAuditLogs(prev => [entry, ...prev].slice(0, 100));
  };

  const clearAdminNotifications = () => {
    setAdminNotifications([]);
  };

  useEffect(() => {
    writeJsonStorage('svec_registrations', registrations);
  }, [registrations]);

  useEffect(() => {
    writeJsonStorage('svec_updates', updates);
  }, [updates]);

  // Update live match scores
  const updateMatchScore = (
    matchId: string, 
    team1Score: number, 
    team2Score: number, 
    winnerTeamId?: string, 
    extraInfo?: Record<string, unknown>
  ) => {
    setMatches(prev => prev.map(m => {
      if (m.id !== matchId) return m;
      const isFinished = Boolean(winnerTeamId);
      return {
        ...m,
        status: isFinished ? 'completed' : 'live',
        result: {
          id: m.result?.id || `res_${matchId}`,
          match_id: matchId,
          team1_score: team1Score,
          team2_score: team2Score,
          winner_team_id: winnerTeamId || (team1Score > team2Score ? m.team1_id : team2Score > team1Score ? m.team2_id : undefined),
          extra_info: {
            ...m.result?.extra_info,
            ...extraInfo
          },
          verified_by_admin: true
        }
      };
    }));

    if (winnerTeamId) {
      advanceWinnerInBracket(matchId, winnerTeamId);
    }

    const matchObj = matches.find(m => m.id === matchId);
    const t1Name = matchObj?.team1?.name || 'Team 1';
    const t2Name = matchObj?.team2?.name || 'Team 2';
    pushAdminNotification({
      type: 'match',
      title: winnerTeamId ? 'Match finalized' : 'Live score updated',
      subtitle: `${t1Name} (${team1Score}) vs ${t2Name} (${team2Score})`,
      description: winnerTeamId
        ? 'Final result recorded and bracket updated.'
        : 'Live scoreboard updated for students.',
      targetPanel: 'tournaments',
      badge: winnerTeamId ? 'FINAL' : 'LIVE SCORE',
      badgeColor: winnerTeamId ? 'lime' : 'amber'
    });
  };

  // Move winner to next bracket node
  const advanceWinnerInBracket = (matchId: string, winnerTeamId: string) => {
    const currentMatch = matches.find(m => m.id === matchId);
    if (!currentMatch || !currentMatch.next_match_id) return;

    const winner = teams.find(t => t.id === winnerTeamId);
    if (!winner) return;

    // Update team status to qualified
    setTeams(prev => prev.map(t => {
      if (t.id === winnerTeamId) {
        return { ...t, status: 'qualified' };
      }
      if (t.id === (currentMatch.team1_id === winnerTeamId ? currentMatch.team2_id : currentMatch.team1_id)) {
        return { ...t, status: 'eliminated' };
      }
      return t;
    }));

    // Advance to next match node
    setMatches(prev => prev.map(m => {
      if (m.id !== currentMatch.next_match_id) return m;
      // Assign into team1 if empty, or team2
      if (!m.team1_id || m.team1_id === winnerTeamId) {
        return { ...m, team1_id: winnerTeamId, team1: winner };
      } else {
        return { ...m, team2_id: winnerTeamId, team2: winner };
      }
    }));
  };

  // Register participant
  const registerParticipant = async (data: Partial<Registration>): Promise<Registration> => {
    const newReg: Registration = {
      id: `reg_${Date.now()}`,
      tournament_id: data.tournament_id || '',
      tournament_title: data.tournament_title || 'Tournament',
      sport_name: data.sport_name || 'Sport',
      profile_id: data.profile_id || '',
      profile_name: data.profile_name || 'Participant',
      team_id: data.team_id,
      team_name: data.team_name,
      registration_type: data.registration_type || 'individual',
      status: 'approved',
      qr_code_token: `SVEC-QR-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      created_at: new Date().toISOString()
    };

    setRegistrations(prev => [newReg, ...prev]);

    // Update tournament current_teams_count
    if (data.tournament_id) {
      setTournaments(prev => prev.map(t => {
        if (t.id === data.tournament_id) {
          return { ...t, current_teams_count: t.current_teams_count + 1 };
        }
        return t;
      }));
    }

    pushAdminNotification({
      type: 'tournament',
      title: 'New tournament registration',
      subtitle: newReg.tournament_title || 'Tournament',
      description: `${newReg.profile_name} registered (${newReg.registration_type}).`,
      targetPanel: 'tournaments',
      badge: 'REGISTRATION',
      badgeColor: 'cyan'
    });

    return newReg;
  };

  // Create team
  const createTeam = async (teamData: Omit<TournamentTeam, 'id' | 'status' | 'players_count'>): Promise<TournamentTeam> => {
    const newTeamId = `team_${Date.now()}`;
    const newTeam: TournamentTeam = {
      ...teamData,
      id: newTeamId,
      status: 'approved',
      players_count: teamData.captain_name ? 1 : 0,
      created_at: new Date().toISOString()
    };

    setTeams(prev => [...prev, newTeam]);
    if (teamData.captain_name) {
      const captainPlayer: TournamentPlayer = {
        id: `player_${Date.now()}`,
        team_id: newTeamId,
        full_name: teamData.captain_name,
        department: teamData.department,
        is_captain: true,
        created_at: new Date().toISOString()
      };
      setTeamPlayers(prev => [...prev, captainPlayer]);
    }
    setTournaments(prev => prev.map(t =>
      t.id === teamData.tournament_id
        ? { ...t, current_teams_count: t.current_teams_count + 1 }
        : t
    ));
    const tournTitle = tournaments.find(t => t.id === teamData.tournament_id)?.title || 'Tournament';
    pushAdminNotification({
      type: 'team',
      title: `New team registered: ${newTeam.name}`,
      subtitle: tournTitle,
      description: `${newTeam.department} · Captain: ${newTeam.captain_name || 'TBD'}`,
      targetPanel: 'tournaments',
      badge: 'NEW TEAM',
      badgeColor: 'lime'
    });
    return newTeam;
  };

  const deleteTeam = (teamId: string) => {
    const target = teams.find(t => t.id === teamId);
    setTeams(prev => prev.filter(t => t.id !== teamId));
    setTeamPlayers(prev => prev.filter(p => p.team_id !== teamId));
    if (target) {
      setTournaments(prev => prev.map(t =>
        t.id === target.tournament_id
          ? { ...t, current_teams_count: Math.max(0, t.current_teams_count - 1) }
          : t
      ));
      pushAdminNotification({
        type: 'team',
        title: `Team removed: ${target.name}`,
        subtitle: target.department,
        description: 'Squad removed from tournament.',
        targetPanel: 'tournaments',
        badge: 'TEAM REMOVED',
        badgeColor: 'amber'
      });
    }
  };

  const addTeamMember = (
    teamId: string,
    member: { full_name: string; department?: string; jersey_number?: number; is_captain?: boolean }
  ): TournamentPlayer => {
    const newPlayer: TournamentPlayer = {
      id: `player_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      team_id: teamId,
      full_name: member.full_name.trim(),
      department: member.department?.trim(),
      jersey_number: member.jersey_number,
      is_captain: Boolean(member.is_captain),
      created_at: new Date().toISOString()
    };
    setTeamPlayers(prev => [...prev, newPlayer]);
    setTeams(prev => prev.map(t =>
      t.id === teamId
        ? { ...t, players_count: (t.players_count || 0) + 1 }
        : t
    ));
    const teamObj = teams.find(t => t.id === teamId);
    pushAdminNotification({
      type: 'team',
      title: `Squad member added: ${newPlayer.full_name}`,
      subtitle: teamObj?.name || 'Tournament Team',
      description: newPlayer.jersey_number !== undefined ? `Jersey #${newPlayer.jersey_number}` : 'Roster updated.',
      targetPanel: 'tournaments',
      badge: 'ROSTER',
      badgeColor: 'cyan'
    });
    return newPlayer;
  };

  const removeTeamMember = (playerId: string, teamId: string) => {
    const playerObj = teamPlayers.find(p => p.id === playerId);
    const teamObj = teams.find(t => t.id === teamId);
    setTeamPlayers(prev => prev.filter(p => p.id !== playerId));
    setTeams(prev => prev.map(t =>
      t.id === teamId
        ? { ...t, players_count: Math.max(0, (t.players_count || 1) - 1) }
        : t
    ));
    if (playerObj) {
      pushAdminNotification({
        type: 'team',
        title: `Squad member removed: ${playerObj.full_name}`,
        subtitle: teamObj?.name || 'Tournament Team',
        description: 'Player removed from squad roster.',
        targetPanel: 'tournaments',
        badge: 'ROSTER',
        badgeColor: 'amber'
      });
    }
  };

  // Create tournament
  const createTournament = async (tournData: Omit<Tournament, 'id' | 'current_teams_count'>): Promise<Tournament> => {
    const newTourn: Tournament = {
      ...tournData,
      id: `tourn_${Date.now()}`,
      current_teams_count: 0
    };

    setTournaments(prev => [newTourn, ...prev]);
    pushAdminNotification({
      type: 'tournament',
      title: `Tournament created: ${newTourn.title}`,
      subtitle: newTourn.sport_name || 'Athletics',
      description: `${newTourn.format} format · Max ${newTourn.max_teams} teams`,
      targetPanel: 'tournaments',
      badge: 'TOURNAMENT',
      badgeColor: 'lime'
    });
    return newTourn;
  };

  const updateTournamentStatus = (tournamentId: string, status: Tournament['status']) => {
    const tournObj = tournaments.find(t => t.id === tournamentId);
    setTournaments(prev => prev.map(t => t.id === tournamentId ? { ...t, status } : t));
    if (tournObj) {
      pushAdminNotification({
        type: 'tournament',
        title: `Tournament status: ${status.replace('_', ' ')}`,
        subtitle: tournObj.title,
        description: `Status updated from ${tournObj.status.replace('_', ' ')} to ${status.replace('_', ' ')}.`,
        targetPanel: 'tournaments',
        badge: 'STATUS',
        badgeColor: 'cyan'
      });
    }
  };

  const deleteTournament = (tournamentId: string) => {
    const tournObj = tournaments.find(t => t.id === tournamentId);
    setTournaments(prev => prev.filter(t => t.id !== tournamentId));
    setTeams(prev => prev.filter(t => t.tournament_id !== tournamentId));
    setMatches(prev => prev.filter(m => m.tournament_id !== tournamentId));
    setRounds(prev => prev.filter(r => r.tournament_id !== tournamentId));
    if (tournObj) {
      pushAdminNotification({
        type: 'tournament',
        title: `Tournament deleted: ${tournObj.title}`,
        subtitle: tournObj.sport_name || 'Athletics',
        description: 'Tournament and its fixtures were removed.',
        targetPanel: 'tournaments',
        badge: 'DELETED',
        badgeColor: 'amber'
      });
    }
  };

  const createMatch = (matchData: Omit<Match, 'id'>): Match => {
    const newMatch: Match = {
      ...matchData,
      id: `match_${Date.now()}_${Math.floor(Math.random() * 1000)}`
    };
    setMatches(prev => [newMatch, ...prev]);
    pushAdminNotification({
      type: 'match',
      title: `Match scheduled: ${newMatch.team1?.name || 'Team 1'} vs ${newMatch.team2?.name || 'Team 2'}`,
      subtitle: newMatch.round_name || 'Match',
      description: `${newMatch.court_table || 'Main Arena'}`,
      targetPanel: 'tournaments',
      badge: 'FIXTURE',
      badgeColor: 'cyan'
    });
    return newMatch;
  };

  const updateSport = (sportId: string, updates: Partial<Sport>) => {
    const existing = sports.find(s => s.id === sportId);
    setSports(prev => prev.map(s => (s.id === sportId ? { ...s, ...updates } : s)));
    if (existing) {
      pushAdminNotification({
        type: 'sport',
        title: `Sport updated: ${updates.name || existing.name}`,
        subtitle: updates.coach_name || existing.coach_name || 'Sports & Facilities',
        description: 'Sport details, coach, or tournament count updated.',
        targetPanel: 'sports',
        badge: 'SPORT EDIT',
        badgeColor: 'lime'
      });
    }
  };

  const createClubEvent = (ev: Omit<ClubEvent, 'id'>): ClubEvent => {
    const newEvent: ClubEvent = {
      ...ev,
      id: `evt_${Date.now()}_${Math.floor(Math.random() * 1000)}`
    };
    setEvents(prev => [newEvent, ...prev]);
    pushAdminNotification({
      type: 'trial',
      title: `Event scheduled: ${newEvent.title}`,
      subtitle: newEvent.sport_name || newEvent.event_type,
      description: `${newEvent.venue_name || 'Main Campus'} · ${new Date(newEvent.start_time).toLocaleDateString()}`,
      targetPanel: 'trials',
      badge: 'EVENT',
      badgeColor: 'cyan'
    });
    return newEvent;
  };

  const deleteClubEvent = (eventId: string) => {
    const target = events.find(e => e.id === eventId);
    setEvents(prev => prev.filter(e => e.id !== eventId));
    if (target) {
      pushAdminNotification({
        type: 'trial',
        title: `Event removed: ${target.title}`,
        subtitle: target.sport_name || 'Calendar',
        description: 'Event removed from master schedule.',
        targetPanel: 'trials',
        badge: 'EVENT REMOVED',
        badgeColor: 'amber'
      });
    }
  };

  const awardCampusCupPoints = (
    cupType: 'department' | 'hostel',
    rankingId: string,
    delta: number
  ) => {
    const setter = cupType === 'department' ? setCampusCupStandings : setHostelCupStandings;
    const list = cupType === 'department' ? campusCupStandings : hostelCupStandings;
    const target = list.find(r => (r.id || r.entity_name) === rankingId);

    setter(prev =>
      prev
        .map(r => {
          if ((r.id || r.entity_name) !== rankingId) return r;
          const nextGold = delta >= 100 ? (r.stats?.goldMedals ?? r.gold_count ?? 0) + 1 : (r.stats?.goldMedals ?? r.gold_count ?? 0);
          const nextSilver = delta === 60 ? (r.stats?.silverMedals ?? r.silver_count ?? 0) + 1 : (r.stats?.silverMedals ?? r.silver_count ?? 0);
          const nextBronze = delta === 30 ? (r.stats?.bronzeMedals ?? r.bronze_count ?? 0) + 1 : (r.stats?.bronzeMedals ?? r.bronze_count ?? 0);
          return {
            ...r,
            previous_rank: r.rank,
            points: Math.max(0, (r.points ?? 0) + delta),
            gold_count: nextGold,
            silver_count: nextSilver,
            bronze_count: nextBronze,
            stats: {
              played: r.stats?.played ?? 0,
              won: r.stats?.won ?? 0,
              lost: r.stats?.lost ?? 0,
              goldMedals: nextGold,
              silverMedals: nextSilver,
              bronzeMedals: nextBronze
            }
          };
        })
        .sort((a, b) => (b.points ?? 0) - (a.points ?? 0))
        .map((r, idx) => ({ ...r, rank: idx + 1 }))
    );

    if (target) {
      pushAdminNotification({
        type: 'tournament',
        title: `Campus Cup points ${delta >= 0 ? `+${delta}` : delta}: ${target.entity_name}`,
        subtitle: cupType === 'department' ? 'Department Championship' : 'Hostel Championship',
        description: `Updated total: ${Math.max(0, (target.points ?? 0) + delta)} pts.`,
        targetPanel: 'tournaments',
        badge: 'RANKINGS',
        badgeColor: delta >= 0 ? 'lime' : 'amber'
      });
    }
  };

  const updateRankingEntity = (
    cupType: 'department' | 'hostel',
    rankingId: string,
    updates: {
      entity_name?: string;
      points?: number;
      goldMedals?: number;
      silverMedals?: number;
      bronzeMedals?: number;
    }
  ) => {
    const setter = cupType === 'department' ? setCampusCupStandings : setHostelCupStandings;
    const list = cupType === 'department' ? campusCupStandings : hostelCupStandings;
    const target = list.find(r => (r.id || r.entity_name) === rankingId);

    setter(prev =>
      prev
        .map(r => {
          if ((r.id || r.entity_name) !== rankingId) return r;
          const nextGold = updates.goldMedals ?? r.stats?.goldMedals ?? r.gold_count ?? 0;
          const nextSilver = updates.silverMedals ?? r.stats?.silverMedals ?? r.silver_count ?? 0;
          const nextBronze = updates.bronzeMedals ?? r.stats?.bronzeMedals ?? r.bronze_count ?? 0;
          return {
            ...r,
            entity_name: updates.entity_name?.trim() || r.entity_name,
            points: updates.points !== undefined ? Math.max(0, updates.points) : r.points,
            gold_count: nextGold,
            silver_count: nextSilver,
            bronze_count: nextBronze,
            stats: {
              played: r.stats?.played ?? 0,
              won: r.stats?.won ?? 0,
              lost: r.stats?.lost ?? 0,
              goldMedals: nextGold,
              silverMedals: nextSilver,
              bronzeMedals: nextBronze
            }
          };
        })
        .sort((a, b) => (b.points ?? 0) - (a.points ?? 0))
        .map((r, idx) => ({ ...r, rank: idx + 1 }))
    );

    if (target) {
      pushAdminNotification({
        type: 'tournament',
        title: `Standings updated: ${updates.entity_name?.trim() || target.entity_name}`,
        subtitle: cupType === 'department' ? 'Department Championship' : 'Hostel Championship',
        description: 'Name, points, or medal tally updated.',
        targetPanel: 'tournaments',
        badge: 'RANKINGS',
        badgeColor: 'cyan'
      });
    }
  };

  const addRankingEntity = (cupType: 'department' | 'hostel', entityName: string) => {
    const clean = entityName.trim();
    if (!clean) return;
    const setter = cupType === 'department' ? setCampusCupStandings : setHostelCupStandings;
    setter(prev => {
      const next: Ranking = {
        id: `cup_${cupType}_${Date.now()}`,
        entity_type: cupType,
        entity_name: clean,
        rank: prev.length + 1,
        points: 0,
        previous_rank: prev.length + 1,
        change_direction: 'same',
        gold_count: 0,
        silver_count: 0,
        bronze_count: 0,
        stats: { played: 0, won: 0, lost: 0, goldMedals: 0, silverMedals: 0, bronzeMedals: 0 }
      };
      return [...prev, next];
    });
    pushAdminNotification({
      type: 'tournament',
      title: `Added to ${cupType === 'department' ? 'Department' : 'Hostel'} Cup: ${clean}`,
      subtitle: 'Campus Sports Cup',
      description: 'New standings entry created.',
      targetPanel: 'tournaments',
      badge: 'RANKINGS',
      badgeColor: 'lime'
    });
  };

  const deleteRankingEntity = (cupType: 'department' | 'hostel', rankingId: string) => {
    const setter = cupType === 'department' ? setCampusCupStandings : setHostelCupStandings;
    const list = cupType === 'department' ? campusCupStandings : hostelCupStandings;
    const target = list.find(r => (r.id || r.entity_name) === rankingId);
    setter(prev =>
      prev
        .filter(r => (r.id || r.entity_name) !== rankingId)
        .map((r, idx) => ({ ...r, rank: idx + 1 }))
    );
    if (target) {
      pushAdminNotification({
        type: 'tournament',
        title: `Removed from standings: ${target.entity_name}`,
        subtitle: cupType === 'department' ? 'Department Championship' : 'Hostel Championship',
        description: 'Entry removed from Campus Cup standings.',
        targetPanel: 'tournaments',
        badge: 'RANKINGS',
        badgeColor: 'amber'
      });
    }
  };

  const issueCertificate = (
    cert: Omit<Certificate, 'id' | 'verification_hash'>
  ): Certificate => {
    const newCert: Certificate = {
      ...cert,
      id: `cert_${Date.now()}`,
      verification_hash: `SVEC-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`
    };
    setCertificates(prev => [newCert, ...prev]);
    pushAdminNotification({
      type: 'certificate',
      title: `Certificate issued: ${newCert.athlete_name}`,
      subtitle: newCert.tournament_title,
      description: `${newCert.rank_achieved} · ${newCert.sport_name}`,
      targetPanel: 'certificates',
      badge: 'CERTIFICATE',
      badgeColor: 'lime'
    });
    return newCert;
  };

  const deleteCertificate = (certId: string) => {
    const target = certificates.find(c => c.id === certId);
    setCertificates(prev => prev.filter(c => c.id !== certId));
    if (target) {
      pushAdminNotification({
        type: 'certificate',
        title: `Certificate removed: ${target.certificate_no}`,
        subtitle: target.athlete_name,
        description: target.tournament_title,
        targetPanel: 'certificates',
        badge: 'REMOVED',
        badgeColor: 'amber'
      });
    }
  };

  // Publish update
  const publishUpdate = async (itemData: Omit<UpdateItem, 'id' | 'created_at'>): Promise<UpdateItem> => {
    const newItem: UpdateItem = {
      ...itemData,
      id: `upd_${Date.now()}`,
      created_at: new Date().toISOString()
    };

    setUpdates(prev => [newItem, ...prev]);
    pushAdminNotification({
      type: 'news',
      title: `News published: ${newItem.title}`,
      subtitle: newItem.category,
      description: newItem.summary,
      targetPanel: 'news',
      badge: 'NEWS',
      badgeColor: 'lime'
    });
    return newItem;
  };

  // Add gallery item
  const addGalleryItem = async (itemData: Omit<GalleryItem, 'id'>): Promise<GalleryItem> => {
    const newItem: GalleryItem = {
      ...itemData,
      id: `gal_${Date.now()}`
    };

    setGallery(prev => [newItem, ...prev]);
    return newItem;
  };

  // QR Code check-in
  const checkInQrCode = (token: string) => {
    const cleanToken = token.trim();
    const reg = registrations.find(r => r.qr_code_token.toLowerCase() === cleanToken.toLowerCase());

    if (!reg) {
      return { success: false, message: 'Invalid QR token. Athlete registration not found.' };
    }

    if (reg.status === 'checked_in') {
      return { 
        success: true, 
        message: `Athlete ${reg.profile_name} is already checked in for ${reg.tournament_title}.`,
        registration: reg 
      };
    }

    const updatedReg: Registration = {
      ...reg,
      status: 'checked_in',
      checked_in_at: new Date().toISOString()
    };

    setRegistrations(prev => prev.map(r => r.id === reg.id ? updatedReg : r));

    return { 
      success: true, 
      message: `Successfully verified and checked in ${reg.profile_name} for ${reg.tournament_title}!`,
      registration: updatedReg
    };
  };

  // Fixture generator action
  const generateFixturesForTournament = (tournamentId: string) => {
    const tourn = tournaments.find(t => t.id === tournamentId);
    if (!tourn) return;

    const tournTeams = teams.filter(t => t.tournament_id === tournamentId);
    if (tournTeams.length < 2) return;

    const defaultVenue = venues[0]?.id || 'ven_turf';
    const { rounds: genRounds, matches: genMatches } = generateKnockoutFixtures(
      tournamentId, 
      defaultVenue, 
      tournTeams, 
      tourn.start_date
    );

    setRounds(prev => [...prev.filter(r => r.tournament_id !== tournamentId), ...genRounds]);
    setMatches(prev => [...prev.filter(m => m.tournament_id !== tournamentId), ...genMatches]);
    pushAdminNotification({
      type: 'match',
      title: `Knockout fixtures generated (${genMatches.length} matches)`,
      subtitle: tourn.title,
      description: `${genRounds.length} rounds created from ${tournTeams.length} teams.`,
      targetPanel: 'tournaments',
      badge: 'BRACKET',
      badgeColor: 'lime'
    });
  };

  return (
    <SportsClubContext.Provider
      value={{
        sports,
        venues,
        tournaments,
        teams,
        teamPlayers,
        rounds,
        matches,
        campusCupStandings,
        hostelCupStandings,
        updates,
        gallery,
        registrations,
        certificates,
        events,
        adminNotifications,
        auditLogs,
        selectedSportFilter,
        setSelectedSportFilter,
        pushAdminNotification,
        clearAdminNotifications,
        updateMatchScore,
        advanceWinnerInBracket,
        registerParticipant,
        createTeam,
        deleteTeam,
        addTeamMember,
        removeTeamMember,
        createTournament,
        updateTournamentStatus,
        deleteTournament,
        createMatch,
        updateSport,
        createClubEvent,
        deleteClubEvent,
        awardCampusCupPoints,
        updateRankingEntity,
        addRankingEntity,
        deleteRankingEntity,
        issueCertificate,
        deleteCertificate,
        publishUpdate,
        addGalleryItem,
        checkInQrCode,
        generateFixturesForTournament
      }}
    >
      {children}
    </SportsClubContext.Provider>
  );
};

export const useSportsClub = () => {
  const context = useContext(SportsClubContext);
  if (!context) {
    throw new Error('useSportsClub must be used within a SportsClubProvider');
  }
  return context;
};
