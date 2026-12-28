import { supabase, isSupabaseConfigured } from '../supabase';
import { Sport } from '../types';

export const sportsApi = {
  async getAll(): Promise<Sport[]> {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase
      .from('sports')
      .select('*, venues(name)')
      .eq('is_deleted', false)
      .order('name');

    if (error) {
      console.warn('sportsApi.getAll:', error.message);
      return [];
    }

    return (data || []).map((s: Record<string, unknown>) => ({
      ...(s as unknown as Sport),
      venue: (s.venues as { name?: string } | null)?.name || (s.venue_summary as string) || (s.venue as string) || undefined,
      rules: (s.rules as string) || '',
      active_athletes_count: (s.active_athletes_count as number) || 0
    }));
  },

  async getBySlug(slug: string): Promise<Sport | null> {
    const { data, error } = await supabase
      .from('sports')
      .select('*, venues(name)')
      .eq('slug', slug)
      .eq('is_deleted', false)
      .maybeSingle();

    if (error || !data) return null;

    return {
      ...data,
      venue: data.venues?.name || data.venue_summary || data.venue || undefined,
      rules: data.rules || ''
    };
  },

  async getById(id: string): Promise<Sport | null> {
    const { data, error } = await supabase
      .from('sports')
      .select('*, venues(name)')
      .eq('id', id)
      .eq('is_deleted', false)
      .maybeSingle();

    if (error || !data) return null;

    return {
      ...data,
      venue: data.venues?.name || data.venue_summary || data.venue || undefined,
      rules: data.rules || ''
    };
  },

  async create(sport: Omit<Sport, 'id'>): Promise<Sport> {
    const { data, error } = await supabase
      .from('sports')
      .insert([sport])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(id: string, updates: Partial<Sport>): Promise<Sport> {
    const { data, error } = await supabase
      .from('sports')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('sports')
      .update({ is_deleted: true })
      .eq('id', id);
    if (error) throw error;
  }
};
