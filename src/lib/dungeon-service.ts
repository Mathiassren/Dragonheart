import { createSupabaseBrowserClient } from "./supabase";
import {
  Dungeon,
  DungeonRoom,
  Question,
  Choice,
  UserDungeonRun,
  UserAnswer,
  UserChoice,
} from "./supabase";

export class DungeonService {
  private supabase = createSupabaseBrowserClient();

  // Get all published dungeons
  async getDungeons() {
    const { data, error } = await this.supabase
      .from("dungeons")
      .select("*")
      .eq("is_published", true)
      .order("is_starter", { ascending: false })
      .order("created_at", { ascending: true });

    return { data, error };
  }

  // Get dungeon by slug
  async getDungeonBySlug(slug: string) {
    const { data, error } = await this.supabase
      .from("dungeons")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .single();

    return { data, error };
  }

  // Get dungeon rooms with questions and choices
  async getDungeonRooms(dungeonId: string) {
    const { data: rooms, error: roomsError } = await this.supabase
      .from("dungeon_rooms")
      .select(
        `
        *,
        questions (*),
        choices (*)
      `,
      )
      .eq("dungeon_id", dungeonId)
      .order("room_order");

    if (roomsError) return { data: null, error: roomsError };

    // Sort questions and choices by order
    const sortedRooms = rooms?.map((room) => ({
      ...room,
      questions:
        room.questions?.sort(
          (a: any, b: any) => a.question_order - b.question_order,
        ) || [],
      choices:
        room.choices?.sort(
          (a: any, b: any) => a.choice_order - b.choice_order,
        ) || [],
    }));

    return { data: sortedRooms, error: null };
  }

  // Start a new dungeon run
  async startDungeonRun(dungeonId: string, userId: string) {
    const { data, error } = await this.supabase
      .from("user_dungeon_runs")
      .insert({
        user_id: userId,
        dungeon_id: dungeonId,
        completed: false,
        compatibility_signature: {},
        started_at: new Date().toISOString(),
      })
      .select()
      .single();

    return { data, error };
  }

  // Get user's current run for a dungeon
  async getCurrentRun(dungeonId: string, userId: string) {
    const { data, error } = await this.supabase
      .from("user_dungeon_runs")
      .select("*")
      .eq("dungeon_id", dungeonId)
      .eq("user_id", userId)
      .eq("completed", false)
      .order("started_at", { ascending: false })
      .limit(1)
      .single();

    return { data, error };
  }

  // Save user answer
  async saveAnswer(runId: string, questionId: string, answer: any) {
    const { data, error } = await this.supabase
      .from("user_answers")
      .upsert(
        {
          run_id: runId,
          question_id: questionId,
          answer: answer,
        },
        {
          onConflict: "run_id,question_id",
        },
      )
      .select()
      .single();

    return { data, error };
  }

  // Save user choice
  async saveChoice(runId: string, choiceId: string) {
    const { data, error } = await this.supabase
      .from("user_choices")
      .insert({
        run_id: runId,
        choice_id: choiceId,
      })
      .select()
      .single();

    return { data, error };
  }

  // Calculate and update compatibility signature
  async updateCompatibilitySignature(runId: string) {
    // Get all answers and choices for this run
    const { data: run } = await this.supabase
      .from("user_dungeon_runs")
      .select(
        `
        *,
        user_answers (
          *,
          questions (trait_weights)
        ),
        user_choices (
          *,
          choices (trait_weights)
        )
      `,
      )
      .eq("id", runId)
      .single();

    if (!run) return { error: "Run not found" };

    // Calculate compatibility signature based on trait weights
    const signature: Record<string, number> = {
      adventure: 0,
      romance: 0,
      humor: 0,
      curiosity: 0,
      empathy: 0,
      safety: 0,
    };

    // Process answers
    run.user_answers?.forEach((answer: any) => {
      const weights = answer.questions?.trait_weights || {};
      Object.entries(weights).forEach(([trait, weight]) => {
        signature[trait] = (signature[trait] || 0) + (weight as number);
      });
    });

    // Process choices
    run.user_choices?.forEach((choice: any) => {
      const weights = choice.choices?.trait_weights || {};
      Object.entries(weights).forEach(([trait, weight]) => {
        signature[trait] = (signature[trait] || 0) + (weight as number);
      });
    });

    // Normalize scores to 0-100 range
    const maxScore = Math.max(...Object.values(signature));
    if (maxScore > 0) {
      Object.keys(signature).forEach((trait) => {
        signature[trait] = Math.round((signature[trait] / maxScore) * 100);
      });
    }

    // Update the run with the calculated signature
    const { data, error } = await this.supabase
      .from("user_dungeon_runs")
      .update({ compatibility_signature: signature })
      .eq("id", runId)
      .select()
      .single();

    return { data, error };
  }

  // Complete dungeon run
  async completeDungeonRun(runId: string) {
    // First update the compatibility signature
    await this.updateCompatibilitySignature(runId);

    // Mark as completed
    const { data, error } = await this.supabase
      .from("user_dungeon_runs")
      .update({
        completed: true,
        completed_at: new Date().toISOString(),
      })
      .eq("id", runId)
      .select()
      .single();

    return { data, error };
  }

  // Get user's completed runs
  async getUserCompletedRuns(userId: string) {
    const { data, error } = await this.supabase
      .from("user_dungeon_runs")
      .select(
        `
        *,
        dungeons (title, slug, theme)
      `,
      )
      .eq("user_id", userId)
      .eq("completed", true)
      .order("completed_at", { ascending: false });

    return { data, error };
  }
}

export const dungeonService = new DungeonService();
