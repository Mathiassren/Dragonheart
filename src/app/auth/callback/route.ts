import { createSupabaseServerClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dungeons";

  if (code) {
    const supabase = createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Get the user to create profile if needed
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        // Check if user profile exists
        const { data: profile } = await supabase
          .from("users")
          .select("id")
          .eq("id", user.id)
          .single();

        // Create profile if it doesn't exist
        if (!profile) {
          await supabase.from("users").insert({
            id: user.id,
            email: user.email!,
            username:
              user.user_metadata?.full_name ||
              user.email?.split("@")[0] ||
              "adventurer",
            display_name: user.user_metadata?.full_name,
            avatar_url: user.user_metadata?.avatar_url,
            consent_given: false,
          });

          // Redirect to onboarding for new users
          return NextResponse.redirect(`${origin}/onboarding`);
        }
      }

      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Return the user to an error page with instructions
  return NextResponse.redirect(
    `${origin}/auth?error=Could not authenticate user`,
  );
}
