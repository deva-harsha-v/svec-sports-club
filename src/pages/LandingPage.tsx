import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeroBanner } from '../components/hero/HeroBanner';
import { NextEventCountdown } from '../components/home/NextEventCountdown';
import { BroadcastStatusStrip } from '../components/home/BroadcastStatusStrip';
import { EditorialSportGrid } from '../components/sports/EditorialSportGrid';
import { EditorialNewsFeed } from '../components/news/EditorialNewsFeed';
import { RankingsPreview } from '../components/home/RankingsPreview';
import { useTheme } from '../context/ThemeContext';
import { selectionTrialsApi } from '../lib/api/selectionTrials';
import { SelectionTrial } from '../lib/types';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [trials, setTrials] = useState<SelectionTrial[]>([]);

  useEffect(() => {
    let mounted = true;
    selectionTrialsApi
      .getPublicTrials()
      .then((data) => {
        if (mounted && Array.isArray(data)) {
          setTrials(data);
        }
      })
      .catch(() => {
        // Leave empty if unreachable
      });
    return () => {
      mounted = false;
    };
  }, []);

  const activeTrials = trials.filter(
    (t) => t.computed_status === 'registration_open' || t.computed_status === 'upcoming' || t.computed_status === 'in_progress'
  );
  const circularRefs = Array.from(
    new Set(activeTrials.map((t) => t.circular_ref).filter(Boolean))
  );
  const trialSportsSummary = Array.from(
    new Set(activeTrials.map((t) => t.sport_name || t.title).filter(Boolean))
  ).slice(0, 4);

  return (
    <div className="space-y-10 sm:space-y-16 pb-28 md:pb-16">
      
      {/* 1. Full-Screen Hero with rotating sport taglines */}
      <HeroBanner
        onExploreTournaments={() => navigate('/tournaments')}
        onViewCampusCup={() => navigate('/leaderboard')}
        onOpenRegister={() => navigate('/tournaments')}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-16">
        {/* Official SVEC Selection Trials Circular Banner (Live from Supabase) */}
        <div className={`rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors ${
          isLight
            ? 'bg-gradient-to-r from-emerald-50/90 via-white to-emerald-50/90 border border-emerald-300 shadow-lg shadow-slate-200/50'
            : 'bg-gradient-to-r from-[#121824] via-[#0B0F17] to-[#121824] border border-[#B8FF3D]/30 shadow-xl'
        }`}>
          <div className="flex items-start sm:items-center gap-3 sm:gap-4">
            <img
              src="/svec-logo.png"
              alt="Sri Vasavi Sports Club Logo"
              className="w-10 h-10 sm:w-12 sm:h-12 object-contain shrink-0 mt-0.5 sm:mt-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                  isLight ? 'bg-emerald-100 text-[#15803D]' : 'bg-[#B8FF3D]/15 text-[#B8FF3D]'
                }`}>
                  {circularRefs.length > 0
                    ? `Official Circular${circularRefs.length > 1 ? 's' : ''} ${circularRefs.join(' & ')}`
                    : 'Varsity Selection Trials'}
                </span>
                <span className={`text-xs font-mono ${isLight ? 'text-slate-500' : 'text-[#8B95A7]'}`}>
                  Sri Vasavi Engineering College
                </span>
              </div>
              <h3 className={`text-lg font-heading font-bold mt-1 ${
                isLight ? 'text-[#0F172A]' : 'text-[#F5F7FA]'
              }`}>
                {activeTrials.length > 0
                  ? `${activeTrials.length} Active Selection Trial${activeTrials.length > 1 ? 's' : ''} (${trialSportsSummary.join(', ')})`
                  : 'Varsity Selection Trials & Athletic Registrations'}
              </h3>
              <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-[#8B95A7]'}`}>
                Official athletic selection trials for B.Tech &amp; MBA varsity squads. Check session schedules and register for your trial pass.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/trials')}
            className={`w-full md:w-auto text-center px-5 py-2.5 rounded-xl bg-[#B8FF3D] hover:bg-[#a6ed28] text-[#070A0F] font-heading font-black text-xs uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer shrink-0 ${
              isLight ? 'shadow-md shadow-[#B8FF3D]/25' : 'lime-glow'
            }`}
          >
            Enter Trials Hub →
          </button>
        </div>

        {/* 2. "Next Event" Countdown Card */}
        <NextEventCountdown />

        {/* 3. Live / Next / Registration Strip */}
        <BroadcastStatusStrip />

        {/* 4. Editorial Sport Tiles */}
        <EditorialSportGrid
          showFilters={false}
          onNavigateToTournaments={(sportSlug) => {
            navigate(sportSlug ? `/tournaments` : '/tournaments');
          }}
        />

        {/* 5. Campus Cup Rankings Preview */}
        <RankingsPreview />

        {/* 6. Latest News Stories */}
        <EditorialNewsFeed />
      </div>

    </div>
  );
};
