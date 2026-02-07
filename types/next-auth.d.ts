// types/next-auth.d.ts
import NextAuth, { DefaultSession, DefaultUser } from "next-auth"

// Extend the session types
declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: string
      hospitalId?: string | null
    } & DefaultSession["user"]
  }

  interface User extends DefaultUser {
    id: string
    role: string
    hospitalId?: string | null
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: string
    hospitalId?: string | null
  }
}
