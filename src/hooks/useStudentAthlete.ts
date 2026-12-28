import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { profilesApi } from '../lib/api/profiles';
import { selectionTrialsApi } from '../lib/api/selectionTrials';
import { registrationsApi } from '../lib/api/registrations';
import { certificatesApi } from '../lib/api/certificates';
import { notificationsApi, StudentNotification } from '../lib/api/notifications';
import { tournamentsApi } from '../lib/api/tournaments';
import { matchesApi } from '../lib/api/matches';
import { newsApi } from '../lib/api/news';
import { eventsApi } from '../lib/api/events';
import { readJsonStorage, writeJsonStorage } from '../lib/storage';
import { Profile, SelectionRegistration, Registration, Certificate, SelectionTrial, Tournament, Match, NewsItem, ClubEvent } from '../lib/types';

// Verified Sport Participation Record
export interface AthleteSportParticipation {
  id: string;
  sport_id: string;
  sport_name: string;
  sport_category?: string;
  sport_icon?: string;
  role_designation?: string;
  team_name?: string;
  jersey_number?: number;
  is_captain?: boolean;
  status: string;
  source: 'varsity_selection' | 'tournament_roster' | 'tournament_entry';
}

// Published Student Result Record
export interface StudentResult {
  id: string;
  type: 'selection_trial' | 'tournament_match' | 'podium_finish';
  title: string;
  sport_name: string;
  outcome: 'selected' | 'standby' | 'not_selected' | 'won' | 'runner_up' | 'participated';
  badge_label: string;
  date: string;
  details?: string;
  rank_achieved?: string;
  certificate_no?: string;
}

// Student Performance Statistics
export interface StudentPerformanceStatistics {
  matches_played: number;
  matches_won: number;
  matches_lost: number;
  win_rate: number;
  tournament_appearances: number;
  selection_trials_attended: number;
  varsity_selections: number;
  certificates_count: number;
  has_recorded_stats: boolean;
}

// 1. Hook: useMyProfile
export function useMyProfile() {
  const { currentUser } = useAuth();
  const userId = currentUser?.id;

  return useQuery<Profile | null>({
    queryKey: ['student', 'profile', userId],
    queryFn: async () => {
      if (!userId) return null;
      if (isSupabaseConfigured) {
        const profile = await profilesApi.getMyProfile();
        if (profile) return profile;
      }
      return currentUser;
    },
    enabled: !!userId,
  });
}

// 2. Hook: useMySports
export function useMySports() {
  const { currentUser } = useAuth();
  const userId = currentUser?.id;

  return useQuery<AthleteSportParticipation[]>({
    queryKey: ['student', 'sports', userId],
    queryFn: async () => {
      if (!userId) return [];
      const participations: AthleteSportParticipation[] = [];
      const seenSports = new Set<string>();

      if (isSupabaseConfigured) {
        try {
          // Check varsity team selections
          const { data: trialSelections } = await supabase
            .from('selection_registrations')
            .select(`
              id, status, evaluation_status,
              trial:selection_trials(id, title, results_published, sports(id, name, category, icon))
            `)
            .eq('profile_id', userId)
            .eq('evaluation_status', 'selected');

          (trialSelections || []).forEach((item: any) => {
            const sport = item.trial?.sports;
            if (sport?.name && !seenSports.has(sport.name.toLowerCase())) {
              seenSports.add(sport.name.toLowerCase());
              participations.push({
                id: item.id,
                sport_id: sport.id,
                sport_name: sport.name,
                sport_category: sport.category,
                sport_icon: sport.icon,
                role_designation: 'Varsity Selected Athlete',
                status: 'Active Varsity',
                source: 'varsity_selection'
              });
            }
          });

          // Check tournament roster memberships
          const { data: teamPlayers } = await supabase
            .from('tournament_players')
            .select(`
              id, jersey_number, is_captain,
              team:tournament_teams(
                name, status,
                tournament:tournaments(id, title, sports(id, name, category, icon))
              )
            `)
            .eq('profile_id', userId);

          (teamPlayers || []).forEach((tp: any) => {
            const sport = tp.team?.tournament?.sports;
            if (sport?.name && !seenSports.has(sport.name.toLowerCase())) {
              seenSports.add(sport.name.toLowerCase());
              participations.push({
                id: tp.id,
                sport_id: sport.id,
                sport_name: sport.name,
                sport_category: sport.category,
                sport_icon: sport.icon,
                team_name: tp.team?.name,
                jersey_number: tp.jersey_number || undefined,
                is_captain: !!tp.is_captain,
                role_designation: tp.is_captain ? 'Team Captain' : 'Varsity Squad Member',
                status: tp.team?.status === 'approved' ? 'Active Squad' : 'Registered',
                source: 'tournament_roster'
              });
            }
          });

          // Check direct tournament registrations
          const { data: tournRegs } = await supabase
            .from('registrations')
            .select(`
              id, status, registration_type,
              tournament:tournaments(id, title, sports(id, name, category, icon)),
              team:tournament_teams(name)
            `)
            .eq('profile_id', userId)
            .in('status', ['approved', 'checked_in']);

          (tournRegs || []).forEach((reg: any) => {
            const sport = reg.tournament?.sports;
            if (sport?.name && !seenSports.has(sport.name.toLowerCase())) {
              seenSports.add(sport.name.toLowerCase());
              participations.push({
                id: reg.id,
                sport_id: sport.id,
                sport_name: sport.name,
                sport_category: sport.category,
                sport_icon: sport.icon,
                team_name: reg.team?.name,
                role_designation: reg.registration_type === 'team' ? 'Team Member' : 'Competitor',
                status: 'Competitor',
                source: 'tournament_entry'
              });
            }
          });
        } catch (err) {
          console.warn('Error fetching student sports participations:', err);
        }
      }

      return participations;
    },
    enabled: !!userId,
  });
}

// 3. Hook: useMySelectionTrials
export function useMySelectionTrials() {
  const { currentUser } = useAuth();
  const userId = currentUser?.id;

  return useQuery<SelectionRegistration[]>({
    queryKey: ['student', 'trials', userId],
    queryFn: async () => {
      if (!userId) return [];
      return await selectionTrialsApi.getMyRegistrations();
    },
    enabled: !!userId,
  });
}

// 4. Hook: useMyTournamentRegistrations
export function useMyTournamentRegistrations() {
  const { currentUser } = useAuth();
  const userId = currentUser?.id;

  return useQuery<Registration[]>({
    queryKey: ['student', 'tournamentRegistrations', userId],
    queryFn: async () => {
      if (!userId) return [];
      return await registrationsApi.getMyRegistrations();
    },
    enabled: !!userId,
  });
}

// 5. Hook: useMyCertificates
export function useMyCertificates() {
  const { currentUser } = useAuth();
  const userId = currentUser?.id;

  return useQuery<Certificate[]>({
    queryKey: ['student', 'certificates', userId],
    queryFn: async () => {
      if (!userId) return [];
      return await certificatesApi.getMyCertificates();
    },
    enabled: !!userId,
  });
}

// 6. Hook: useMyResults
export function useMyResults() {
  const { currentUser } = useAuth();
  const userId = currentUser?.id;

  return useQuery<StudentResult[]>({
    queryKey: ['student', 'results', userId],
    queryFn: async () => {
      if (!userId) return [];
      const results: StudentResult[] = [];

      // 1. Published selection trials
      const trials = await selectionTrialsApi.getMyRegistrations();
      trials.forEach(t => {
        if (t.results_published && t.evaluation_status && t.evaluation_status !== 'pending') {
          results.push({
            id: `trial-res-${t.id}`,
            type: 'selection_trial',
            title: t.trial_title || 'Varsity Selection Trial',
            sport_name: t.sport_name || 'Athletics',
            outcome: t.evaluation_status as any,
            badge_label: t.evaluation_status === 'selected' ? 'SELECTED' : t.evaluation_status === 'standby' ? 'STANDBY' : 'NOT SELECTED',
            date: t.registered_at,
            details: `Session: ${t.session_title || 'General'}`
          });
        }
      });

      // 2. Official Certificates / Podium finishes
      const certs = await certificatesApi.getMyCertificates();
      certs.forEach(c => {
        results.push({
          id: `cert-res-${c.id}`,
          type: 'podium_finish',
          title: c.tournament_title,
          sport_name: c.sport_name,
          outcome: c.rank_achieved.toLowerCase().includes('winner') ? 'won' : 'runner_up',
          badge_label: c.rank_achieved.toUpperCase(),
          date: c.issue_date,
          rank_achieved: c.rank_achieved,
          certificate_no: c.certificate_no
        });
      });

      return results.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },
    enabled: !!userId,
  });
}

// 7. Hook: useMyStatistics
export function useMyStatistics() {
  const { currentUser } = useAuth();
  const userId = currentUser?.id;

  return useQuery<StudentPerformanceStatistics>({
    queryKey: ['student', 'statistics', userId],
    queryFn: async () => {
      if (!userId) {
        return {
          matches_played: 0,
          matches_won: 0,
          matches_lost: 0,
          win_rate: 0,
          tournament_appearances: 0,
          selection_trials_attended: 0,
          varsity_selections: 0,
          certificates_count: 0,
          has_recorded_stats: false,
        };
      }

      let matchesPlayed = 0;
      let matchesWon = 0;
      let tournamentAppearances = 0;
      let trialsAttended = 0;
      let varsitySelections = 0;
      let certificatesCount = 0;

      if (isSupabaseConfigured) {
        try {
          // 1. Fetch user's team IDs
          const { data: teamsData } = await supabase
            .from('tournament_players')
            .select('team_id')
            .eq('profile_id', userId);

          const teamIds = (teamsData || []).map((t: any) => t.team_id).filter(Boolean);

          if (teamIds.length > 0) {
            // Completed matches involving these teams
            const { data: matchesData } = await supabase
              .from('matches')
              .select('id, team1_id, team2_id, winner_team_id, status')
              .eq('status', 'completed')
              .or(`team1_id.in.(${teamIds.join(',')}),team2_id.in.(${teamIds.join(',')})`);

            matchesPlayed = matchesData?.length || 0;
            matchesWon = (matchesData || []).filter((m: any) => teamIds.includes(m.winner_team_id)).length;
          }

          // 2. Tournament registrations
          const { data: tournRegs } = await supabase
            .from('registrations')
            .select('id, tournament_id')
            .eq('profile_id', userId)
            .in('status', ['approved', 'checked_in']);

          const uniqueTournaments = new Set((tournRegs || []).map((r: any) => r.tournament_id));
          tournamentAppearances = uniqueTournaments.size;

          // 3. Selection trial check-ins & selections
          const { data: trialRegs } = await supabase
            .from('selection_registrations')
            .select('id, status, evaluation_status, trial:selection_trials(results_published)')
            .eq('profile_id', userId);

          (trialRegs || []).forEach((tr: any) => {
            if (tr.status === 'checked_in') trialsAttended++;
            if (tr.trial?.results_published && tr.evaluation_status === 'selected') {
              varsitySelections++;
            }
          });

          // 4. Certificates count
          const { data: certs } = await supabase
            .from('certificates')
            .select('id')
            .eq('profile_id', userId)
            .eq('is_deleted', false)
            .eq('status', 'issued');

          certificatesCount = certs?.length || 0;
        } catch (err) {
          console.warn('Error computing real student statistics:', err);
        }
      }

      const matchesLost = Math.max(0, matchesPlayed - matchesWon);
      const winRate = matchesPlayed > 0 ? Math.round((matchesWon / matchesPlayed) * 100) : 0;
      const hasRecordedStats = matchesPlayed > 0 || tournamentAppearances > 0 || trialsAttended > 0 || certificatesCount > 0;

      return {
        matches_played: matchesPlayed,
        matches_won: matchesWon,
        matches_lost: matchesLost,
        win_rate: winRate,
        tournament_appearances: tournamentAppearances,
        selection_trials_attended: trialsAttended,
        varsity_selections: varsitySelections,
        certificates_count: certificatesCount,
        has_recorded_stats: hasRecordedStats
      };
    },
    enabled: !!userId,
  });
}

// 8. Hook: useMyNotifications
export function useMyNotifications() {
  const { currentUser } = useAuth();
  const userId = currentUser?.id;
  const queryClient = useQueryClient();

  const readKey = userId ? `svec_student_notif_read_${userId}` : '';
  const clearedKey = userId ? `svec_student_notif_cleared_${userId}` : '';

  const query = useQuery<StudentNotification[]>({
    queryKey: ['student', 'notifications', userId],
    queryFn: async () => {
      if (!userId) return [];

      const readIds = new Set<string>(readJsonStorage<string[]>(readKey, []));
      const clearedIds = new Set<string>(readJsonStorage<string[]>(clearedKey, []));

      const [
        dbNotifications,
        trialPasses,
        publicTrials,
        tournamentRegs,
        allTournaments,
        allMatches,
        certificates,
        newsItems,
        events
      ] = await Promise.all([
        notificationsApi.getMyNotifications(userId),
        selectionTrialsApi.getMyRegistrations().catch(() => [] as SelectionRegistration[]),
        selectionTrialsApi.getPublicTrials().catch(() => [] as SelectionTrial[]),
        registrationsApi.getMyRegistrations().catch(() => [] as Registration[]),
        tournamentsApi.getAll().catch(() => [] as Tournament[]),
        matchesApi.getAll().catch(() => [] as Match[]),
        certificatesApi.getMyCertificates().catch(() => [] as Certificate[]),
        newsApi.getAll().catch(() => [] as NewsItem[]),
        eventsApi.getAll().catch(() => [] as ClubEvent[])
      ]);

      const syntheticAlerts: StudentNotification[] = [];

      // 1. Student's trial passes & evaluations
      trialPasses.forEach(tp => {
        if (tp.status === 'registered') {
          syntheticAlerts.push({
            id: `notif-trial-reg-${tp.id}`,
            profile_id: userId,
            title: 'Selection Trial Pass Issued',
            message: `Registered for ${tp.trial_title || 'Selection Trial'}${tp.session_title ? ` · ${tp.session_title}` : ''}.`,
            type: 'registration',
            read: false,
            link_url: 'trials',
            created_at: tp.registered_at
          });
        }
        if (tp.status === 'checked_in') {
          syntheticAlerts.push({
            id: `notif-checkin-${tp.id}`,
            profile_id: userId,
            title: 'Attendance Gate Verified',
            message: `Check-in confirmed for ${tp.trial_title || 'Selection Trial'} (${tp.session_title || 'Session'}).`,
            type: 'registration',
            read: false,
            link_url: 'trials',
            created_at: tp.registered_at
          });
        }
        if (tp.results_published && tp.evaluation_status && tp.evaluation_status !== 'pending') {
          syntheticAlerts.push({
            id: `notif-result-${tp.id}`,
            profile_id: userId,
            title: 'Selection Trial Results Published',
            message: `Official results published for ${tp.trial_title}. Decision: ${tp.evaluation_status.toUpperCase()}.`,
            type: 'general',
            read: false,
            link_url: 'results',
            created_at: tp.registered_at
          });
        }
      });

      // 2. Open selection trials available for registration
      publicTrials
        .filter(t => t.computed_status === 'registration_open' || t.computed_status === 'upcoming')
        .slice(0, 4)
        .forEach(t => {
          syntheticAlerts.push({
            id: `notif-open-trial-${t.id}`,
            profile_id: userId,
            title: t.computed_status === 'registration_open' ? `Trial Open: ${t.title}` : `Upcoming Trial: ${t.title}`,
            message: `${t.sport_name || 'Sports'} · ${t.venue_name || 'SVEC Campus'}${t.registration_deadline_date ? ` · Deadline ${t.registration_deadline_date}` : ''}.`,
            type: 'registration',
            read: false,
            link_url: 'trials_browse',
            created_at: t.created_at || t.circular_date || new Date().toISOString()
          });
        });

      // 3. Live matches & open tournaments
      allMatches
        .filter(m => m.status === 'live')
        .slice(0, 3)
        .forEach(m => {
          syntheticAlerts.push({
            id: `notif-live-match-${m.id}`,
            profile_id: userId,
            title: `Live Match: ${m.team1?.name || 'Team 1'} vs ${m.team2?.name || 'Team 2'}`,
            message: `${m.round_name || 'Tournament Match'} · ${m.result?.team1_score ?? 0} - ${m.result?.team2_score ?? 0}${m.venue_name ? ` at ${m.venue_name}` : ''}.`,
            type: 'match',
            read: false,
            link_url: 'tournaments',
            created_at: m.start_time || new Date().toISOString()
          });
        });

      allTournaments
        .filter(t => t.status === 'registration_open' || t.status === 'live' || t.status === 'upcoming')
        .slice(0, 3)
        .forEach(t => {
          syntheticAlerts.push({
            id: `notif-tourn-${t.id}-${t.status}`,
            profile_id: userId,
            title: t.status === 'registration_open' ? `Tournament Registration Open: ${t.title}` : t.status === 'live' ? `Tournament Live: ${t.title}` : `Upcoming Tournament: ${t.title}`,
            message: `${t.sport_name || 'Varsity'} · ${t.venue_name || 'SVEC Campus'}`,
            type: 'match',
            read: false,
            link_url: 'tournaments',
            created_at: t.start_date || new Date().toISOString()
          });
        });

      // 4. Student's own tournament registrations
      tournamentRegs.forEach(reg => {
        syntheticAlerts.push({
          id: `notif-my-tourn-reg-${reg.id}-${reg.status}`,
          profile_id: userId,
          title: `Tournament Entry: ${reg.tournament_title || 'Campus Tournament'}`,
          message: `${reg.team_name ? `Team ${reg.team_name} · ` : ''}Status: ${(reg.status || 'pending').toUpperCase()}.`,
          type: 'registration',
          read: false,
          link_url: 'applications',
          created_at: reg.created_at || new Date().toISOString()
        });
      });

      // 5. Issued certificates
      certificates.forEach(cert => {
        syntheticAlerts.push({
          id: `notif-cert-${cert.id}`,
          profile_id: userId,
          title: `Certificate Issued: ${cert.rank_achieved}`,
          message: `${cert.tournament_title} (${cert.sport_name}) · No: ${cert.certificate_no}`,
          type: 'certificate',
          read: false,
          link_url: 'certificates',
          created_at: cert.issue_date
        });
      });

      // 6. Campus sports news & circulars
      newsItems.slice(0, 3).forEach(item => {
        syntheticAlerts.push({
          id: `notif-news-${item.id}`,
          profile_id: userId,
          title: `Sports News: ${item.title}`,
          message: item.summary || item.content.slice(0, 110),
          type: 'general',
          read: false,
          link_url: 'dashboard',
          created_at: item.created_at || new Date().toISOString()
        });
      });

      // 7. Upcoming campus events
      events
        .filter(ev => new Date(ev.start_time).getTime() >= Date.now() - 86400000)
        .slice(0, 3)
        .forEach(ev => {
          syntheticAlerts.push({
            id: `notif-event-${ev.id}`,
            profile_id: userId,
            title: `Upcoming Event: ${ev.title}`,
            message: `${ev.sport_name || 'Athletics'} · ${ev.venue_name || 'SVEC Campus'}`,
            type: 'general',
            read: false,
            link_url: 'events',
            created_at: ev.start_time
          });
        });

      const merged = [...dbNotifications];
      syntheticAlerts.forEach(syn => {
        if (!merged.some(m => m.id === syn.id)) {
          merged.push(syn);
        }
      });

      return merged
        .filter(n => !clearedIds.has(n.id))
        .map(n => (readIds.has(n.id) ? { ...n, read: true } : n))
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    },
    enabled: !!userId,
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (notifId: string) => {
      if (readKey) {
        const readIds = new Set<string>(readJsonStorage<string[]>(readKey, []));
        readIds.add(notifId);
        writeJsonStorage(readKey, Array.from(readIds));
      }
      if (!notifId.startsWith('notif-')) {
        await notificationsApi.markAsRead(notifId);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student', 'notifications', userId] });
    }
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      const current = queryClient.getQueryData<StudentNotification[]>(['student', 'notifications', userId]) || [];
      if (readKey) {
        const readIds = new Set<string>(readJsonStorage<string[]>(readKey, []));
        current.forEach(n => readIds.add(n.id));
        writeJsonStorage(readKey, Array.from(readIds));
      }
      await notificationsApi.markAllAsRead(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student', 'notifications', userId] });
    }
  });

  const clearAllMutation = useMutation({
    mutationFn: async () => {
      const current = queryClient.getQueryData<StudentNotification[]>(['student', 'notifications', userId]) || [];
      if (clearedKey) {
        const clearedIds = new Set<string>(readJsonStorage<string[]>(clearedKey, []));
        current.forEach(n => clearedIds.add(n.id));
        writeJsonStorage(clearedKey, Array.from(clearedIds));
      }
      await notificationsApi.markAllAsRead(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student', 'notifications', userId] });
    }
  });

  return {
    ...query,
    notifications: query.data || [],
    unreadCount: (query.data || []).filter(n => !n.read).length,
    markAsRead: markAsReadMutation.mutate,
    markAllAsRead: markAllAsReadMutation.mutate,
    clearAll: clearAllMutation.mutate,
  };
}
