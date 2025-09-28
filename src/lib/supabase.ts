import { createClient } from "@supabase/supabase-js";
import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Client-side Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Browser client for client components
export function createSupabaseBrowserClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}

// Database types
export interface User {
  id: string;
  email: string;
  username: string;
  display_name?: string;
  avatar_url?: string;
  city?: string;
  interests?: string[];
  consent_given: boolean;
  created_at: string;
  updated_at: string;
}

export interface Dungeon {
  id: string;
  title: string;
  slug: string;
  description: string;
  theme: string;
  artwork_url?: string;
  is_published: boolean;
  is_starter: boolean;
  created_at: string;
  updated_at: string;
}

export interface DungeonRoom {
  id: string;
  dungeon_id: string;
  title: string;
  narration: string;
  artwork_url?: string;
  room_order: number;
  created_at: string;
}

export interface Question {
  id: string;
  room_id: string;
  prompt: string;
  type: "multiple-choice" | "slider" | "text";
  options?: string[];
  trait_weights: Record<string, number>;
  required: boolean;
  question_order: number;
}

export interface Choice {
  id: string;
  room_id: string;
  label: string;
  next_room_id?: string;
  trait_weights: Record<string, number>;
  choice_order: number;
}

export interface UserDungeonRun {
  id: string;
  user_id: string;
  dungeon_id: string;
  completed: boolean;
  compatibility_signature: Record<string, number>;
  started_at: string;
  completed_at?: string;
}

export interface UserAnswer {
  id: string;
  run_id: string;
  question_id: string;
  answer: any;
  created_at: string;
}

export interface UserChoice {
  id: string;
  run_id: string;
  choice_id: string;
  created_at: string;
}

export interface Match {
  id: string;
  user1_id: string;
  user2_id: string;
  compatibility_score: number;
  aligned_traits: Record<string, number>;
  chat_unlocked: boolean;
  created_at: string;
}

export interface ChatThread {
  id: string;
  match_id: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  thread_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}
