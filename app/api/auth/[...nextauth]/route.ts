import { NextResponse } from "next/server";

// Legacy NextAuth endpoint, retired: Google login now runs through
// Supabase Auth (see app/login + app/auth/callback). Kept as a redirect so
// old links land on the working login page instead of erroring.
export async function GET(req: Request) {
  return NextResponse.redirect(new URL("/login", req.url));
}
export async function POST(req: Request) {
  return NextResponse.redirect(new URL("/login", req.url), 303);
}
