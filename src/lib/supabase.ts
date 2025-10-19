import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Contact = {
  id: string;
  name: string;
  type: 'clinic' | 'gym' | 'hospital';
  address: string;
  specialty: string;
  latitude: number | null;
  longitude: number | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
};

export type ContactTracking = {
  id: string;
  contact_id: string;
  sent_join_request: boolean;
  join_request_date: string | null;
  approved: boolean;
  approval_date: string | null;
  is_interested: boolean | null;
  interest_reason: string;
  total_articles_requested: number;
  free_articles_completed: boolean;
  created_at: string;
  updated_at: string;
};

export type Article = {
  id: string;
  contact_id: string;
  title: string;
  sent: boolean;
  sent_date: string | null;
  revision_requested: boolean;
  revision_notes: string;
  created_at: string;
};

export type Image = {
  id: string;
  contact_id: string;
  image_url: string;
  description: string;
  sent: boolean;
  sent_date: string | null;
  created_at: string;
};

export type Service = {
  id: string;
  contact_id: string;
  service_name: string;
  wanted: boolean;
  created_at: string;
};

export type Note = {
  id: string;
  contact_id: string;
  note_text: string;
  created_at: string;
  updated_at: string;
};

export type Appointment = {
  id: string;
  contact_id: string;
  appointment_date: string;
  notes: string;
  completed: boolean;
  created_at: string;
};
