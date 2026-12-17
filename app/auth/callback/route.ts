import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";

// Google -> Supabase -> here with ?code= (PKCE). Server-side exchange using
// the verifier cookie written by the @supabase/ssr browser client.
export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next");
  const dest = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/";
  const fail = () => NextResponse.redirect(`${origin}/login?error=signin`);
  const supabase = createSupabaseServerClient();
  if (!supabase || !code) return fail();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return fail();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    // Ensure profiles row (id = auth uid); ignore conflicts, Nav retries.
    const meta = user.user_metadata || {};
    const name = meta.full_name || meta.name || (user.email || "BharatX user").split("@")[0];
    const avatar = meta.avatar_url || meta.picture || null;
    const { data: existing } = await supabase.from("profiles").select("id").eq("id", user.id).maybeSingle();
    if (existing) {
      await supabase.from("profiles").update({ name, avatar_url: avatar }).eq("id", user.id);
    } else {
      const base = ((user.email || name || "user").split("@")[0]).replace(/[^a-zA-Z0-9_]/g, "").toLowerCase() || "user";
      for (const handle of ["@" + base, "@" + base + "_" + user.id.slice(0, 6)]) {
        const { error: insErr } = await supabase.from("profiles")
          .insert({ id: user.id, handle, name, avatar_url: avatar });
        if (!insErr) break;
      }
    }
  }
  const res = NextResponse.redirect(`${origin}${dest}`);
  res.cookies.set("bharatx_session_hint", "1", {
    path: "/", maxAge: 30 * 24 * 3600, sameSite: "lax",
    secure: origin.startsWith("https:"),
  });
  return res;
}
