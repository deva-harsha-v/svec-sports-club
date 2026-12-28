import { supabase, isSupabaseConfigured } from '../supabase';

export interface StudentNotification {
  id: string;
  profile_id: string;
  title: string;
  message: string;
  type: 'registration' | 'match' | 'clash' | 'certificate' | 'general';
  read: boolean;
  link_url?: string;
  created_at: string;
}

export const notificationsApi = {
  async getMyNotifications(profileId?: string): Promise<StudentNotification[]> {
    if (!isSupabaseConfigured) return [];

    let targetId = profileId;
    if (!targetId) {
      const { data: { user } } = await supabase.auth.getUser();
      targetId = user?.id;
    }
    if (!targetId) return [];

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('profile_id', targetId)
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('notificationsApi.getMyNotifications:', error.message);
      return [];
    }

    return data || [];
  },

  async markAsRead(id: string): Promise<void> {
    if (!isSupabaseConfigured) return;

    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', id);

    if (error) {
      console.warn('notificationsApi.markAsRead:', error.message);
    }
  },

  async markAllAsRead(profileId?: string): Promise<void> {
    if (!isSupabaseConfigured) return;

    let targetId = profileId;
    if (!targetId) {
      const { data: { user } } = await supabase.auth.getUser();
      targetId = user?.id;
    }
    if (!targetId) return;

    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('profile_id', targetId)
      .eq('read', false);

    if (error) {
      console.warn('notificationsApi.markAllAsRead:', error.message);
    }
  }
};
