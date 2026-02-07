import type { NextAuthOptions } from "next-auth"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { prisma } from "./prisma"

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        hospitalId: { label: "Hospital ID", type: "text" },
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null
        }

        try {
          const username = credentials.username.trim()
          const hospitalId = credentials.hospitalId?.trim()

          const user = await prisma.user.findUnique({
            where: {
              email: username,
            },
          })

          const fallbackUser =
            user ||
            (await prisma.user.findFirst({
              where: {
                name: username,
              },
            }))

          const resolvedUser = fallbackUser

          if (!resolvedUser) {
            return null
          }

          // Check if user has a password (credentials account)
          if (!resolvedUser.password) {
            throw new Error("NO_PASSWORD_SET")
          }

          if (resolvedUser.role === "ADMIN") {
            if (!hospitalId) {
              return null
            }
            if (
              resolvedUser.hospitalId &&
              resolvedUser.hospitalId !== "ALL" &&
              resolvedUser.hospitalId !== hospitalId
            ) {
              return null
            }
          }

          // Verify password
          const isPasswordValid = await bcrypt.compare(credentials.password, resolvedUser.password)

          if (!isPasswordValid) {
            return null
          }

          return {
            id: resolvedUser.id,
            email: resolvedUser.email,
            name: resolvedUser.name,
            role: resolvedUser.role,
          }
        } catch (error) {
          console.error("Auth error:", error)
          throw error
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
        token.hospitalId = user.hospitalId ?? null
      }
      return token
    },
    async session({ session, token }) {
      if (token && token.sub) {
        session.user.id = token.sub
        session.user.role = token.role as string
        session.user.hospitalId = (token as { hospitalId?: string | null }).hospitalId ?? null
      }
      return session
    },
  },
  pages: {
    signIn: "/auth/login",
    error: "/auth/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
  // events: {
  //   async createUser({ user }) {
  //     console.log("New user created:", user.email)
  //   },
  // },
}
