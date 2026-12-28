import React, { useState } from 'react';
import { useSportsClub } from '../../context/SportsClubContext';
import { Sport } from '../../lib/types';
import { CheckCircle2, Search, X } from 'lucide-react';

export const SportsManager: React.FC = () => {
  const { sports, tournaments, updateSport } = useSportsClub();
  const [search, setSearch] = useState('');
  const [editingSport, setEditingSport] = useState<Sport | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Form state for editing a sport
  const [name, setName] = useState('');
  const [coachName, setCoachName] = useState('');
  const [coachContact, setCoachContact] = useState('');
  const [venue, setVenue] = useState('');
  const [scheduleSummary, setScheduleSummary] = useState('');
  const [tournamentsOrganized, setTournamentsOrganized] = useState(0);
  const [activeAthletes, setActiveAthletes] = useState(0);
  const [minTeamSize, setMinTeamSize] = useState(1);
  const [maxTeamSize, setMaxTeamSize] = useState(15);
  const [description, setDescription] = useState('');
  const [rules, setRules] = useState('');
  const [equipmentNotes, setEquipmentNotes] = useState('');

  const filteredSports = sports.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      (s.coach_name || '').toLowerCase().includes(q) ||
      (s.venue || '').toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q)
    );
  });

  const openEditor = (sport: Sport) => {
    const computedTournaments = tournaments.filter(
      (t) => t.sport_id === sport.id || t.sport_name?.toLowerCase() === sport.name.toLowerCase()
    ).length;

    setEditingSport(sport);
    setName(sport.name);
    setCoachName(sport.coach_name || '');
    setCoachContact(sport.coach_contact || '');
    setVenue(sport.venue || '');
    setScheduleSummary(sport.schedule_summary || '');
    setTournamentsOrganized(sport.tournaments_organized ?? computedTournaments);
    setActiveAthletes(sport.active_athletes_count ?? 0);
    setMinTeamSize(sport.min_team_size ?? 1);
    setMaxTeamSize(sport.max_team_size ?? 15);
    setDescription(sport.description || '');
    setRules(sport.rules || '');
    setEquipmentNotes(sport.equipment_notes || '');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSport) return;
    updateSport(editingSport.id, {
      name: name.trim() || editingSport.name,
      coach_name: coachName.trim() || undefined,
      coach_contact: coachContact.trim() || undefined,
      venue: venue.trim() || undefined,
      schedule_summary: scheduleSummary.trim() || undefined,
      tournaments_organized: Math.max(0, tournamentsOrganized),
      active_athletes_count: Math.max(0, activeAthletes),
      min_team_size: Math.max(1, minTeamSize),
      max_team_size: Math.max(minTeamSize, maxTeamSize),
      description: description.trim() || undefined,
      rules: rules.trim() || undefined,
      equipment_notes: equipmentNotes.trim() || undefined,
    });
    setFeedback(`Updated "${name.trim() || editingSport.name}".`);
    setEditingSport(null);
    setTimeout(() => setFeedback(null), 3500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-heading font-black text-[#F5F7FA]">
            Sports &amp; Athletic Facilities
          </h2>
          <p className="text-xs text-[#8B95A7]">
            Edit coaches, venues, schedules, tournaments organized, rules, and facility details for all {sports.length} disciplines.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sport, coach, venue..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0B101D] border border-[#1E293B] text-xs text-[#F5F7FA] placeholder-[#64748B] focus:outline-none focus:border-[#B8FF3D]"
          />
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Sports Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredSports.map((sport) => {
          const organizedCount =
            sport.tournaments_organized ??
            tournaments.filter(
              (t) =>
                t.sport_id === sport.id ||
                t.sport_name?.toLowerCase() === sport.name.toLowerCase()
            ).length;

          return (
            <div
              key={sport.id}
              className="bg-[#0B101D] border border-[#192338] rounded-2xl p-4 flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase text-[#B8FF3D] font-bold">
                    {sport.category}
                  </div>
                  <h3 className="font-bold text-sm text-[#F5F7FA] truncate mt-0.5">
                    {sport.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => openEditor(sport)}
                  className="px-3 py-1 rounded-lg bg-[#121824] hover:bg-[#B8FF3D] border border-[#1E293B] text-[11px] font-semibold text-[#B8FF3D] hover:text-[#070A0F] transition-colors cursor-pointer shrink-0"
                >
                  Edit
                </button>
              </div>

              <div className="space-y-1 text-xs text-[#8B95A7]">
                <div className="flex justify-between gap-2">
                  <span>Coach:</span>
                  <span className="text-[#F5F7FA] font-medium truncate">
                    {sport.coach_name || 'Unassigned'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>Venue:</span>
                  <span className="text-[#F5F7FA] truncate">
                    {sport.venue || 'Main Campus'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>Tournaments Organized:</span>
                  <span className="text-[#B8FF3D] font-bold font-mono">{organizedCount}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>Active Athletes:</span>
                  <span className="text-[#F5F7FA] font-mono">
                    {sport.active_athletes_count ?? 0}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Sport Modal */}
      {editingSport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0B101D] border border-[#1E293B] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
              <div>
                <h3 className="text-base font-heading font-black text-[#F5F7FA]">
                  Edit {editingSport.name}
                </h3>
                <p className="text-[11px] font-mono text-[#8B95A7]">
                  {editingSport.category} · {editingSport.discipline_type}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingSport(null)}
                className="text-[#8B95A7] hover:text-[#F5F7FA] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#8B95A7] font-medium mb-1">Sport / Facility Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
                  />
                </div>

                <div>
                  <label className="block text-[#8B95A7] font-medium mb-1">Venue / Arena</label>
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. Indoor Badminton Court"
                    className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
                  />
                </div>

                <div>
                  <label className="block text-[#8B95A7] font-medium mb-1">Coach Name</label>
                  <input
                    type="text"
                    value={coachName}
                    onChange={(e) => setCoachName(e.target.value)}
                    placeholder="e.g. Coach Ramesh Kumar"
                    className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
                  />
                </div>

                <div>
                  <label className="block text-[#8B95A7] font-medium mb-1">Coach Contact</label>
                  <input
                    type="text"
                    value={coachContact}
                    onChange={(e) => setCoachContact(e.target.value)}
                    placeholder="Phone or email"
                    className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
                  />
                </div>

                <div>
                  <label className="block text-[#8B95A7] font-medium mb-1">
                    Tournaments Organized Until Now
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={tournamentsOrganized}
                    onChange={(e) => setTournamentsOrganized(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
                  />
                </div>

                <div>
                  <label className="block text-[#8B95A7] font-medium mb-1">Active Athletes</label>
                  <input
                    type="number"
                    min={0}
                    value={activeAthletes}
                    onChange={(e) => setActiveAthletes(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
                  />
                </div>

                <div>
                  <label className="block text-[#8B95A7] font-medium mb-1">Min Team Size</label>
                  <input
                    type="number"
                    min={1}
                    value={minTeamSize}
                    onChange={(e) => setMinTeamSize(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#8B95A7] font-medium mb-1">Max Team Size</label>
                  <input
                    type="number"
                    min={1}
                    value={maxTeamSize}
                    onChange={(e) => setMaxTeamSize(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#8B95A7] font-medium mb-1">Training Schedule</label>
                <input
                  type="text"
                  value={scheduleSummary}
                  onChange={(e) => setScheduleSummary(e.target.value)}
                  placeholder="e.g. Mon–Sat · 4:30 PM – 6:30 PM"
                  className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
                />
              </div>

              <div>
                <label className="block text-[#8B95A7] font-medium mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
                />
              </div>

              <div>
                <label className="block text-[#8B95A7] font-medium mb-1">Rules &amp; Eligibility</label>
                <textarea
                  rows={2}
                  value={rules}
                  onChange={(e) => setRules(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
                />
              </div>

              <div>
                <label className="block text-[#8B95A7] font-medium mb-1">Equipment &amp; Facility Notes</label>
                <textarea
                  rows={2}
                  value={equipmentNotes}
                  onChange={(e) => setEquipmentNotes(e.target.value)}
                  placeholder="e.g. 4 synthetic courts, shuttles provided during varsity trials."
                  className="w-full px-3 py-2 rounded-xl bg-[#080D16] border border-[#1E293B] text-[#F5F7FA] focus:outline-none focus:border-[#B8FF3D]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingSport(null)}
                  className="px-4 py-2 rounded-xl border border-[#1E293B] text-[#8B95A7] hover:text-[#F5F7FA] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#B8FF3D] text-[#070A0F] font-bold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
