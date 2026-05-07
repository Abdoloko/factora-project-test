import { NextAuthOptions, User } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'

// Extend next-auth User type to carry our custom fields
interface AppUser extends User {
  businessName: string
  currency: string
  vatNumber: string | null
  logoUrl: string | null
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials): Promise<AppUser | null> {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('البريد الإلكتروني وكلمة المرور مطلوبان')
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        })

        if (!user) {
          throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة')
        }

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password)

        if (!isPasswordValid) {
          throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة')
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          businessName: user.businessName,
          currency: user.currency,
          vatNumber: user.vatNumber,
          logoUrl: user.logoUrl,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as AppUser
        token.id = u.id
        token.businessName = u.businessName
        token.currency = u.currency
        token.vatNumber = u.vatNumber
        token.logoUrl = u.logoUrl
      }
      return token
    },
    async session({ session, token }) {
      session.user.id = token.id as string
      session.user.businessName = token.businessName as string
      session.user.currency = token.currency as string
      session.user.vatNumber = (token.vatNumber ?? '') as string
      session.user.logoUrl = (token.logoUrl ?? '') as string
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
}

