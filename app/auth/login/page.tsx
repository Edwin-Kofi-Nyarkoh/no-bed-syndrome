'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signIn, getSession } from 'next-auth/react'
import { BedDouble } from 'lucide-react'

export default function AdminLoginPage() {
  const router = useRouter()
  const [hospitalId, setHospitalId] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!hospitalId || !username || !password) {
      setError('All fields are required for admin access.')
      return
    }

    const result = await signIn('credentials', {
      redirect: false,
      hospitalId,
      username,
      password,
    })

    if (!result || result.error) {
      setError('Invalid credentials. Please try again.')
      return
    }

    const session = await getSession()
    if (session?.user?.role === 'ADMIN') {
      router.push('/admin')
      return
    }

    router.push('/hospital')
  }

  return (
    <div className="min-h-screen bg-[#eef3ff] flex items-center justify-center px-6 py-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#f8fbff,transparent_55%)]" />
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-md bg-white rounded-3xl shadow-lg border border-[#d9e2fb] p-8 text-center"
      >
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#2b43ad] flex items-center justify-center mb-6">
          <BedDouble className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-xl font-semibold text-[#0f172a]">Hospital Admin Login</h1>
        <p className="text-sm text-[#6f7fa6] mt-2">
          Update bed availability in real time.
        </p>

        <div className="mt-6 space-y-4 text-left">
          <label className="block text-sm font-medium text-[#1f2a5a]">
            Hospital ID
            <input
              value={hospitalId}
              onChange={(e) => setHospitalId(e.target.value)}
              className="mt-2 w-full rounded-lg border border-[#d9e2fb] px-3 py-2 text-sm outline-none focus:border-[#2b43ad]"
              placeholder="Enter Hospital ID"
            />
            <span className="mt-1 block text-[11px] text-[#8b98b8]">
              Use your assigned hospital code (admin-only).
            </span>
          </label>
          <label className="block text-sm font-medium text-[#1f2a5a]">
            Username (email)
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-2 w-full rounded-lg border border-[#d9e2fb] px-3 py-2 text-sm outline-none focus:border-[#2b43ad]"
              placeholder="admin@kwanpabeds.com"
            />
          </label>
          <label className="block text-sm font-medium text-[#1f2a5a]">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full rounded-lg border border-[#d9e2fb] px-3 py-2 text-sm outline-none focus:border-[#2b43ad]"
              placeholder="Enter password"
            />
          </label>
        </div>

        {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

        <button
          type="submit"
          className="mt-6 w-full rounded-lg bg-[#2b43ad] text-white py-2.5 text-sm font-semibold hover:bg-[#22378f]"
        >
          Sign In
        </button>
        <p className="mt-4 text-xs text-[#6f7fa6]">
          Only admin accounts can access bed management. Public users can view bed availability without signing in.
        </p>
      </form>
    </div>
  )
}
