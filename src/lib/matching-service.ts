import { createSupabaseBrowserClient } from "./supabase";
import { Match, User } from "./supabase";

export interface MatchResult {
  user: User;
  compatibilityScore: number;
  alignedTraits: Array<{ trait: string; score: number }>;
  isChatUnlocked: boolean;
}

export class MatchingService {
  private supabase = createSupabaseBrowserClient();
  private readonly CHAT_UNLOCK_THRESHOLD = 65;

  // Calculate compatibility between two users based on their dungeon signatures
  private calculateCompatibility(
    signature1: Record<string, number>,
    signature2: Record<string, number>,
  ) {
    const traits = [
      "adventure",
      "romance",
      "humor",
      "curiosity",
      "empathy",
      "safety",
    ];
    let totalScore = 0;
    const alignedTraits: Array<{ trait: string; score: number }> = [];

    traits.forEach((trait) => {
      const score1 = signature1[trait] || 0;
      const score2 = signature2[trait] || 0;

      // Calculate compatibility for this trait (inverse of difference)
      const difference = Math.abs(score1 - score2);
      const traitCompatibility = Math.max(0, 100 - difference);

      totalScore += traitCompatibility;
      alignedTraits.push({
        trait: trait.charAt(0).toUpperCase() + trait.slice(1),
        score: traitCompatibility,
      });
    });

    const overallCompatibility = Math.round(totalScore / traits.length);

    // Sort aligned traits by score (highest first)
    alignedTraits.sort((a, b) => b.score - a.score);

    return {
      compatibilityScore: overallCompatibility,
      alignedTraits: alignedTraits.slice(0, 3), // Top 3 traits
    };
  }

  // Find potential matches for a user
  async findMatches(
    userId: string,
  ): Promise<{ data: MatchResult[] | null; error: any }> {
    try {
      // Get current user's completed runs and signatures
      const { data: userRuns } = await this.supabase
        .from("user_dungeon_runs")
        .select("compatibility_signature")
        .eq("user_id", userId)
        .eq("completed", true);

      if (!userRuns || userRuns.length === 0) {
        return { data: [], error: null };
      }

      // Combine all signatures into one master signature
      const userSignature = this.combineSignatures(
        userRuns.map((run) => run.compatibility_signature),
      );

      // Get other users who have completed at least one dungeon
      const { data: otherUsers } = await this.supabase
        .from("users")
        .select(
          `
          *,
          user_dungeon_runs!inner (
            compatibility_signature
          )
        `,
        )
        .neq("id", userId)
        .eq("user_dungeon_runs.completed", true);

      if (!otherUsers) return { data: [], error: null };

      const matches: MatchResult[] = [];

      for (const otherUser of otherUsers) {
        // Combine other user's signatures
        const otherSignature = this.combineSignatures(
          otherUser.user_dungeon_runs.map(
            (run: any) => run.compatibility_signature,
          ),
        );

        // Calculate compatibility
        const { compatibilityScore, alignedTraits } =
          this.calculateCompatibility(userSignature, otherSignature);

        // Check if match already exists
        const { data: existingMatch } = await this.supabase
          .from("matches")
          .select("*")
          .or(
            `and(user1_id.eq.${userId},user2_id.eq.${otherUser.id}),and(user1_id.eq.${otherUser.id},user2_id.eq.${userId})`,
          )
          .single();

        const isChatUnlocked = compatibilityScore >= this.CHAT_UNLOCK_THRESHOLD;

        // Create or update match record
        if (!existingMatch && compatibilityScore >= 50) {
          // Only create matches above 50%
          await this.supabase.from("matches").insert({
            user1_id: userId,
            user2_id: otherUser.id,
            compatibility_score: compatibilityScore,
            aligned_traits: alignedTraits.reduce(
              (acc, trait) => {
                acc[trait.trait.toLowerCase()] = trait.score;
                return acc;
              },
              {} as Record<string, number>,
            ),
            chat_unlocked: isChatUnlocked,
          });
        }

        matches.push({
          user: otherUser,
          compatibilityScore,
          alignedTraits,
          isChatUnlocked,
        });
      }

      // Sort by compatibility score (highest first)
      matches.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

      return { data: matches.slice(0, 20), error: null }; // Return top 20 matches
    } catch (error) {
      return { data: null, error };
    }
  }

  // Get existing matches for a user
  async getUserMatches(
    userId: string,
  ): Promise<{ data: MatchResult[] | null; error: any }> {
    try {
      const { data: matches } = await this.supabase
        .from("matches")
        .select(
          `
          *,
          user1:users!matches_user1_id_fkey (*),
          user2:users!matches_user2_id_fkey (*)
        `,
        )
        .or(`user1_id.eq.${userId},user2_id.eq.${userId}`);

      if (!matches) return { data: [], error: null };

      const matchResults: MatchResult[] = matches.map((match) => {
        const otherUser = match.user1_id === userId ? match.user2 : match.user1;
        const alignedTraits = Object.entries(match.aligned_traits)
          .map(([trait, score]) => ({
            trait: trait.charAt(0).toUpperCase() + trait.slice(1),
            score: score as number,
          }))
          .sort((a, b) => b.score - a.score);

        return {
          user: otherUser,
          compatibilityScore: match.compatibility_score,
          alignedTraits,
          isChatUnlocked: match.chat_unlocked,
        };
      });

      return { data: matchResults, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  // Combine multiple compatibility signatures into one
  private combineSignatures(
    signatures: Record<string, number>[],
  ): Record<string, number> {
    const combined: Record<string, number> = {
      adventure: 0,
      romance: 0,
      humor: 0,
      curiosity: 0,
      empathy: 0,
      safety: 0,
    };

    signatures.forEach((signature) => {
      Object.entries(signature).forEach(([trait, score]) => {
        combined[trait] = (combined[trait] || 0) + score;
      });
    });

    // Average the scores
    const count = signatures.length;
    if (count > 0) {
      Object.keys(combined).forEach((trait) => {
        combined[trait] = Math.round(combined[trait] / count);
      });
    }

    return combined;
  }

  // Unlock chat for a match
  async unlockChat(userId: string, otherUserId: string) {
    const { data, error } = await this.supabase
      .from("matches")
      .update({ chat_unlocked: true })
      .or(
        `and(user1_id.eq.${userId},user2_id.eq.${otherUserId}),and(user1_id.eq.${otherUserId},user2_id.eq.${userId})`,
      )
      .select()
      .single();

    return { data, error };
  }
}

export const matchingService = new MatchingService();
