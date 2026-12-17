// Deprecated: Google login moved to Supabase Auth (app/login, app/auth/callback).
// Kept only so old imports do not break; do not wire new code to this.
import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
// Graceful demo mode: if Google env vars are missing, providers list is empty
// and the login page offers guest/demo entry instead of crashing.
export const googleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
export const authOptions: NextAuthOptions = {
  providers: googleConfigured ? [GoogleProvider({
    clientId: process.env.GOOGLE_CLIENT_ID as string,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
  })] : [],
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  callbacks: {
    async session({ session, token }) {
      if (session.user) (session.user as any).id = token.sub;
      return session;
    },
  },
};
