import { describe, it, expect } from 'vitest';
import { generateKnockoutFixtures } from '../fixtureGenerator';
import { TournamentTeam } from '../types';

const makeTeams = (count: number): TournamentTeam[] =>
  Array.from({ length: count }, (_, idx) => ({
    id: `team-${idx + 1}`,
    tournament_id: 't1',
    name: `Team ${idx + 1}`,
    team_name: `Team ${idx + 1}`,
    captain_id: `cap-${idx + 1}`,
    captain_profile_id: `cap-${idx + 1}`,
    department: 'CSE',
    status: 'approved',
    players_count: 5,
    created_at: '2026-01-01T00:00:00Z'
  }));

describe('generateKnockoutFixtures', () => {
  it('returns empty bracket when fewer than 2 teams are provided', () => {
    expect(generateKnockoutFixtures('t1', 'v1', [], '2026-02-01')).toEqual({
      rounds: [],
      matches: []
    });
    expect(generateKnockoutFixtures('t1', 'v1', makeTeams(1), '2026-02-01')).toEqual({
      rounds: [],
      matches: []
    });
  });

  it('generates 2 rounds and 3 linked matches for 4 teams', () => {
    const { rounds, matches } = generateKnockoutFixtures('t1', 'v1', makeTeams(4), '2026-02-01');

    expect(rounds).toHaveLength(2);
    expect(rounds.map((r) => r.round_name)).toEqual(['Semifinals', 'Championship Final']);
    expect(matches).toHaveLength(3);

    const [sf1, sf2, finalMatch] = matches;
    expect(sf1.team1_id).toBe('team-1');
    expect(sf1.team2_id).toBe('team-2');
    expect(sf2.team1_id).toBe('team-3');
    expect(sf2.team2_id).toBe('team-4');
    expect(sf1.next_match_id).toBe(finalMatch.id);
    expect(sf2.next_match_id).toBe(finalMatch.id);
    expect(finalMatch.next_match_id).toBeUndefined();
  });

  it('pads non-power-of-two teams (e.g., 5 teams -> 3 rounds, 7 matches)', () => {
    const { rounds, matches } = generateKnockoutFixtures('t2', 'v1', makeTeams(5), '2026-02-01');

    expect(rounds).toHaveLength(3);
    expect(rounds.map((r) => r.round_name)).toEqual([
      'Quarterfinals',
      'Semifinals',
      'Championship Final'
    ]);
    expect(matches).toHaveLength(7);
  });
});
