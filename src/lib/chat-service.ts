import { createSupabaseBrowserClient } from "./supabase";
import { ChatThread, Message } from "./supabase";

export class ChatService {
  private supabase = createSupabaseBrowserClient();

  // Create or get chat thread for a match
  async getOrCreateThread(
    matchId: string,
  ): Promise<{ data: ChatThread | null; error: any }> {
    // First try to get existing thread
    const { data: existingThread } = await this.supabase
      .from("chat_threads")
      .select("*")
      .eq("match_id", matchId)
      .single();

    if (existingThread) {
      return { data: existingThread, error: null };
    }

    // Create new thread if none exists
    const { data: newThread, error } = await this.supabase
      .from("chat_threads")
      .insert({ match_id: matchId })
      .select()
      .single();

    return { data: newThread, error };
  }

  // Get messages for a thread
  async getMessages(
    threadId: string,
  ): Promise<{ data: Message[] | null; error: any }> {
    const { data, error } = await this.supabase
      .from("messages")
      .select(
        `
        *,
        sender:users!messages_sender_id_fkey (id, username, display_name, avatar_url)
      `,
      )
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true });

    return { data, error };
  }

  // Send a message
  async sendMessage(
    threadId: string,
    senderId: string,
    content: string,
  ): Promise<{ data: Message | null; error: any }> {
    const { data, error } = await this.supabase
      .from("messages")
      .insert({
        thread_id: threadId,
        sender_id: senderId,
        content: content,
      })
      .select(
        `
        *,
        sender:users!messages_sender_id_fkey (id, username, display_name, avatar_url)
      `,
      )
      .single();

    return { data, error };
  }

  // Subscribe to new messages in a thread
  subscribeToMessages(threadId: string, callback: (message: Message) => void) {
    return this.supabase
      .channel(`messages:${threadId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `thread_id=eq.${threadId}`,
        },
        async (payload) => {
          // Get the full message with sender info
          const { data: message } = await this.supabase
            .from("messages")
            .select(
              `
              *,
              sender:users!messages_sender_id_fkey (id, username, display_name, avatar_url)
            `,
            )
            .eq("id", payload.new.id)
            .single();

          if (message) {
            callback(message);
          }
        },
      )
      .subscribe();
  }

  // Get user's chat threads
  async getUserThreads(
    userId: string,
  ): Promise<{ data: any[] | null; error: any }> {
    const { data, error } = await this.supabase
      .from("chat_threads")
      .select(
        `
        *,
        matches!inner (
          *,
          user1:users!matches_user1_id_fkey (id, username, display_name, avatar_url),
          user2:users!matches_user2_id_fkey (id, username, display_name, avatar_url)
        ),
        messages (
          content,
          created_at,
          sender_id
        )
      `,
      )
      .or(`matches.user1_id.eq.${userId},matches.user2_id.eq.${userId}`)
      .order("updated_at", { ascending: false });

    if (error) return { data: null, error };

    // Process threads to include other user info and last message
    const processedThreads = data?.map((thread) => {
      const match = thread.matches;
      const otherUser = match.user1_id === userId ? match.user2 : match.user1;
      const lastMessage = thread.messages?.[thread.messages.length - 1];

      return {
        ...thread,
        otherUser,
        compatibilityScore: match.compatibility_score,
        lastMessage,
      };
    });

    return { data: processedThreads, error: null };
  }

  // Report a user
  async reportUser(reporterId: string, reportedUserId: string, reason: string) {
    const { data, error } = await this.supabase.from("user_reports").insert({
      reporter_id: reporterId,
      reported_user_id: reportedUserId,
      reason: reason,
    });

    return { data, error };
  }

  // Block a user
  async blockUser(blockerId: string, blockedUserId: string) {
    const { data, error } = await this.supabase.from("user_blocks").insert({
      blocker_id: blockerId,
      blocked_user_id: blockedUserId,
    });

    return { data, error };
  }

  // Check if user is blocked
  async isUserBlocked(userId: string, otherUserId: string): Promise<boolean> {
    const { data } = await this.supabase
      .from("user_blocks")
      .select("id")
      .or(
        `and(blocker_id.eq.${userId},blocked_user_id.eq.${otherUserId}),and(blocker_id.eq.${otherUserId},blocked_user_id.eq.${userId})`,
      )
      .single();

    return !!data;
  }
}

export const chatService = new ChatService();
